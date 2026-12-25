"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/app/lib/auth";
import { inspectHtmlFile } from "@/app/lib/html-upload";
import { inspectUpload } from "@/app/lib/image-sniff";
import { PUBLISHING } from "@/app/config/site";
import { fetchYouTubeThumbnail } from "@/app/lib/youtube-thumbnail";
import { parseYouTubeUrl } from "@/app/lib/youtube";
import { uniqueAppSlug } from "@/app/lib/app-slug";
import { isSafePublicUrl, slugify } from "@/app/lib/submission";
import {
  checkPublicationLimit,
  getPublicationUsage,
  hasPublicationEntry,
  publicationUserKeyFromIdentity,
  recordPublication,
} from "@/app/lib/publication-limits";
import {
  createRecord,
  deleteRecord,
  downloadMediaFile,
  getRecord,
  updateMyProfile,
  updateRecord,
  uploadMedia,
  UcaError,
} from "@/app/lib/uca";

function text(form: FormData, name: string, max = 5000): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function appData(form: FormData, current: Record<string, unknown> = {}) {
  return {
    ...current,
    name: text(form, "name", 80),
    tagline: text(form, "tagline", 160),
    description: text(form, "description", 4000),
    howTo: text(form, "howTo", 2000),
    appUrl: text(form, "appUrl", 500),
    videoUrl: text(form, "videoUrl", 300),
    category: text(form, "category", 20),
    kind: text(form, "kind", 10) || "app",
    aiTools: form.getAll("aiTools").map(String).filter(Boolean).slice(0, 8),
    interest: text(form, "interest", 10) || (typeof current.interest === "string" ? current.interest : "mozna"),
    tags: text(form, "tags", 200) || (typeof current.tags === "string" ? current.tags : ""),
  };
}

function logError(context: string, error: unknown) {
  console.error(
    context,
    error instanceof UcaError ? `UCA ${error.status} ${error.message}` : error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  );
}

async function copyRevisionMedia(
  record: Awaited<ReturnType<typeof getRecord>>,
  targetId: number,
  actingIdentity: string,
  currentCoverUuid: string | null
): Promise<{ coverUuid: string | null; htmlUuid: string | null }> {
  let coverUuid: string | null = null;
  let htmlUuid: string | null = null;
  const sources = (record.media ?? []).filter((item) => !item.source_media_id);

  for (const media of sources) {
    if (!media.mime_type.startsWith("image/") && media.mime_type !== "text/html") continue;
    const isHtml = media.mime_type === "text/html";
    const isGif = media.mime_type === "image/gif";
    const isCover = !isHtml && !isGif && (currentCoverUuid ? media.uuid === currentCoverUuid : !coverUuid);
    const role: "cover" | "screenshot" | "gif" | "html-app" = isHtml
      ? "html-app"
      : isGif
        ? "gif"
        : isCover
          ? "cover"
          : "screenshot";
    const file = await downloadMediaFile(media, { actingIdentity });
    if (!file) {
      if (role === "cover" || role === "html-app") {
        throw new UcaError("Původní médium se nepodařilo zkopírovat do nové verze.", 502);
      }
      continue;
    }
    const uploaded = await uploadMedia(targetId, file, role, { actingIdentity });
    if (role === "cover") coverUuid = uploaded.uuid;
    if (role === "html-app") htmlUuid = uploaded.uuid;
  }

  return { coverUuid, htmlUuid };
}

export async function createDraft(form: FormData): Promise<void> {
  const user = await requireUser("/moje/koncept");
  const data = appData(form);

  if (data.name.length < 3) {
    redirect("/moje/koncept?chyba=nazev");
  }

  let recordId: number;
  try {
    const record = await createRecord(
      "apps",
      {
        ...data,
        slug: slugify(data.name),
        authorName: user.profile?.display_name ?? "Tvůrce",
        authorEmail: user.email ?? "",
        authorIdentityUuid: user.uuid,
        source: "jetoai-web",
        submittedAt: new Date().toISOString(),
      },
      { actingIdentity: user.uuid, status: "draft" }
    );
    recordId = record.id;
  } catch (error) {
    logError("createDraft", error);
    redirect("/moje/koncept?chyba=uloziste");
  }

  revalidatePath("/moje");
  redirect(`/moje/${recordId}/upravit?ulozene=1`);
}

