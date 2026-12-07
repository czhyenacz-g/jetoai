# Hosting a komerční podmínky

## Ověřený stav (7. 12. 2026)

Vercel projekt `jetoai` patří týmu `czhyenacz-gs-projects`. Podle Vercel API
je tým na tarifu **Pro** (`plan: pro`, billing status `active`) s jedním
deploying seatem a zahrnutým usage creditem 20 USD. Projekt je tedy na
placeném tarifu, který komerční použití umožňuje.

Kontrola byla provedena přes Vercel API (`/v2/teams/team_HfflhNU4Hc18vTEKMEDmVt1T`)
a `vercel project inspect jetoai`. Nejde o domněnku z lokálního
`.env.local`; starý OIDC token v něm mohl obsahovat zavádějící údaj.

## Co to znamená

- **Žádný upgrade není potřeba.** Projekt není na Hobby.
- Affiliate bannery ani budoucí platby by neměly být důvodem k pozastavení
  pro porušení Hobby podmínek.
- Přesto platí běžné podmínky Vercelu a limity tarifu; před spuštěním plateb
  je vhodné zkontrolovat aktuální ceník a nastavit spending limit.
- Případný přechod na vlastní VPS je strategické rozhodnutí, ne nutnost
  kvůli tarifu.

## Strategie hostingu

Základní strategie zůstává:

1. **Next.js web** běží na Vercelu Pro (rychlé nasazení, preview, analytics).
2. **Universal Content API a data** běží na vlastní VPS
   (`content-api.darbujan.com`).
3. **Budoucí HTML sandbox** má být na vlastní VPS nebo na samostatném
   izolovaném hostingu, nikdy ne pod UCA doménou.

## Náklady

- Vercel Pro: stávající placený tarif, žádný nový výdaj.
- VPS: stávající infrastruktura pro UCA a další projekty.
- Nové externí služby se nezavádějí bez schválení.

## Co zkontrolovat při změně tarifu

1. `vercel project inspect jetoai` — projekt a tým.
2. Vercel API billing týmu — `plan`, `status`, `includedAllocationUsd`.
3. Po změně znovu nasadit a ověřit produkci.
4. Aktualizovat tento dokument a report nákladů.

## Poznámka

Dokument dříve chybně uváděl Hobby a doporučoval upgrade. To bylo založeno
na zastaralém údaji v lokálním prostředí, ne na skutečném stavu účtu.
Opraveno 7. 12. 2026.
