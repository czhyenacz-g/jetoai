import { NextResponse, after } from "next/server";
import { getCurrentUser, isAuthConfigured } from "@/app/lib/auth";
import { uniqueAppSlug } from "@/app/lib/app-slug";
import { FEATURES, PUBLISHING } from "@/app/config/site";
import { inspectHtmlFile } from "@/app/lib/html-upload";
import { inspectUpload } from "@/app/lib/image-sniff";
import {
  buildSubmissionNotification,
  sendAdminNotification,
} from "@/app/lib/notify";
import {
  checkPublicationLimit,
  getPublicationUsage,
  publicationUserKey,
  publicationUserKeyFromIdentity,
  recordPublication,
} from "@/app/lib/publication-limits";
import { clientIp, rateLimit } from "@/app/lib/rate-limit";
import { consumeUsage, releaseUsage, UsageLimitError } from "@/app/lib/usage";
import { getSubmissionGate } from "@/app/lib/submission-gate";
import {
  parseTags,
  slugify,
  validateSubmission,
  type SubmissionPayload,
} from "@/app/lib/submission";
import { verifyTurnstile } from "@/app/lib/turnstile";
import { fetchYouTubeThumbnail } from "@/app/lib/youtube-thumbnail";
import {
  UcaError,
  countRecords,
  createRecord,
  isUcaConfigured,
  updateRecord,
  uploadMedia,
} from "@/app/lib/uca";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMAGE_KINDS = new Set(["jpeg", "png", "webp"]);

function value(form: FormData, name: string): string {
  const item = form.get(name);
  return typeof item === "string" ? item : "";
}

