import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Zásady ochrany osobních údajů",
  description:
    "Jak JeToAI.cz zpracovává údaje při návštěvě webu, Google přihlášení, publikování aplikací, nahrávání HTML a obchodních poptávkách.",
  alternates: { canonical: "/zasady-ochrany-osobnich-udaju" },
};

const SECTIONS = [
  {
    title: "1. Kdo zpracovává údaje",
    paragraphs: [
      "Správcem osobních údajů je provozovatel JeToAI.cz. Ve věcech ochrany údajů a žádostí podle GDPR nás kontaktuj na info@jetoai.cz.",
      "Web provozujeme na infrastruktuře Vercel (hosting Next.js) a na vlastním serveru, kde běží Universal Content API (UCA) pro obsah, média a uživatelské profily.",
    ],
  },
  {
    title: "2. Návštěva webu, analytika a téma",
    paragraphs: [
      "Pro základní anonymní statistiku návštěvnosti používáme Vercel Analytics. Nesbíráme obsah formulářů pro analytické účely a nesnažíme se návštěvníky identifikovat napříč weby.",
      "V prohlížeči ukládáme volbu barevného tématu (localStorage) a rozpracovaný publikační koncept. Nejde o reklamní cookies ani profilování.",
      "Volitelně může být zapnutý GoatCounter. Pokud je aktivní, zpracovává anonymní souhrnné údaje o návštěvnosti podle svých zásad.",
    ],
  },
  {
    title: "3. Google přihlášení",
    paragraphs: [
      "Přihlášení tvůrce probíhá přes Google OAuth. Google nám předá stabilní identifikátor účtu (sub), e-mail a jméno; ověřujeme, že e-mail je ověřený. Nepřistupujeme ke Gmailu, Disku, kalendáři ani jiným datům Google účtu.",
      "Z těchto údajů vytvoříme v UCA globální identitu a projektový profil. Veřejně zobrazujeme pouze přezdívku, bio a výtvory, které výslovně označíš jako veřejné. E-mail není veřejný.",
      "Po přihlášení ukládáme podepsanou session cookie (httpOnly, SameSite=Lax), aby ses nemusel přihlašovat při každé návštěvě. Cookie slouží jen k přihlášení a nelze ji použít k reklamě.",
      "Google údaje používáme výhradně pro přihlášení, správu vlastního profilu a vlastních výtvorů. Právním základem je plnění služby a tvůj souhlas s přihlášením.",
    ],
  },
  {
    title: "4. Publikování aplikací a her",
    paragraphs: [
      "Při odeslání výtvoru zpracováváme: název a popis, kategorii, použité AI nástroje, odkaz na aplikaci nebo nahraný HTML soubor, YouTube odkaz, obrázky, přezdívku, bio, štítky a kontaktní e-mail. E-mail slouží k moderaci a komunikaci a nikdy se nezobrazuje veřejně.",
      "Obrázky a HTML soubory ukládáme přes UCA. Obrázky se dekódují, zmenší a znovu kódují do WebP, čímž se odstraňují metadata včetně případné GPS polohy. HTML soubor se ukládá jako privátní artefakt a veřejně se nasadí až po schválení.",
      "Neschválené a zamítnuté záznamy a jejich média uchováváme po dobu potřebnou k moderaci. Média zamítnutých záznamů mažíme nejpozději po 90 dnech; záznam může zůstat pro historii moderace. Schválený výtvor zůstává zveřejněný do odstranění nebo do zrušení účtu.",
      "Právním základem je plnění služby a oprávněný zájem na moderaci a bezpečnosti. Kontaktní údaje používáme jen pro moderaci a domluvenou komunikaci.",
    ],
  },
  {
    title: "5. Obrázky, HTML a sandbox",
    paragraphs: [
      "Nahrané obrázky jsou do schválení privátní. Veřejný derivát vznikne až při schválení recordu; při zamítnutí, návratu k úpravě nebo smazání se veřejná verze skryje.",
      "HTML aplikace běží na vlastních subdoménách `*.jetoai.cz` (hosting Cloudflare) nebo na `sandbox.jetoai.cz`, vždy v izolovaném sandboxu bez přístupu k účtům, cookies a datům JeToAI.cz. Zveřejní se jen schválený soubor.",
    ],
  },
  {
    title: "6. Notifikace",
    paragraphs: [
      "Provozní e-maily (nový výtvor ke kontrole, schválení, vrácení k úpravě, obchodní poptávka) posíláme přes Resend. Příjemcem je provozovatel nebo autor výtvoru; e-mail obsahuje jen údaje potřebné k vyřízení.",
      "Notifikační e-maily neobsahují marketing a nelze se z nich odhlásit od provozních zpráv; mohou být zasílány jen v souvislosti s tvým účtem a obsahem.",
    ],
  },
  {
    title: "7. Obchodní poptávky",
    paragraphs: [
      "U poptávky zpracováváme typ zájmu, orientační nabídku, zprávu a kontakt. Údaje slouží k posouzení zájmu, předání autorovi a domluvě dalšího postupu. Kontakt nepředáváme druhé straně bez tvého souhlasu.",
      "Pokud k obchodu nedojde, poptávku archivujeme nebo smažeme nejpozději do 24 měsíců.",
    ],
  },
  {
    title: "8. Externí služby",
    paragraphs: [
      "Při kliknutí na externí aplikaci, AI detektor nebo YouTube video opouštíš JeToAI.cz a platí podmínky dané služby. YouTube videa načítáme z domény youtube-nocookie.com až po kliknutí.",
      "Pro ochranu formulářů používáme Cloudflare Turnstile, pokud je zapnutý. V takovém případě se do prohlížeče načte skript Cloudflare a ověření proběhne na jejich infrastruktuře.",
    ],
  },
  {
    title: "9. Příjemci a předání",
    paragraphs: [
      "Údaje zpracovávají techničtí poskytovatelé: Vercel (hosting webu a analytika), Universal Content API na vlastním serveru (obsah, média, profily), Cloudflare (Turnstile), Resend (provozní e-maily) a YouTube (video po kliknutí).",
      "Osobní údaje neprodáváme. Předáváme je jen v rozsahu potřebném pro službu, nebo pokud to vyžaduje zákon.",
    ],
  },
  {
    title: "10. Tvá práva",
    paragraphs: [
      "Máš právo na přístup, opravu, výmaz, omezení zpracování, námitku a přenositelnost v rozsahu GDPR. Můžeš podat stížnost u Úřadu pro ochranu osobních údajů.",
      "Pro uplatnění práva napiš na info@jetoai.cz. Odpovíme bez zbytečného odkladu, nejpozději ve lhůtě stanovené právními předpisy.",
    ],
  },
  {
    title: "11. Děti",
    paragraphs: [
      "Web není určený dětem mladším 15 let pro publikování obsahu. Pokud takový obsah zjistíme, odstraníme ho.",
    ],
  },
  {
    title: "12. Změny zásad",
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
        <p className="mb-8 text-sm text-gray-500">Poslední aktualizace: 8. prosince 2026</p>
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
            Text popisuje skutečnou implementaci. Před zapnutím plateb a
            obchodního vypořádání doporučujeme kontrolu právním odborníkem.
          </p>
        </div>
      </div>
    </div>
  );
}
