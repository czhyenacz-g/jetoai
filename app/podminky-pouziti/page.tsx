import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Podmínky používání",
  description:
    "Pravidla používání JeToAI.cz, Google přihlášení, publikování aplikací a HTML her, moderace a obchodního zprostředkování.",
  alternates: { canonical: "/podminky-pouziti" },
};

const SECTIONS = [
  {
    title: "1. Kdo web provozuje",
    paragraphs: [
      "JeToAI.cz je český katalog aplikací a her vytvořených s pomocí umělé inteligence a zároveň místo pro kritické myšlení o AI obsahu. Provozovatelem je redakce JeToAI.cz. Kontaktovat nás můžeš na info@jetoai.cz.",
    ],
  },
  {
    title: "2. Co na webu najdeš",
    paragraphs: [
      "Katalog obsahuje aplikace a hry, které vytvořili jejich autoři, a redakční ukázky. U každé položky uvádíme autora, použitý AI nástroj, kategorii a informaci o tom, jak aplikace pracuje s daty.",
      "Sekce AI detektivka obsahuje informace o rozpoznávání AI obsahu, odkazy na externí detektory a postupy ověřování. Výsledky externích nástrojů nejsou verdiktem JeToAI.cz.",
    ],
  },
  {
    title: "3. Účet a Google přihlášení",
    paragraphs: [
      "Pro publikování výtvorů se přihlašuješ přes Google. Vytvořením účtu potvrzuješ, že údaje, které nám Google předá, můžeš použít, a že nebudeš účet zneužívat.",
      "Účet je osobní. Odpovídáš za obsah publikovaný pod svým účtem. Můžeme účet omezit nebo zablokovat, pokud porušuje tyto podmínky, ohrožuje bezpečnost nebo obtěžuje ostatní.",
      "Přihlášení můžeme kdykoli ukončit nebo účet na tvou žádost smazat. Smazáním účtu se odstraní veřejný profil a výtvory se skryjí; některé provozní záznamy můžeme uchovat po dobu potřebnou pro moderaci, bezpečnost nebo právní povinnosti.",
    ],
  },
  {
    title: "4. Publikování výtvorů",
    paragraphs: [
      "Publikovat můžeš aplikaci nebo hru, ke které máš práva a která neporušuje práva třetích stran. Odesláním potvrzuješ, že obsah je tvůj nebo že máš svolení k jeho zveřejnění.",
      "Zakázaný je škodlivý kód, obcházení bezpečnostních opatření, vydávání cizího obsahu za vlastní, podvodné nebo zavádějící funkce, phishing, malware a obsah porušující právní předpisy.",
      "Každý výtvor prochází ruční kontrolou. Můžeme ho odmítnout, vrátit k úpravě, pozastavit nebo kdykoli deaktivovat, pokud porušuje tato pravidla nebo ohrožuje návštěvníky. Hlavní důvod vždy uvedeme.",
      "Aktualizace již schváleného výtvoru se znovu zařadí do moderace. Veřejná verze se do schválení skryje. Nahrání nových obrázků ani HTML souboru neobchází moderaci.",
    ],
  },
  {
    title: "5. Obsah a licence",
    paragraphs: [
      "Vlastnictví výtvoru zůstává tobě. Publikováním nám uděluješ nevýhradní licenci k hostování, zobrazování, technickému zpracování (např. náhledy, WebP, sandbox) a propagaci výtvoru v rámci JeToAI.cz.",
      "Licence trvá do odstranění výtvoru nebo zrušení účtu. Technické kopie a záložní záznamy můžeme uchovat po omezenou dobu potřebnou pro obnovu a bezpečnost.",
      "Zodpovídáš za licenci použitých obrázků, hudby, knihoven a dalších součástí. Nemusíme být schopni ověřit všechna práva; při stížnosti obsah prošetříme a můžeme ho skrýt.",
    ],
  },
  {
    title: "6. Spouštění aplikací a HTML sandbox",
    paragraphs: [
      "HTML aplikace spouštíme v izolovaném sandboxu na samostatné doméně bez přístupu k účtům, cookies a datům JeToAI.cz. Externí aplikace běží na cizím hostingu a řídí se podmínkami svého provozovatele.",
      "Aplikace poskytujeme tak, jak jsou. Nezaručujeme jejich dostupnost, funkčnost ani vhodnost pro konkrétní účel. U aplikací, které ukládají data, se vždy podívej na informaci o datech a soukromí.",
      "HTML soubor musí být jediný samostatný soubor do 1 MB, bez externích knihoven, API, tajných klíčů a síťových požadavků. Pokud podmínky nesplňuje, nemusí být přijat nebo může být kdykoli odstraněn.",
    ],
  },
  {
    title: "7. Moderace a nahlášení",
    paragraphs: [
      "Moderace je ruční. Můžeme požadovat doplnění popisu, videa, oprávnění nebo technickou opravu. Zamítnutý výtvor zůstává neveřejný.",
      "Závadný obsah můžeš nahlásit na info@jetoai.cz nebo přes odkaz „Nahlásit závadu“ na detailu aplikace. Nahlášení posoudíme a můžeme obsah okamžitě deaktivovat.",
    ],
  },
  {
    title: "8. Obchodní zprostředkování",
    paragraphs: [
      "U vybraných výtvorů můžeš poslat poptávku na koupi projektu, licenci, zdrojový kód nebo spolupráci. Poptávku předáme autorovi a budeme fungovat jako prostředník.",
      "Provize za úspěšně zprostředkovaný obchod je 10 % a vždy se sjednává předem. V současné fázi nejde o finanční úschovu, automatické vypořádání ani záruku obchodu. Kontakty si strany předávají až se vzájemným souhlasem.",
      "Před platbou vždy uzavři písemnou dohodu nebo smlouvu. Nedoporučujeme posílat peníze předem bez jasně definovaného plnění a možnosti reklamace.",
    ],
  },
  {
    title: "9. Ceny publikování",
    paragraphs: [
      "Během zaváděcího období je publikování zdarma. Do budoucna počítáme s modelem, kdy jsou první tři publikace zdarma a každá další stojí 1 EUR, aktualizace již publikované aplikace je zdarma. Konkrétní ceny a limity jsou uvedeny u formuláře a mohou se měnit.",
      "Aktuálně neprobíhá žádná platba. Pokud v budoucnu přibude, nebude stržena bez tvého výslovného potvrzení.",
    ],
  },
  {
    title: "10. Notifikace",
    paragraphs: [
      "O zaslání výtvoru, schválení, vrácení k úpravě a obchodní poptávce posíláme provozní e-maily. Nejsou to marketingové zprávy a nelze se z nich odhlásit odděleně od účtu.",
    ],
  },
  {
    title: "11. Odpovědnost a dostupnost",
    paragraphs: [
      "Web se snažíme udržovat dostupný a aktuální, ale nemůžeme zaručit nepřetržitý provoz ani úplnou bezchybnost. Obsah může obsahovat chyby nebo neaktuální informace.",
      "Neneseme odpovědnost za obsah externích aplikací, odkazů a služeb třetích stran. Používání webu a aplikací je na tvé vlastní odpovědnosti v rozsahu, který připouští právní předpisy.",
    ],
  },
  {
    title: "12. Změny podmínek",
    paragraphs: [
      "Podmínky můžeme upravit, pokud se změní funkce webu nebo právní požadavky. Podstatné změny se snažíme oznámit na webu. Pokračováním v používání webu po změně souhlasíš s novým zněním.",
      "Aktuální zásady ochrany osobních údajů najdeš na /zasady-ochrany-osobnich-udaju.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="legacy-scope px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">Právní informace</p>
        <h1 className="mb-2 mt-1 text-3xl font-bold text-gray-900">Podmínky používání</h1>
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
            Dokument popisuje skutečnou implementaci. Před zapnutím plateb a
            automatického vypořádání obchodů doporučujeme kontrolu právním
            odborníkem.
          </p>
        </div>
      </div>
    </div>
  );
}
