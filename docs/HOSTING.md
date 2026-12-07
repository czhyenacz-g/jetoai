# Hosting a komerční podmínky

## Zjištění k 7. 12. 2026

Vercel **Hobby** je podle Fair Use Guidelines určený pouze pro osobní,
nekomerční použití. Komerčním použitím je mimo jiné:

- přijímání plateb nebo žádost o platbu,
- reklama na produkt/službu,
- affiliate odkazy, pokud jsou hlavním účelem webu,
- zobrazování reklam (včetně AdSense),
- placená práce na webu.

Zdroj: Vercel Fair Use Guidelines a ceník (ověřeno 7. 12. 2026). Výklad se
může změnit; před rozhodnutím si přečti aktuální podmínky.

**Riziko:** JeToAI.cz dnes obsahuje affiliate banner Ronsoft a Dyson. To může
být posouzeno jako komerční použití i bez spuštění plateb. Hobby účet může být
pozastaven. Není to právní posudek, ale provozní riziko, které je potřeba
vyřešit před prvním příjmem.

## Možnosti

| Řešení | Náklad | Výhody | Nevýhody |
|---|---|---|---|
| **Vercel Pro** | **20 USD / deploying seat / měsíc** (včetně 20 USD usage credit) | nejjednodušší, zachová Next.js, analytics, preview | nový fixní náklad |
| Stávající VPS (kde běží UCA) | 0 USD navíc, pokud má kapacitu | žádný nový paušál, plná kontrola | Node/PM2/nginx, SSL, monitoring, zálohy, ruční deploy |
| Cloudflare Pages/Workers | 0 USD na free tarifu | globální CDN, free tier | Next.js 15 SSR vyžaduje adaptér (OpenNext), migrace a testy |
| Netlify / jiný hosting | 0–20 USD | může povolit komerci na free tarifu | ověřit aktuální podmínky a podporu Next.js |
| Zůstat na Hobby bez monetizace | 0 USD | žádné nové náklady | nelze plnit obchodní cíl; affiliate už riziko |

## Doporučení

1. **Nezapínej platby ani tržiště na Hobby.**
2. Před prvním reálným příjmem zvol jednu cestu:
   - **nejrychlejší a nejbezpečnější: Vercel Pro** (20 USD/měsíc),
   - nebo migrace na stávající VPS / Cloudflare a Hobby opustit.
3. Do rozhodnutí zvaž, zda affiliate bannery dočasně nevypnout
   (`NEXT_PUBLIC_RONSOFT_ENABLED=false`) — snižuje to riziko pozastavení,
   ale také příjem.
4. Rozhodnutí a případný upgrade proveď majitel; agent nesmí zavádět novou
   placenou službu bez schválení.

## Co je potřeba udělat při přechodu na Pro

1. Vercel dashboard → Team → Upgrade to Pro.
2. Ověřit, že projekt `jetoai` je pod Pro týmem.
3. Zkontrolovat usage a nastavit spending limit.
4. Znovu nasadit a ověřit produkci.
5. Aktualizovat tuto dokumentaci a report nákladů.

## Poznámka k UCA

Universal Content API běží na existujícím VPS a nový projekt `jetoai`
nepřidává fixní náklad. Roste jen disk a počet řádků. Před větším objemem
je potřeba nastavit zálohy a monitoring.