export async function updateMyApp(form: FormData): Promise<void> {
  const user = await requireUser("/moje");
  const id = Number(form.get("id"));
  const submit = form.get("submit") === "1";
  let targetId = id;
  let isRevision = false;

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/moje?chyba=id");
  }

  let record;
  try {
    record = await getRecord("apps", id, { actingIdentity: user.uuid });
  } catch (error) {
    logError("updateMyApp:load", error);
    redirect("/moje?chyba=nenalezeno");
  }

  isRevision = typeof record.data.revisionOf === "number";
  let data: Record<string, unknown> = appData(form, record.data);
  const userKey = publicationUserKeyFromIdentity(user.uuid);
  const playMode = form.get("playMode") === "html" ? "html" : "external";
  const htmlEnabled = process.env.NEXT_PUBLIC_HTML_HOSTING_ENABLED === "true";
  const htmlFile = form.get("htmlFile");
  const currentHtmlMedia =
    typeof record.data.htmlMediaUuid === "string" && record.data.htmlMediaUuid.length > 0;

  const coverMode = form.get("coverMode") === "youtube" ? "youtube" : "upload";
  const coverInput = form.get("cover");
  const coverFile = coverInput instanceof File && coverInput.size > 0 ? coverInput : null;
  const screenshotFiles = form
    .getAll("screenshots")
    .filter((item): item is File => item instanceof File && item.size > 0)
    .slice(0, 3);
  const gifInput = form.get("gif");
  const gifFile = gifInput instanceof File && gifInput.size > 0 ? gifInput : null;

  const imageMedia = (record.media ?? []).filter(
    (item) => !item.source_media_id && item.mime_type.startsWith("image/")
  );
  const selectedCoverUuid =
    typeof record.data.coverMediaUuid === "string" ? record.data.coverMediaUuid : null;
  const currentCoverMedia =
    (selectedCoverUuid ? imageMedia.find((item) => item.uuid === selectedCoverUuid) : null) ??
    imageMedia.find((item) => item.public_metadata?.role === "cover") ??
    imageMedia[0] ??
    null;

  if (playMode === "html" ? !htmlEnabled : false) {
    redirect(`/moje/${targetId}/upravit?chyba=html-vypnuto`);
  }

  if (htmlFile instanceof File && htmlFile.size > 0) {
    const inspected = await inspectHtmlFile(htmlFile);
    if (!inspected.ok) {
      redirect(`/moje/${targetId}/upravit?chyba=html`);
    }
  }

  if (coverFile) {
    const coverInfo = await inspectUpload(coverFile);
    if (!coverInfo.kind || !["jpeg", "png", "webp"].includes(coverInfo.kind)) {
      redirect(`/moje/${targetId}/upravit?chyba=cover`);
    }
    if (coverFile.size > PUBLISHING.maxCoverBytes) {
      redirect(`/moje/${targetId}/upravit?chyba=cover`);
    }
  }

  for (const screenshot of screenshotFiles) {
    const info = await inspectUpload(screenshot);
    if (!info.kind || !["jpeg", "png", "webp"].includes(info.kind) || screenshot.size > PUBLISHING.maxScreenshotBytes) {
      redirect(`/moje/${targetId}/upravit?chyba=media`);
    }
  }

  if (gifFile) {
    const info = await inspectUpload(gifFile);
    if (info.kind !== "gif" || gifFile.size > PUBLISHING.maxGifBytes) {
      redirect(`/moje/${targetId}/upravit?chyba=media`);
    }
  }

  const videoUrl = typeof data.videoUrl === "string" ? data.videoUrl : "";
  let coverToUpload: File | null = coverFile;
  if (!coverToUpload && coverMode === "youtube") {
    const thumbnail = await fetchYouTubeThumbnail(videoUrl);
    if (!thumbnail) {
      redirect(`/moje/${targetId}/upravit?chyba=cover-youtube`);
    }
    coverToUpload = thumbnail.file;
  }

  let coverMediaUuid: string | null =
    typeof data.coverMediaUuid === "string" && data.coverMediaUuid.length > 0
      ? data.coverMediaUuid
      : currentCoverMedia?.uuid ?? null;
  let coverSource =
    typeof data.coverSource === "string" ? data.coverSource : "upload";

  if (record.status === "approved") {
    try {
      const revision = await createRecord(
        "apps",
        {
          ...data,
          revisionOf: record.id,
          revisionCreatedAt: new Date().toISOString(),
        },
        { actingIdentity: user.uuid, status: "draft" }
      );
      targetId = revision.id;
      isRevision = true;
      try {
        const copied = await copyRevisionMedia(
          record,
          targetId,
          user.uuid,
          currentCoverMedia?.uuid ?? null
        );
        coverMediaUuid = copied.coverUuid;
        coverSource = copied.coverUuid
          ? (typeof record.data.coverSource === "string" ? record.data.coverSource : "upload")
          : "upload";
        data = {
          ...data,
          revisionOf: record.id,
          coverMediaUuid: copied.coverUuid,
          coverSource,
          htmlMediaUuid: copied.htmlUuid,
          htmlUpload: Boolean(copied.htmlUuid),
        };
      } catch (error) {
        await deleteRecord("apps", targetId, { actingIdentity: user.uuid }).catch(() => undefined);
        throw error;
      }
    } catch (error) {
      logError("updateMyApp:revision", error);
      targetId = id;
      isRevision = false;
      redirect(`/moje/${id}/upravit?chyba=uloziste`);
    }
  }

  try {
    if (coverToUpload) {
      const media = await uploadMedia(targetId, coverToUpload, "cover", {
        actingIdentity: user.uuid,
      });
      coverMediaUuid = media.uuid;
      coverSource = coverMode === "youtube" ? "youtube" : "upload";
    }
    for (const screenshot of screenshotFiles) {
      await uploadMedia(targetId, screenshot, "screenshot", { actingIdentity: user.uuid });
    }
    if (gifFile) {
      await uploadMedia(targetId, gifFile, "gif", { actingIdentity: user.uuid });
    }
    if (htmlFile instanceof File && htmlFile.size > 0) {
      const media = await uploadMedia(targetId, htmlFile, "html-app", {
        actingIdentity: user.uuid,
      });
      data = {
        ...data,
        playKind: "html",
        htmlMediaUuid: media.uuid,
        htmlUpload: true,
      };
    }
  } catch (error) {
    logError("updateMyApp:media", error);
    redirect(`/moje/${targetId}/upravit?chyba=uloziste`);
  }

  data = {
    ...data,
    coverMediaUuid,
    coverSource,
  };

  // Zveřejněný výtvor ani jeho nová verze adresu nikdy nemění. Koncept
  // a zamítnutý výtvor ji neblokují, proto se při odeslání ověří znovu.
  const currentSlug =
    typeof record.data.slug === "string" && record.data.slug.length > 0
      ? record.data.slug
      : `vytvor-${id}`;
  const slug =
    submit && !isRevision && record.status !== "approved"
      ? await uniqueAppSlug(currentSlug, targetId)
      : currentSlug;
  data = { ...data, slug };

  if (playMode === "html") {
    const sandboxBase = (process.env.JETOAI_SANDBOX_BASE_URL ?? "https://sandbox.jetoai.cz").replace(/\/$/, "");
    data = {
      ...data,
      playKind: "html",
      appUrl: `${sandboxBase}/${slug}/`,
      appUrlKind: "html",
      iframeAllowed: true,
      htmlMediaUuid:
        typeof data.htmlMediaUuid === "string"
          ? data.htmlMediaUuid
          : currentHtmlMedia
            ? record.data.htmlMediaUuid
            : null,
      htmlUpload: true,
    };
    if (submit && !data.htmlMediaUuid) {
      redirect(`/moje/${targetId}/upravit?chyba=html-chybi`);
    }
  } else {
    const appUrl = typeof data.appUrl === "string" ? data.appUrl : "";
    if (submit && !isSafePublicUrl(appUrl)) {
      redirect(`/moje/${targetId}/upravit?chyba=url`);
    }
    data = {
      ...data,
      playKind: "external",
      appUrlKind: "external",
      iframeAllowed: false,
    };
  }

  if (submit && !coverMediaUuid) {
    redirect(`/moje/${targetId}/upravit?chyba=cover-chybi`);
  }

  if (submit) {
    const name = typeof data.name === "string" ? data.name : "";
    const tagline = typeof data.tagline === "string" ? data.tagline : "";
    const category = typeof data.category === "string" ? data.category : "";
    const description = typeof data.description === "string" ? data.description : "";
    const howTo = typeof data.howTo === "string" ? data.howTo : "";
    const aiTools = Array.isArray(data.aiTools) ? data.aiTools : [];
    const videoUrl = typeof data.videoUrl === "string" ? data.videoUrl.trim() : "";
    if (name.length < 3) redirect(`/moje/${targetId}/upravit?chyba=nazev`);
    if (tagline.length < 20) redirect(`/moje/${targetId}/upravit?chyba=tagline`);
    if (!category) redirect(`/moje/${targetId}/upravit?chyba=kategorie`);
    if (aiTools.length === 0) redirect(`/moje/${targetId}/upravit?chyba=ai-nastroje`);
    if (description.length < 80) redirect(`/moje/${targetId}/upravit?chyba=popis`);
    if (howTo.length < 30) redirect(`/moje/${targetId}/upravit?chyba=navod`);
    if (videoUrl && !parseYouTubeUrl(videoUrl)) redirect(`/moje/${targetId}/upravit?chyba=video`);
  }

  if (submit) {
    data = { ...data, submittedAt: new Date().toISOString() };
    let alreadyCounted = true;
    let usage: Awaited<ReturnType<typeof getPublicationUsage>> | null = null;
    try {
      alreadyCounted = isRevision ? true : await hasPublicationEntry(userKey, targetId);
      if (!alreadyCounted) {
        usage = await getPublicationUsage(userKey);
        const limit = checkPublicationLimit(usage);
        if (!limit.ok) {
          redirect(`/moje/${targetId}/upravit?chyba=limit`);
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message === "NEXT_REDIRECT") throw error;
      logError("updateMyApp:quota", error);
      redirect(`/moje/${targetId}/upravit?chyba=uloziste`);
    }

    try {
      await updateRecord(
        "apps",
        targetId,
        { data, status: "pending" },
        { actingIdentity: user.uuid }
      );

      if (!alreadyCounted && !isRevision && usage) {
        await recordPublication({
          userKey,
          appSlug: slug,
          appRecordId: targetId,
          usage,
        });
      }
    } catch (error) {
      logError("updateMyApp:submit", error);
      redirect(`/moje/${targetId}/upravit?chyba=uloziste`);
    }

    revalidatePath("/moje");
    revalidatePath("/aplikace");
    redirect(`/moje/${targetId}/upravit?odeslano=1`);
  }

  try {
    await updateRecord(
      "apps",
      targetId,
      { data },
      { actingIdentity: user.uuid }
    );
  } catch (error) {
    logError("updateMyApp:save", error);
    redirect(`/moje/${targetId}/upravit?chyba=uloziste`);
  }

  revalidatePath("/moje");
  redirect(`/moje/${targetId}/upravit?ulozene=1`);
}

export async function deleteMyApp(form: FormData): Promise<void> {
  const user = await requireUser("/moje");
  const id = Number(form.get("id"));

  if (!Number.isInteger(id) || id <= 0) {
    redirect("/moje?chyba=id");
  }

  try {
    await deleteRecord("apps", id, { actingIdentity: user.uuid });
  } catch (error) {
    logError("deleteMyApp", error);
    redirect("/moje?chyba=smazani");
  }

  revalidatePath("/moje");
  revalidatePath("/aplikace");
  redirect("/moje?smazano=1");
}

export async function updateProfile(form: FormData): Promise<void> {
  const user = await requireUser("/moje/profil");

  try {
    await updateMyProfile(user.uuid, {
      display_name: text(form, "display_name", 80) || user.profile?.display_name,
      bio: text(form, "bio", 300) || null,
      is_public: form.get("is_public") === "on",
    });
  } catch (error) {
    logError("updateProfile", error);
    redirect("/moje/profil?chyba=uloziste");
  }

  revalidatePath("/moje");
  redirect("/moje/profil?ulozene=1");
}
