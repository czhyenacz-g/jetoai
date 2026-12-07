# Rozšíření Universal Content API — audit a doporučení

Stav ověřen 7. 12. 2026 na produkci `content-api.darbujan.com` a v repu
`/srv/projects/universal-content-api`. Cíl: neimplementovat všechno, jen to,
co potřebuje současná etapa JeToAI.cz, a navrhnout zbytek univerzálně.

## Co UCA už umí

- **Projekty a izolace** — každý projekt má vlastní kolekce, records a média;
  token projektu A nesmí číst data projektu B.
- **Kolekce** — veřejné/privátní, `auto_approve`, skupiny přes API.
- **Records** — generický JSON, stavy `pending` / `approved` / `rejected`,
  filtry, stránkování, limity velikosti.
- **Média** — skutečný MIME, dekódování, resize, WebP re-encode, odstranění
  metadat, privátní viditelnost, signed URL, veřejný derivát přes publish.
- **Moderace** — ruční ve Filamentu, volitelná AI předkontrola, historie
  moderací.
- **Rate limiting** — Laravel RateLimiter nad databázovým cache (persistentní
  mezi PHP workery), per token/IP, per route; per-projekt limity pro média.
- **Fronta a e-mail** — databázová queue, SMTP, existující mail classes pro
  vybrané moduly.
- **Admin** — Filament pro projekty, kolekce, records, média, tokeny.

## Matice 12 oblastí

| # | Oblast | Stav v UCA | Co chybí | Pro JeToAI teď |
|---|---|---|---|---|
| 1 | Profily a identity | Není. `users` je jen pro Filament adminy. | `identities`/`profiles`, provider + `sub`, veřejný profil, blokace | Není potřeba, dokud nejsou účty. Navrhnout před Google OAuth. |
| 2 | Record-level ACL | Není. Autorizace jen projekt + token. | owner key / ACL tabulka, kontrola u recordů a médií | Není potřeba při jednom serverovém tokenu. Nutné s účty. |
| 3 | Centrální rate limiting | **Částečně ano** — DB cache, per token/IP, per route; media limity per projekt. | Per-user limity, správa limitů v adminu, jednotný error formát | Stačí. JeToAI má navíc vlastní gate a stropy front. |
| 4 | Publikační a kapacitní kvóty | Není obecná kvóta. | Atomické countery, kvóty per projekt/uživatel, perioda | JeToAI řeší ledgerem v UCA. Obecná kvóta až při více klientech. |
| 5 | Karanténa médií | Privátní média a skupiny existují, ale upload do veřejné kolekce je hned veřejný. | Karanténní stav, skenování, výchozí private pro vybrané kolekce | Obrázky jsou veřejné prezentace, ne citlivá data. Zdokumentováno. |
| 6 | Média až po schválení | `media:publish` umí veřejný derivát, ale derivát nemá `record_id` a není automatika při schválení. | Auto-publish při approve, vazba derivátu na record, admin akce | Odloženo. Před citlivými médii nutné doplnit. |
| 7 | Schvalovací proces | Stavy pending/approved/rejected, auto_approve, AI moderace, Filament. | Stavy „vyžaduje úpravu / pozastaveno / archivováno“, historie rozhodnutí | Pro první provoz stačí. Doplnit při větším objemu. |
| 8 | E-mailové notifikace | Mail a queue existují, ale jen pro vybrané moduly (kandidáti, profile access). | Generická notifikace/outbox pro records a média | JeToAI posílá přes Resend z Next.js. UCA outbox je kandidát na univerzální řešení. |
| 9 | Obchodní poptávky | Generické records (kolekce `interests`). | Dedikovaný stavový workflow a notifikace | Současné řešení stačí. Nedělat obecný CRM. |
| 10 | Audit důležitých operací | Částečně: moderace, automation reports, AI requesty. | Obecný `audit_events` pro změny recordů, statusů a médií | Užitečné pro moderaci; není blokující. |
| 11 | Spotřeba úložiště | `media.size_bytes` a metadata; agregace není. | Report/limit per projekt, UI | Není blokující. Doplnit před větším objemem. |
| 12 | Data aplikací | Records jsou generický JSON, bez ACL a bez runtime API. | Memory API, namespace, ACL, kvóty | Záměrně neimplementovat. Patří do roadmapy. |

## Co doporučuji doplnit jako první (až po Turnstile)

Pořadí podle přínosu pro JeToAI i ostatní projekty:

1. **Identity/profiles** — univerzální `identities` (provider, provider_user_id,
   unique), `profiles` (display name, bio, avatar media, is_blocked). Použít
   pro Google OAuth a budoucí další providery.
2. **Record-level ACL** — `owner_identity_id` nebo `record_acl`; vynutit
   v API i Filamentu. Bez toho nelze bezpečně pustit uživatelské účty.
3. **Generický audit log** — `audit_events` s projektem, aktérem, akcí,
   cílem a JSON diffem. Read-only v adminu.
4. **Generické notifikace/outbox** — šablona + příjemce + stav; nahradí
   projektové e-maily a umožní JeToAI přesunout notifikace z Next.js do UCA.
5. **Media quarantine + publish on approval** — per-kolekce přepínač
   „média private do schválení“, auto-publish a vazba derivátu na record.
6. **Kvóty a spotřeba** — atomické countery a report; navrhnout až po
   zavedení účtů a reálného objemu.

## Co nedělat

- Nezavádět novou databázi pro každý projekt.
- Nedělat obecný CRM, chat ani sociální síť.
- Nepřidávat Memory API, dokud není stabilní katalog a účty.
- Neměnit stávající chování recordů a médií bez migrace a testů.
- Neohrozit ostatní projekty nasazením neotestované změny do produkce.

## Závěr pro tuto etapu

Současná etapa **nepotřebuje změnu kódu UCA**. Vystačí:

- projektová izolace,
- minimální token,
- privátní kolekce `interests` a `publication_ledger`,
- UCA rate limiting,
- ruční moderace ve Filamentu.

První skutečná investice do UCA má být **identity + record ACL** při
zapnutí účtů. Tím se UCA posune z generického content API na platformu
použitelnou pro všechny vlastní projekty.
