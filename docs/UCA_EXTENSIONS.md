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
| 1 | Profily a identity | **Implementováno minimálně** — `identities`, `profiles`, provider+sub. | blokace identity, avatar upload, handle | Použito JeToAI OAuth. |
| 2 | Record-level ACL | **Implementováno** — `owner_identity_id`, `record_shares` view/edit, media kontrola. | správa share v adminu/API | Používá JeToAI; cizí data 404. |
| 3 | Centrální rate limiting | **Částečně ano** — DB cache, per token/IP, per route; media limity per projekt. | Per-user limity, správa limitů v adminu, jednotný error formát | Stačí. JeToAI má navíc vlastní gate a stropy front. |
| 4 | Publikační a kapacitní kvóty | Není obecná kvóta. | Atomické countery, kvóty per projekt/uživatel, perioda | JeToAI řeší ledgerem v UCA. Obecná kvóta až při více klientech. |
| 5 | Karanténa médií | **Implementováno** — `media_private_until_approved`, private upload, signed admin preview. | skenování/AV, kvóty | Použito u JeToAI `apps`. |
| 6 | Média až po schválení | **Implementováno** — observer publikuje při approve, skrývá při reject/pending/delete. | ruční publish UI | Derivát má `record_id` a roli. |
| 7 | Schvalovací proces | Stavy draft/pending/approved/rejected, auto_approve, AI, Filament. | „vyžaduje úpravu / pozastaveno“, historie | Pro první provoz stačí. |
| 8 | E-mailové notifikace | Mail a queue existují, ale jen pro vybrané moduly (kandidáti, profile access). | Generická notifikace/outbox pro records a média | JeToAI posílá přes Resend z Next.js. UCA outbox je kandidát na univerzální řešení. |
| 9 | Obchodní poptávky | Generické records (kolekce `interests`). | Dedikovaný stavový workflow a notifikace | Současné řešení stačí. Nedělat obecný CRM. |
| 10 | Audit důležitých operací | Částečně: moderace, automation reports, AI requesty. | Obecný `audit_events` pro změny recordů, statusů a médií | Užitečné pro moderaci; není blokující. |
| 11 | Spotřeba úložiště | `media.size_bytes`; retenční command; agregace není. | report/limit per projekt | Není blokující. |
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

Tato etapa už UCA rozšířila: **identity, profily, record ACL, drafty,
karanténa médií a publish on approval**. Je to obecné a zpětně kompatibilní;
JeToAI je první klient. Další priority jsou blokace identity, audit log a
generické notifikace/outbox.
