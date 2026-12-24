import Link from "next/link";
import {
  CATEGORIES,
  FOOTER_LEGACY_LINKS,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/app/config/site";

const catalogLinks = [
  { href: "/aplikace", label: "Celý katalog" },
  ...CATEGORIES.map((category) => ({
    href: `/kategorie/${category.slug}`,
    label: category.name,
  })),
];

const creatorLinks = [
  { href: "/pridat", label: "Přidat výtvor" },
  { href: "/prihlaseni", label: "Přihlášení tvůrce" },
  { href: "/jak-to-funguje", label: "Jak to funguje" },
  { href: "/app-standard", label: "JeToAI App Standard" },
  { href: "/podminky-pouziti", label: "Pravidla publikování" },
  { href: "/o-projektu", label: "O projektu" },
  { href: "/mcp", label: "Pro AI (MCP)" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-surface/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-accent2 to-accent text-lg">🤖</span>
              <span>
                JeTo<span className="text-gradient">AI</span><span className="text-muted">.cz</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">
              Katalog aplikací a her vytvořených s umělou inteligencí.{" "}
              <strong className="text-ink">{SITE_TAGLINE}</strong>
            </p>
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-muted">
              Je to AI — a je to v pohodě. Ukazujeme, co lidé s AI tvoří, i to,
              jak AI obsah rozpoznat.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-ink">Katalog</h2>
            <ul className="space-y-2 text-sm">
              {catalogLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted transition hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-ink">Pro tvůrce</h2>
            <ul className="space-y-2 text-sm">
              {creatorLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted transition hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/navody" className="text-muted transition hover:text-ink">
                  Návody
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-ink">AI detektivka</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/ai-detektivka" className="text-muted transition hover:text-ink">
                  Jak poznat AI obsah
                </Link>
              </li>
              {FOOTER_LEGACY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted transition hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/zasady-ochrany-osobnich-udaju" className="text-muted transition hover:text-ink">
                  Ochrana soukromí
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-accent/25 bg-accent/10 px-5 py-4 text-sm text-ink">
          <strong>Připravujeme tržiště.</strong> Už dnes můžeš své aplikace a hry
          ukazovat ostatním. Do budoucna chystáme i možnost jejich prodeje.{" "}
          <Link href="/jak-to-funguje#trziste" className="font-semibold underline decoration-accent/60 underline-offset-4">
            Zjistit víc
          </Link>
        </div>

        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-muted sm:flex-row">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. Obsah katalogu vytvářejí tvůrci a redakce.{" "}
            <Link href="/podminky-pouziti" className="underline underline-offset-4 hover:text-ink">
              Podmínky používání
            </Link>{" "}
            ·{" "}
            <Link href="/zasady-ochrany-osobnich-udaju" className="underline underline-offset-4 hover:text-ink">
              Zásady ochrany osobních údajů
            </Link>
          </p>
          <p>
            Některé odkazy jsou partnerské. Pokud přes ně nakoupíš, můžeme získat provizi.
          </p>
        </div>
      </div>
    </footer>
  );
}
