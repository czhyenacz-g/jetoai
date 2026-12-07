import { NextResponse, after } from "next/server";
import { getCatalogApp } from "@/app/lib/catalog-live";
import {
  buildInterestNotification,
  sendAdminNotification,
} from "@/app/lib/notify";
import { clientIp, rateLimit } from "@/app/lib/rate-limit";
import { validateInterest, type InterestPayload } from "@/app/lib/submission";
import { verifyTurnstile } from "@/app/lib/turnstile";
import { countRecords, createRecord, isUcaConfigured } from "@/app/lib/uca";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function value(form: FormData, name: string): string {
  const item = form.get(name);
  return typeof item === "string" ? item : "";
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = rateLimit(`interest:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Příliš mnoho poptávek. Zkus to později." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
    );
  }

  if (!isUcaConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Poptávky teď nejdou odeslat. Napiš přímo na info@jetoai.cz." },
      { status: 503 }
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "Formulář se nepodařilo přečíst." }, { status: 400 });
  }

  const turnstile = await verifyTurnstile(
    value(form, "cf-turnstile-response"),
    ip === "unknown" ? undefined : ip
  );
  if (turnstile === "failed") {
    return NextResponse.json(
      { ok: false, error: "Ověření proti botům neprošlo. Zkus to znovu." },
      { status: 400 }
    );
  }

  const payload: InterestPayload = {
    appSlug: value(form, "appSlug"),
    appName: value(form, "appName"),
    type: value(form, "type"),
    offer: value(form, "offer"),
    message: value(form, "message"),
    contact: value(form, "contact"),
    consent: value(form, "consent") === "on",
    website: value(form, "website"),
  };

  const validation = validateInterest(payload);
  if (!validation.ok) {
    return NextResponse.json(
      { ok: false, error: "Zkontroluj zvýrazněná pole.", fields: validation.errors },
      { status: 422 }
    );
  }

  const app = await getCatalogApp(validation.value.appSlug);
  if (!app) {
    return NextResponse.json({ ok: false, error: "Aplikace nebyla nalezena." }, { status: 404 });
  }

  try {
    const pending = await countRecords("interests", "pending");
    const maxPending = Number(process.env.MAX_PENDING_INTERESTS ?? 30);
    if (pending >= maxPending) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Fronta poptávek je plná. Napiš nám prosím přímo na info@jetoai.cz.",
        },
        { status: 503 }
      );
    }
  } catch {
    return NextResponse.json(
      { ok: false, error: "Poptávky teď nejdou ověřit. Napiš přímo na info@jetoai.cz." },
      { status: 503 }
    );
  }

  try {
    const record = await createRecord("interests", {
      ...validation.value,
      appName: app.name,
      appSlug: app.slug,
      authorSlug: app.author.slug,
      source: "jetoai-web",
      createdAt: new Date().toISOString(),
      status: "new",
    });

    after(() =>
      sendAdminNotification(
        buildInterestNotification({
          recordId: record.id,
          appName: app.name,
          appSlug: app.slug,
          type: validation.value.type,
          offer: validation.value.offer,
          contact: validation.value.contact,
          message: validation.value.message,
        })
      )
    );

    return NextResponse.json(
      {
        ok: true,
        id: record.id,
        message:
          "Poptávku jsme přijali. Ozveme se na uvedený kontakt a domluvíme další postup.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Poptávku se nepodařilo uložit. Zkus to znovu nebo napiš na info@jetoai.cz." },
      { status: 502 }
    );
  }
}
