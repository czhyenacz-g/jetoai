import { NextResponse } from "next/server";
import { PUBLISHING } from "@/app/config/site";
import { inspectUpload } from "@/app/lib/image-sniff";
import { clientIp, rateLimit } from "@/app/lib/rate-limit";
import {
  slugify,
  validateSubmission,
  type SubmissionPayload,
} from "@/app/lib/submission";
import { verifyTurnstile } from "@/app/lib/turnstile";
import {
  UcaError,
  createRecord,
  isUcaConfigured,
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
  if (turnstile === "failed") {
    return NextResponse.json(
      { ok: false, error: "Ověření proti botům neprošlo. Obnov stránku a zkus to znovu." },
      { status: 400 }
    );
  }

  const payload: SubmissionPayload = {
    kind: value(form, "kind"),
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

  const cover = form.get("cover");
  if (!(cover instanceof File) || cover.size === 0) {
    return NextResponse.json(
      { ok: false, error: "Přidej hlavní obrázek aplikace.", fields: { cover: "Hlavní obrázek je povinný." } },
      { status: 422 }
    );
  }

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

  try {
    const record = await createRecord("apps", {
      ...validation.value,
      slug: slugify(validation.value.name),
      source: "jetoai-web",
      submittedAt: new Date().toISOString(),
      consentAt: new Date().toISOString(),
      appUrlKind: "external",
      iframeAllowed: false,
      htmlUpload: false,
    });

    try {
      await uploadMedia(record.id, cover, "cover");
      for (const screenshot of screenshots) {
        await uploadMedia(record.id, screenshot, "screenshot");
      }
      if (gif instanceof File && gif.size > 0) {
        await uploadMedia(record.id, gif, "gif");
      }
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

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        message:
          "Díky! Výtvor je v karanténě a čeká na kontrolu. Ozveme se na e-mail, který jsi uvedl.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Submission failed", error);
    const message =
      error instanceof UcaError
        ? "Úložiště teď neodpovídá. Zkus to za chvíli znovu."
        : "Výtvor se nepodařilo uložit. Zkus to znovu nebo nám napiš.";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