export async function POST(request: Request) {
  const gate = getSubmissionGate();
  if (!gate.open) {
    return NextResponse.json({ ok: false, error: gate.reason }, { status: 503 });
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (
    Number.isFinite(declaredLength) &&
    declaredLength > PUBLISHING.maxTotalUploadBytes + 500_000
  ) {
    return NextResponse.json(
      { ok: false, error: "Soubory jsou celkem moc velké (limit 4 MB)." },
      { status: 413 }
    );
  }

  const user = await getCurrentUser();
  if (isAuthConfigured() && !user) {
    return NextResponse.json(
      { ok: false, error: "Pro publikování se nejdřív přihlas." },
      { status: 401 }
    );
  }

  const ip = clientIp(request);
  const limit = rateLimit(`submission:${ip}`, 3, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Příliš mnoho pokusů. Zkus to za ${Math.ceil(limit.retryAfterSeconds / 60)} min.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  if (!isUcaConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Přijímání nových výtvorů se právě připravuje. Zkus to později nebo nám napiš na info@jetoai.cz.",
      },
      { status: 503 }
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Formulář se nepodařilo přečíst." }, { status: 400 });
  }

  const turnstileToken = value(form, "cf-turnstile-response");
  const turnstile = await verifyTurnstile(turnstileToken, ip === "unknown" ? undefined : ip);
  const turnstileRequired = Boolean(
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY
  );
  if (
    (turnstileRequired && turnstile !== "ok") ||
    (!turnstileRequired && turnstile === "failed")
  ) {
    return NextResponse.json(
      { ok: false, error: "Ověření proti botům neprošlo. Obnov stránku a zkus to znovu." },
      { status: 400 }
    );
  }

  const playKind = value(form, "playKind") === "html" ? "html" : "external";
  const payload: SubmissionPayload = {
    kind: value(form, "kind"),
    playKind,
    name: value(form, "name"),
    tagline: value(form, "tagline"),
    description: value(form, "description"),
    howTo: value(form, "howTo"),
    category: value(form, "category"),
    aiTools: form.getAll("aiTools").map(String),
    videoUrl: value(form, "videoUrl"),
    appUrl: value(form, "appUrl"),
    interest: value(form, "interest"),
    authorName: value(form, "authorName"),
    authorEmail: value(form, "authorEmail"),
    authorHandle: value(form, "authorHandle"),
    authorBio: value(form, "authorBio"),
    tags: value(form, "tags"),
    rights: value(form, "rights") === "on",
    rules: value(form, "rules") === "on",
    consent: value(form, "consent") === "on",
    website: value(form, "website"),
  };

  const validation = validateSubmission(payload);
  if (!validation.ok) {
    return NextResponse.json(
      { ok: false, error: "Zkontroluj zvýrazněná pole.", fields: validation.errors },
      { status: 422 }
    );
  }

  // Identitu a kontakt bereme ze serverové session, nikdy z formuláře.
  if (user) {
    validation.value.authorName =
      user.profile?.display_name || validation.value.authorName;
    validation.value.authorEmail = user.email || validation.value.authorEmail;
    validation.value.authorHandle =
      validation.value.authorHandle || `tvurce-${user.uuid.slice(0, 8)}`;
    if (!user.profile?.is_public) {
      validation.value.authorBio = "";
    }
  }

  const cover = form.get("cover");
  const coverFromYoutube = value(form, "coverFromYoutube") === "1";
  let coverFile: File | null = null;

  if (cover instanceof File && cover.size > 0) {
    const coverInfo = await inspectUpload(cover);
    if (!coverInfo.kind || !IMAGE_KINDS.has(coverInfo.kind)) {
      return NextResponse.json(
        { ok: false, error: "Hlavní obrázek musí být JPG, PNG nebo WebP.", fields: { cover: "Nepodporovaný formát." } },
        { status: 422 }
      );
    }
    if (cover.size > PUBLISHING.maxCoverBytes) {
      return NextResponse.json(
        { ok: false, error: "Hlavní obrázek je moc velký (limit 2 MB).", fields: { cover: "Maximálně 2 MB." } },
        { status: 422 }
      );
    }
    coverFile = cover;
  } else if (coverFromYoutube) {
    const thumbnail = await fetchYouTubeThumbnail(validation.value.videoUrl);
    if (!thumbnail) {
      return NextResponse.json(
        {
          ok: false,
          error: "Náhled z YouTube se nepodařilo načíst. Nahraj vlastní obrázek nebo zkontroluj odkaz na video.",
          fields: { cover: "Nepodařilo se použít náhled z YouTube." },
        },
        { status: 422 }
      );
    }
    coverFile = thumbnail.file;
  }

  if (!coverFile) {
    return NextResponse.json(
      { ok: false, error: "Přidej hlavní obrázek aplikace.", fields: { cover: "Hlavní obrázek je povinný při publikaci." } },
      { status: 422 }
    );
  }

  const screenshots = form
    .getAll("screenshots")
    .filter((item): item is File => item instanceof File && item.size > 0)
    .slice(0, PUBLISHING.maxScreenshots);

  for (const screenshot of screenshots) {
    const info = await inspectUpload(screenshot);
    if (!info.kind || !IMAGE_KINDS.has(info.kind)) {
      return NextResponse.json(
        { ok: false, error: "Screenshoty musí být JPG, PNG nebo WebP.", fields: { screenshots: "Nepodporovaný formát." } },
        { status: 422 }
      );
    }
    if (screenshot.size > PUBLISHING.maxScreenshotBytes) {
      return NextResponse.json(
        { ok: false, error: "Screenshot je moc velký (limit 2 MB).", fields: { screenshots: "Maximálně 2 MB na soubor." } },
        { status: 422 }
      );
    }
  }

  const gif = form.get("gif");
  if (gif instanceof File && gif.size > 0) {
    const info = await inspectUpload(gif);
    if (info.kind !== "gif") {
      return NextResponse.json(
        { ok: false, error: "Animace musí být GIF.", fields: { gif: "Nepodporovaný formát." } },
        { status: 422 }
      );
    }
    if (gif.size > PUBLISHING.maxGifBytes) {
      return NextResponse.json(
        { ok: false, error: "GIF je moc velký (limit 5 MB).", fields: { gif: "Maximálně 5 MB." } },
        { status: 422 }
      );
    }
  }

  const htmlFile = form.get("htmlFile");
  let html: File | null = null;

  if (playKind === "html") {
    if (!FEATURES.htmlHosting) {
      return NextResponse.json(
        { ok: false, error: "Nahrávání HTML souborů ještě není bezpečně zapnuté." },
        { status: 422 }
      );
    }
    if (!(htmlFile instanceof File) || htmlFile.size === 0) {
      return NextResponse.json(
        { ok: false, error: "Přilož HTML soubor hry.", fields: { htmlFile: "HTML soubor je povinný." } },
        { status: 422 }
      );
    }
    const inspected = await inspectHtmlFile(htmlFile);
    if (!inspected.ok) {
      return NextResponse.json(
        { ok: false, error: inspected.error, fields: { htmlFile: inspected.error } },
        { status: 422 }
      );
    }
    html = htmlFile;
  }

  const totalBytes =
    coverFile.size +
    screenshots.reduce((sum, file) => sum + file.size, 0) +
    (gif instanceof File ? gif.size : 0) +
    (html?.size ?? 0);
  if (totalBytes > PUBLISHING.maxTotalUploadBytes) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Soubory jsou celkem moc velké. Hosting má limit 4 MB na jedno odeslání — zmenši prosím obrázky.",
        fields: { cover: "Zmenši obrázky nebo odeber screenshoty." },
      },
      { status: 413 }
    );
  }

  const userKey = user
    ? publicationUserKeyFromIdentity(user.uuid)
    : publicationUserKey(validation.value.authorEmail);
  let usage: Awaited<ReturnType<typeof getPublicationUsage>>;
  try {
    usage = await getPublicationUsage(userKey);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Evidenci publikací teď nejde ověřit. Zkus to za chvíli." },
      { status: 503 }
    );
  }

  const limitCheck = checkPublicationLimit(usage);
  if (!limitCheck.ok) {
    return NextResponse.json(
      { ok: false, error: limitCheck.reason },
      { status: usage.usedToday >= usage.dailyLimit ? 429 : 403 }
    );
  }

  const dayPeriod = `day:${new Date().toISOString().slice(0, 10)}`;
  const lifetimeLimit = PUBLISHING.launchFree ? 1_000_000 : PUBLISHING.freePublications;
  let dailyReserved = false;
  let lifetimeReserved = false;
  const releaseReservations = async () => {
    if (dailyReserved) await releaseUsage(userKey, dayPeriod);
    if (lifetimeReserved) await releaseUsage(userKey, "lifetime");
  };

  try {
    await consumeUsage(userKey, dayPeriod, PUBLISHING.dailyLimit);
    dailyReserved = true;
  } catch (error) {
    if (error instanceof UsageLimitError) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Dnes už jsi jeden výtvor odeslal. Další můžeš přidat za 24 hodin — chráníme tím frontu moderace.",
        },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Kvótu teď nejde ověřit. Zkus to za chvíli." },
      { status: 503 }
    );
  }

  try {
    await consumeUsage(userKey, "lifetime", lifetimeLimit);
    lifetimeReserved = true;
  } catch (error) {
    await releaseReservations();
    if (error instanceof UsageLimitError) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Vyčerpal jsi bezplatné publikace. Napiš nám na info@jetoai.cz a domluvíme další postup; platby zatím nejsou spuštěné.",
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { ok: false, error: "Kvótu teď nejde ověřit. Zkus to za chvíli." },
      { status: 503 }
    );
  }

  try {
    const pending = await countRecords("apps", "pending");
    const maxPending = Number(process.env.MAX_PENDING_SUBMISSIONS ?? 40);
    if (pending >= maxPending) {
      await releaseReservations();
      return NextResponse.json(
        {
          ok: false,
          error:
            "Fronta ke kontrole je plná. Zkus to prosím později — chráníme tím kvalitu moderace.",
        },
        { status: 503 }
      );
    }
  } catch {
    await releaseReservations();
    return NextResponse.json(
      { ok: false, error: "Frontu moderace teď nejde ověřit. Zkus to za chvíli." },
      { status: 503 }
    );
  }

  let recordCreated = false;
  try {
    const record = await createRecord(
      "apps",
      {
        ...validation.value,
        slug: slugify(validation.value.name),
        authorIdentityUuid: user?.uuid ?? null,
        source: "jetoai-web",
        submittedAt: new Date().toISOString(),
        consentAt: new Date().toISOString(),
        appUrlKind: "external",
        iframeAllowed: false,
        htmlUpload: false,
      },
      { actingIdentity: user?.uuid }
    );
    recordCreated = true;
    const slug = await uniqueAppSlug(validation.value.name, record.id);

    try {
      const coverMedia = await uploadMedia(record.id, coverFile, "cover", {
        actingIdentity: user?.uuid,
      });
      for (const screenshot of screenshots) {
        await uploadMedia(record.id, screenshot, "screenshot", { actingIdentity: user?.uuid });
      }
      if (gif instanceof File && gif.size > 0) {
        await uploadMedia(record.id, gif, "gif", { actingIdentity: user?.uuid });
      }

      const sandboxBase = (process.env.JETOAI_SANDBOX_BASE_URL ?? "https://sandbox.jetoai.cz").replace(/\/$/, "");
      let htmlMediaUuid: string | null = null;
      if (html) {
        const htmlMedia = await uploadMedia(record.id, html, "html-app", {
          actingIdentity: user?.uuid,
        });
        htmlMediaUuid = htmlMedia.uuid;
      }

      await updateRecord(
        "apps",
        record.id,
        {
          data: {
            ...validation.value,
            slug,
            authorIdentityUuid: user?.uuid ?? null,
            playKind: html ? "html" : "external",
            htmlMediaUuid,
            appUrl: html ? `${sandboxBase}/${slug}/` : validation.value.appUrl,
            iframeAllowed: Boolean(html),
            source: "jetoai-web",
            submittedAt: new Date().toISOString(),
            consentAt: new Date().toISOString(),
            appUrlKind: html ? "html" : "external",
            htmlUpload: Boolean(html),
            coverMediaUuid: coverMedia.uuid,
            coverSource: coverFromYoutube ? "youtube" : "upload",
          },
        },
        { actingIdentity: user?.uuid }
      );
    } catch (mediaError) {
      console.error("UCA media upload failed", mediaError);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Záznam se uložil, ale obrázky se nepodařilo nahrát. Napiš nám na info@jetoai.cz a doplníme je ručně.",
        },
        { status: 502 }
      );
    }

    try {
      await recordPublication({
        userKey,
        appSlug: slug,
        appRecordId: record.id,
        usage,
      });
    } catch {
      console.error("Publication ledger write failed", record.id);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Výtvor se uložil, ale evidenci publikací se nepodařilo zapsat. Napiš nám na info@jetoai.cz.",
        },
        { status: 502 }
      );
    }

    const remainingFree = Math.max(0, usage.remainingFree - 1);
    const tags = parseTags(validation.value.tags);

    after(() =>
      sendAdminNotification(
        buildSubmissionNotification({
          recordId: record.id,
          name: validation.value.name,
          kind: validation.value.kind,
          category: validation.value.category,
          authorName: validation.value.authorName,
          authorEmail: validation.value.authorEmail,
          appUrl: validation.value.appUrl,
          videoUrl: validation.value.videoUrl,
          tags,
          remainingFree,
        })
      )
    );

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        remainingFree,
        message:
          "Díky! Výtvor je v karanténě a čeká na kontrolu. Ozveme se na e-mail, který jsi uvedl.",
      },
      { status: 201 }
    );
  } catch (error) {
    if (!recordCreated) {
      await releaseReservations();
    }
    console.error("Submission failed", error);
    const message =
      error instanceof UcaError
        ? "Úložiště teď neodpovídá. Zkus to za chvíli znovu."
        : "Výtvor se nepodařilo uložit. Zkus to znovu nebo nám napiš.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
