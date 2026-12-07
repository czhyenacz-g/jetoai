import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "O projektu",
  description:
    "Proč JeToAI.cz vznikl, co dnes umí a kam směřuje: katalog AI výtvorů a kritické myšlení o AI obsahu.",
  alternates: { canonical: "/o-projektu" },
};

export default function OProjektuPage() {
  return (
    <div className="legacy-scope px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">O projektu</p>
        <h1 className="mb-4 mt-1 text-3xl font-bold text-gray-900">Je to AI. A je to v pohodě.</h1>
        <div className="space-y-4 text-gray-600">
          <p className="leading-relaxed">
            JeToAI.cz začal jako místo, kde se dá ověřit, jestli je obrázek nebo
            tvrzení vytvořené umělou inteligencí. Ukázalo se ale, že samotné
            „je to AI?“ nestačí. Lidé s AI hlavně tvoří — a jejich výtvory si
            zaslouží místo, kde je najdou ostatní.
          </p>
          <p className="leading-relaxed">
            Proto má web dnes dvě strany. <strong className="text-gray-900">Katalog</strong> ukazuje
            aplikace a hry vytvořené s pomocí AI. <strong className="text-gray-900">AI detektivka</strong>{" "}
            učí, jak rozpoznat AI obsah a ověřovat zdroje. Nadšení a kritické
            myšlení patří k sobě.
          </p>
          <p className="leading-relaxed">
            Katalog stavíme poctivě. Nejsou v něm falešná hodnocení ani
            vymyšlené počty uživatelů. Každý výtvor prochází ruční kontrolou,
            má popsaný účel a u každé aplikace je jasné, jak pracuje s daty.
            Vlastní ukázkové aplikace jsou otevřeně označené jako redakční.
          </p>
          <p className="leading-relaxed">
            Co dnes funguje: katalog s vyhledáváním a filtry, pět redakčních
            aplikací, detail s izolovaným spuštěním, návody, publikování přes
            formulář s ruční moderací a evidence obchodního zájmu. Co
            připravujeme: účty tvůrců, bezpečný hosting HTML aplikací a tržiště.
            Nic z toho nepředstíráme jako hotové.
          </p>
          <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <h2 className="mb-2 font-semibold text-gray-900">Rychlé odkazy</h2>
            <ul className="space-y-2 text-sm">
              <li><Link href="/jak-to-funguje" className="font-semibold text-green-600 hover:underline">Jak funguje publikování</Link></li>
              <li><Link href="/app-standard" className="font-semibold text-green-600 hover:underline">Technické požadavky na aplikace</Link></li>
              <li><Link href="/ai-detektivka" className="font-semibold text-green-600 hover:underline">AI detektivka</Link></li>
              <li><Link href="/pridat" className="font-semibold text-green-600 hover:underline">Přidat vlastní výtvor</Link></li>
            </ul>
          </div>
          <p className="leading-relaxed">
            Máš nápad, připomínku nebo jsi našel chybu? Napiš na{" "}
            <a href="mailto:info@jetoai.cz" className="font-semibold text-green-600 hover:underline">info@jetoai.cz</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
