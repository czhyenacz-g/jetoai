import type { Metadata } from "next";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { PublishingWizard } from "@/app/components/PublishingWizard";
import { FEATURES } from "@/app/config/site";
import { getSubmissionGate } from "@/app/lib/submission-gate";
import { getCurrentUser, isAuthConfigured } from "@/app/lib/auth";
import {
  getPublicationUsage,
  publicationUserKeyFromIdentity,
} from "@/app/lib/publication-limits";

export const metadata: Metadata = {
  title: "Přidat aplikaci nebo hru",
  description:
    "Přidej svou aplikaci nebo hru vytvořenou s pomocí AI. Krátký průvodce, ruční kontrola a místo v katalogu JeToAI.cz.",
  alternates: { canonical: "/pridat" },
};

export const dynamic = "force-dynamic";

export default async function AddAppPage({
  searchParams,
}: {
  searchParams: Promise<{ krok?: string }>;
}) {
  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const gate = getSubmissionGate();
  const user = await getCurrentUser();
  const authConfigured = isAuthConfigured();
  const requestedStep = Number((await searchParams).krok);
  const initialStep = Number.isInteger(requestedStep)
    ? Math.min(6, Math.max(1, requestedStep))
    : undefined;

  const usage = user
    ? await getPublicationUsage(publicationUserKeyFromIdentity(user.uuid)).catch(() => null)
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Přidat výtvor" }]} />

      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Pro tvůrce</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
          Přidej svůj výtvor
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted">
          Nemusí to být dokonalé. Stačí, když to funguje a baví tě to.
          Provedeme tě krok za krokem — bez zbytečné administrativy.
        </p>
      </div>

      <div className="mt-8">
        <PublishingWizard
          user={
            user
              ? {
                  uuid: user.uuid,
                  displayName: user.profile?.display_name ?? "Tvůrce",
                  email: user.email,
                }
              : null
          }
          authConfigured={authConfigured}
          gateOpen={gate.open}
          gateReason={gate.open ? undefined : gate.reason}
          initialStep={initialStep}
          turnstileSiteKey={turnstileSiteKey}
          remainingFree={usage?.remainingFree ?? null}
          htmlHostingEnabled={FEATURES.htmlHosting}
        />
      </div>
    </div>
  );
}
