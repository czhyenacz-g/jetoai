import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/app/components/Breadcrumbs";
import { AI_TOOLS, CATEGORIES } from "@/app/config/site";
import { requireUser } from "@/app/lib/auth";
import { getRecord, signedMediaUrl, UcaError } from "@/app/lib/uca";
import { HtmlPlayFields } from "@/app/components/HtmlPlayFields";
import { EditPresentationFields } from "@/app/components/EditPresentationFields";
import { EditSubmitButtons } from "@/app/components/EditSubmitButtons";
import { ComicFieldArrow } from "@/app/components/ComicFieldArrow";
import { updateMyApp } from "../../actions";

export const metadata: Metadata = {
  title: "Upravit výtvor",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const KIND_OPTIONS = [
  { value: "app", label: "Aplikace" },
  { value: "game", label: "Hra" },
];

export default async function EditMyAppPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ chyba?: string; ulozene?: string; odeslano?: string }>;
}) {
  const user = await requireUser("/moje");
  const { id: rawId } = await params;
  const query = await searchParams;
  const id = Number(rawId);

  if (!Number.isInteger(id) || id <= 0) notFound();

  let record;
  try {
    record = await getRecord("apps", id, { actingIdentity: user.uuid });
  } catch (error) {
    if (error instanceof UcaError && error.status === 404) notFound();
    throw error;
  }

  const data = record.data as Record<string, unknown>;
  const text = (key: string) => (typeof data[key] === "string" ? String(data[key]) : "");
  const htmlEnabled = process.env.NEXT_PUBLIC_HTML_HOSTING_ENABLED === "true";
  const hasHtml = typeof data.htmlMediaUuid === "string" && data.htmlMediaUuid.length > 0;
  const defaultMode: "external" | "html" =
    data.playKind === "html" || hasHtml
      ? "html"
      : text("appUrl")
        ? "external"
        : htmlEnabled
          ? "html"
          : "external";

  const imageMedia = (record.media ?? []).filter(
    (item) => !item.source_media_id && item.mime_type.startsWith("image/")
  );
  const selectedCoverUuid = typeof data.coverMediaUuid === "string" ? data.coverMediaUuid : null;
  const currentCoverMedia =
    (selectedCoverUuid ? imageMedia.find((item) => item.uuid === selectedCoverUuid) : null) ??
    imageMedia.find((item) => {
      const role = item.public_metadata?.role;
      return role === "cover";
    }) ??
    imageMedia[0] ??
    null;
  let currentCoverUrl = currentCoverMedia?.public_url ?? null;
  if (!currentCoverUrl && currentCoverMedia) {
    currentCoverUrl = await signedMediaUrl(currentCoverMedia.uuid, {
      actingIdentity: user.uuid,
    }).catch(() => null);
  }

  const statusLabels: Record<string, string> = {
    draft: "Koncept",
    pending: "Čeká na kontrolu",
    approved: "Schváleno",
    rejected: "Zamítnuto",
  };
  const submittedAtRaw =
    typeof data.submittedAt === "string" ? data.submittedAt : record.updated_at;
  const submittedAt =
    submittedAtRaw && Number.isFinite(Date.parse(submittedAtRaw))
      ? new Date(submittedAtRaw).toLocaleString("cs-CZ", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Europe/Prague",
        })
      : null;
  const showSubmitted = record.status === "pending" && Boolean(query.odeslano || record.status === "pending");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Breadcrumbs items={[{ label: "Domů", href: "/" }, { label: "Moje výtvory", href: "/moje" }, { label: "Upravit" }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Správa výtvoru</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">{text("name") || `Výtvor #${record.id}`}</h1>
        </div>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-muted">
          {statusLabels[record.status] ?? record.status}
        </span>
      </div>

      {showSubmitted ? (
        <div role="status" className="mt-4 rounded-2xl border border-amber-300/40 bg-amber-400/10 px-4 py-4 text-amber-100">
          <div className="font-display text-lg font-extrabold text-ink">✓ Odesláno ke schválení</div>
          <p className="mt-1 text-sm leading-relaxed">
            Výtvor je {submittedAt ? `od ${submittedAt}` : "nyní"} ve frontě ruční
            kontroly. Ozveme se e-mailem; stav můžeš kdykoli zkontrolovat tady
            nebo v Moje výtvory.
          </p>
        </div>
      ) : query.ulozene ? (
        <div className="mt-4 rounded-2xl border border-lime-300/30 bg-lime-400/10 px-4 py-3 text-sm text-lime-100">
          Uloženo.
        </div>
      ) : null}
      {query.chyba && (
        <div className="mt-4 rounded-2xl border border-rose-300/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">
          {query.chyba === "limit"
            ? "Vyčerpal jsi limit publikací. Napiš nám na info@jetoai.cz."
            : query.chyba === "html"
              ? "HTML soubor neprošel kontrolou. Musí být jeden samostatný soubor do 1 MB bez externích závislostí."
              : query.chyba === "html-chybi"
                ? "Vyber HTML soubor hry. Bez něj nejde výtvor odeslat ke kontrole."
                : query.chyba === "html-vypnuto"
                  ? "Nahrávání HTML souborů je dočasně vypnuté."
                  : query.chyba === "cover-chybi"
                    ? "Přidej hlavní obrázek. Bez něj nejde výtvor odeslat ke kontrole."
                    : query.chyba === "cover"
                      ? "Hlavní obrázek musí být JPG, PNG nebo WebP do 2 MB."
                      : query.chyba === "cover-youtube"
                        ? "Náhled z YouTube se nepodařilo načíst. Nahraj vlastní obrázek nebo zkontroluj odkaz na video."
                        : query.chyba === "media"
                          ? "Screenshoty musí být JPG, PNG nebo WebP do 2 MB, GIF do 5 MB."
                          : query.chyba === "url"
                            ? "Veřejná adresa musí začínat https://."
                            : query.chyba === "nazev"
                              ? "Název musí mít aspoň 3 znaky."
                              : query.chyba === "tagline"
                                ? "Krátký popis musí mít aspoň 20 znaků."
                                : query.chyba === "kategorie"
                                  ? "Vyber kategorii."
                                  : query.chyba === "ai-nastroje"
                                    ? "Vyber aspoň jeden použitý AI nástroj."
                                    : query.chyba === "popis"
                                      ? "Podrobný popis musí mít aspoň 80 znaků."
                                      : query.chyba === "navod"
                                        ? "Návod k použití musí mít aspoň 30 znaků."
                                        : query.chyba === "video"
                                          ? "Vlož platný odkaz na YouTube video, nebo pole nech prázdné."
                                          : "Uložení se nepovedlo. Zkus to znovu."}
        </div>
      )}

      <form action={updateMyApp} data-comic-form className="mt-6 space-y-4 rounded-3xl border border-white/10 bg-surface/60 p-5 sm:p-7">
        <input type="hidden" name="id" value={record.id} />
        <ComicFieldArrow />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kind" className="mb-1.5 block text-sm font-semibold">Typ</label>
            <select id="kind" name="kind" defaultValue={text("kind") || "app"} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              {KIND_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-semibold">Kategorie</label>
            <select id="category" name="category" data-required-control data-label="Kategorie" defaultValue={text("category")} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              <option value="">Nevybráno</option>
              {CATEGORIES.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
            </select>
          </div>
        </div>

        <HtmlPlayFields
          htmlEnabled={htmlEnabled}
          defaultMode={defaultMode}
          appUrl={text("appUrl")}
          hasHtml={hasHtml}
        />

        <EditPresentationFields
          currentCoverUrl={currentCoverUrl}
          initialVideoUrl={text("videoUrl")}
        />

        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Název *</label>
          <input id="name" name="name" defaultValue={text("name")} required maxLength={80} data-required-text data-min-length="3" data-label="Název" className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="tagline" className="mb-1.5 block text-sm font-semibold">Krátký popis</label>
          <textarea id="tagline" name="tagline" defaultValue={text("tagline")} maxLength={160} data-required-text data-min-length="20" data-label="Krátký popis" rows={2} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-semibold">Podrobný popis</label>
          <textarea id="description" name="description" defaultValue={text("description")} maxLength={4000} data-required-text data-min-length="80" data-label="Podrobný popis" rows={6} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>
        <div>
          <label htmlFor="howTo" className="mb-1.5 block text-sm font-semibold">Návod k použití</label>
          <textarea id="howTo" name="howTo" defaultValue={text("howTo")} maxLength={2000} data-required-text data-min-length="30" data-label="Návod k použití" rows={5} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold">Použité AI nástroje</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {AI_TOOLS.map((tool) => {
              const checked = Array.isArray(data.aiTools) && data.aiTools.includes(tool.slug);
              return (
                <label key={tool.slug} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm transition ${checked ? "border-accent/60 bg-accent/10 text-ink" : "border-white/10 bg-bg/60 text-muted hover:text-ink"}`}>
                  <input type="checkbox" name="aiTools" value={tool.slug} defaultChecked={checked} className="h-4 w-4 accent-[rgb(var(--accent-rgb))]" />
                  {tool.name}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tags" className="mb-1.5 block text-sm font-semibold">Štítky</label>
            <input id="tags" name="tags" defaultValue={text("tags")} maxLength={200} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink" />
            <p className="mt-1 text-xs text-muted">Nepovinné, odděl čárkou.</p>
          </div>
          <div>
            <label htmlFor="interest" className="mb-1.5 block text-sm font-semibold">Zájem o budoucí prodej</label>
            <select id="interest" name="interest" defaultValue={text("interest") || "mozna"} className="w-full rounded-xl border border-white/10 bg-bg px-3.5 py-2.5 text-sm text-ink">
              <option value="ano">Ano, chci výtvor v budoucnu prodávat</option>
              <option value="mozna">Možná, rád si vyslechnu nabídku</option>
              <option value="ne">Ne, chci ho pouze sdílet</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2">
          <EditSubmitButtons />
          <Link href="/moje" className="ml-auto self-center text-sm text-muted underline underline-offset-4">Zpět</Link>
        </div>
        <p className="text-xs leading-relaxed text-muted">
          Odesláním se výtvor vrátí do stavu „čeká na kontrolu“. Pokud už byl
          schválený, veřejná verze se do nového schválení skryje.
        </p>
      </form>
    </div>
  );
}
