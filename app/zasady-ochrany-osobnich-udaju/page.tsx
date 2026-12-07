import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zásady ochrany osobních údajů",
  description:
    "Jaké údaje JeToAI.cz zpracovává při návštěvě webu, publikování aplikací a obchodních poptávkách.",
  alternates: { canonical: "/zasady-ochrany-osobnich-udaju" },
};

const SECTIONS = [
  {
    title: "1. Kdo zpracovává údaje",
    paragraphs: [
      "Správcem osobních údajů je provozovatel JeToAI.cz. Ve věcech ochrany údajů nás kontaktuj na info@jetoai.cz.",
    ],
  },
  {
    title: "2. Návštěva webu a analytika",
    paragraphs: [
      "Pro základní anonymní statistiku návštěvnosti používáme Vercel Analytics. Nesbíráme obsah formulářů pro analytické účely a nesnažíme se návštěvníky identifikovat napříč weby.",
      "Volitelně může být zapnutý GoatCounter. Pokud je aktivní, zpracovává anonymní souhrnné údaje o návštěvnosti podle svých zásad.",
      "V prohlížeči ukládáme pouze volbu barevného tématu (localStorage). Není to reklamní cookie a neslouží k profilování.",
    ],
  },
  {
    title: "3. Publikování aplikací a her",
    paragraphs: [
      "Při odeslání výtvoru zpracováváme: název a popis výtvoru, kategorii, použité AI nástroje, odkaz na aplikaci a video, nahrané obrázky, zvolenou přezdívku, krátké představení a kontaktní e-mail. E-mail slouží pro moderaci a komunikaci a nikdy se nezobrazuje veřejně.",
      "Právním základem je plnění služby a oprávněný zájem na moderaci obsahu; u kontaktování vycházíme ze souhlasu, který při odeslání uděluješ. Údaje ukládáme v interním obsahu na serveru Universal Content API.",
      "Neschválené a zamítnuté výtvory uchováváme po dobu potřebnou k moderaci, nejdéle 12 měsíců od poslední komunikace. Schválený výtvor zůstává zveřejněný do odstranění nebo do zrušení účtu. Provozní záznamy a poptávky uchováváme nejdéle 24 měsíců.",
    ],
  },
  {
    title: "4. Obchodní poptávky",
    paragraphs: [
      "U poptávky zpracováváme typ zájmu, orientační nabídku, zprávu a kontakt, který uvedeš. Údaje slouží k posouzení zájmu, předání autorovi a domluvě dalšího postupu. Kontakt nepředáváme druhé straně bez tvého souhlasu.",
      "Pokud k obchodu nedojde, poptávku archivujeme nebo smažeme nejdéle do 24 měsíců.",
    ],
  },
  {
    title: "5. Obrázky a uživatelský kód",
    paragraphs: [
      "Nahrané obrázky ukládáme přes Universal Content API, které ověřuje skutečný formát, velikost a rozměry, dekóduje je a znovu kóduje do WebP. Tím se odstraňují metadata, včetně případných údajů o poloze.",
      "Hostované HTML aplikace běží v izolovaném sandboxu bez přístupu k účtům a datům JeToAI.cz. Veřejné nahrávání HTML souborů je zatím vypnuté.",
    ],
  },
  {
    title: "6. Externí služby",
    paragraphs: [
      "Při kliknutí na externí aplikaci, AI detektor nebo YouTube video opouštíš JeToAI.cz a platí podmínky dané služby. YouTube videa načítáme z domény youtube-nocookie.com až po kliknutí.",
      "Pro ochranu formulářů můžeme použít Cloudflare Turnstile. V takovém případě se do prohlížeče načte skript Cloudflare a ověření proběhne na jejich infrastruktuře.",
    ],
  },
  {
    title: "7. Příjemci a předání",
    paragraphs: [
      "Údaje zpracovávají techničtí poskytovatelé: Vercel (hosting webu), Universal Content API na našem serveru (ukládání obsahu a médií), Cloudflare (ochrana formulářů, pokud je zapnutá) a YouTube (video, pokud ho přehraješ). Neprodáváme osobní údaje třetím stranám.",
    ],
  },
  {
    title: "8. Tvá práva",
    paragraphs: [
      "Máš právo na přístup ke svým údajům, opravu, výmaz, omezení zpracování, námitku a přenositelnost v rozsahu daném GDPR. Můžeš také podat stížnost u Úřadu pro ochranu osobních údajů.",
      "Pro uplatnění práva napiš na info@jetoai.cz. Odpovíme bez zbytečného odkladu, nejpozději ve lhůtě stanovené právními předpisy.",
    ],
  },
  {
    title: "9. Děti",
    paragraphs: [
      "Web není určený dětem mladším 15 let pro publikování obsahu. Pokud takový obsah zjistíme, odstraníme ho.",
    ],
  },
  {
    title: "10. Změny zásad",
    paragraphs: [
      "Zásady můžeme aktualizovat podle změn funkcí nebo právních požadavků. Datum poslední aktualizace je vždy uvedeno na začátku stránky.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="legacy-scope px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Soukromí</p>
        <h1 className="mb-2 mt-1 text-3xl font-bold text-gray-900">Zásady ochrany osobních údajů</h1>
        <p className="mb-8 text-sm text-gray-500">Poslední aktualizace: 7. prosince 2026</p>
        <div className="space-y-8 text-gray-600">
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-xl font-bold text-gray-900">{section.title}</h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="mb-3 leading-relaxed">{paragraph}</p>
              ))}
            </section>
          ))}
          <p className="rounded-xl border border-amber-300/30 bg-amber-400/10 p-4 text-sm text-amber-100">
            Text je připravený pro aktuální funkce katalogu. Před zapnutím
            plateb, účtů a automatizovaného zpracování doporučujeme kontrolu
            právním odborníkem a doplnění konkrétních lhůt podle provozní praxe.
          </p>
        </div>
      </div>
    </div>
  );
}
