"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/app/lib/auth";
import { inspectHtmlFile } from "@/app/lib/html-upload";
import { isSafePublicUrl } from "@/app/lib/submission";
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
  };
}

function logError(context: string, error: unknown) {
  console.error(
    context,
    error instanceof UcaError ? `UCA ${error.status}` : error instanceof Error ? error.name : "unknown"
  );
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
        slug: data.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 60),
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

  let data: Record<string, unknown> = appData(form, record.data);
  const userKey = publicationUserKeyFromIdentity(user.uuid);
  const playMode = form.get("playMode") === "html" ? "html" : "external";
  const htmlEnabled = process.env.NEXT_PUBLIC_HTML_HOSTING_ENABLED === "true";
  const htmlFile = form.get("htmlFile");
  const currentHtmlMedia =
    typeof record.data.htmlMediaUuid === "string" && record.data.htmlMediaUuid.length > 0;

  if (playMode === "html") {
    if (!htmlEnabled) {
      redirect(`/moje/${id}/upravit?chyba=html-vypnuto`);
    }

    data = { ...data, playKind: "html", appUrl: "" };

    if (htmlFile instanceof File && htmlFile.size > 0) {
      const inspected = await inspectHtmlFile(htmlFile);
      if (!inspected.ok) {
        redirect(`/moje/${id}/upravit?chyba=html`);
      }
      try {
        // U schváleného výtvoru nesmíme nahrát nový HTML dřív, než ho
        // vrátíme do pending. Jinak by UCA upload automaticky publikoval
        // médium ještě před moderací nové verze.
        if (record.status === "approved") {
          await updateRecord("apps", id, { status: "pending" }, { actingIdentity: user.uuid });
        }
        const media = await uploadMedia(id, htmlFile, "html-app", {
          actingIdentity: user.uuid,
        });
        data = {
          ...data,
          htmlMediaUuid: media.uuid,
          htmlUpload: true,
        };
      } catch (error) {
        logError("updateMyApp:html", error);
        redirect(`/moje/${id}/upravit?chyba=uloziste`);
      }
    } else if (currentHtmlMedia) {
      data = { ...data, htmlUpload: true };
    } else if (submit) {
      redirect(`/moje/${id}/upravit?chyba=html-chybi`);
    }
  } else {
    const appUrl = typeof data.appUrl === "string" ? data.appUrl : "";
    if (submit && !isSafePublicUrl(appUrl)) {
      redirect(`/moje/${id}/upravit?chyba=url`);
    }
    data = {
      ...data,
      playKind: "external",
    };
  }

  if (submit) {
    try {
      const alreadyCounted = await hasPublicationEntry(userKey, id);
      if (!alreadyCounted) {
        const usage = await getPublicationUsage(userKey);
        const limit = checkPublicationLimit(usage);
        if (!limit.ok) {
          redirect(`/moje/${id}/upravit?chyba=limit`);
        }
      }

      await updateRecord(
        "apps",
        id,
        { data, status: "pending" },
        { actingIdentity: user.uuid }
      );

      if (!alreadyCounted) {
        const usage = await getPublicationUsage(userKey);
        await recordPublication({
          userKey,
          appSlug: typeof record.data.slug === "string" ? record.data.slug : String(data.name),
          appRecordId: id,
          usage,
        });
      }
    } catch (error) {
      logError("updateMyApp:submit", error);
      redirect(`/moje/${id}/upravit?chyba=uloziste`);
    }

    revalidatePath("/moje");
    revalidatePath("/aplikace");
    redirect(`/moje?odeslano=1`);
  }

  try {
    await updateRecord(
      "apps",
      id,
      { data },
      { actingIdentity: user.uuid }
    );
  } catch (error) {
    logError("updateMyApp:save", error);
    redirect(`/moje/${id}/upravit?chyba=uloziste`);
  }

  revalidatePath("/moje");
  redirect(`/moje/${id}/upravit?ulozene=1`);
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
