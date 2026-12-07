# Rate limiting a ochrana UCA

## Co je dnes zapnuté

| Vrstva | Rozsah | Limit |
|---|---|---|
| In-memory limiter v Next.js | per instance | 3 příspěvky/h, 5 poptávek/h na IP |
| Turnstile | globální bot ochrana | vyžadováno pro nahrávání, jakmile jsou klíče |
| Strop fronty příspěvků | globální přes UCA | 40 pending |
| Strop fronty poptávek | globální přes UCA | 30 pending |
| Denní limit publikací | per tvůrce (hash e-mailu) | 1 / 24 h |
| UCA records-create | globální per token | 30/min |
| UCA media-upload | globální per token | 10/min |
| UCA velikost | per request | 10 MB request, 8 MB obrázek, max. 2560 px |
| Next.js soubory | per request | celkem 4 MB |

Veřejné nahrávání je navíc zavřené, dokud nejsou Turnstile klíče. Tím je
splněn požadavek „žádné nekontrolované anonymní nahrávání“.

## Co in-memory limiter neumí

Na Vercelu běží víc instancí funkce, takže 3 příspěvky/h na IP nejsou
globální. Pro první provoz to kompenzují:

- Turnstile (boti),
- UCA throttle (globálně na token),
- strop pending fronty (globálně),
- denní limit a ledger (globálně),
- ruční moderace.

## Doporučené globální řešení

### A. Cloudflare Turnstile + WAF rate limiting

- Turnstile nevyžaduje přesun DNS.
- WAF rate limiting vyžaduje, aby doména procházela přes Cloudflare proxy
  (změna nameserverů z Wedos na Cloudflare).
- **Pozor:** DNS používá Wedos a e-mail Zoho. Před přesunem je nutné
  zkopírovat MX, SPF, DKIM a DMARC záznamy, jinak hrozí výpadek e-mailu.
- Pravidla např.:
  - `/api/submissions` — 5 requestů / 10 min / IP, block 10 min,
  - `/api/interest` — 5 requestů / 10 min / IP, block 10 min,
  - `/pridat` — managed challenge při podezřelém provozu.

### B. Upstash Redis / Vercel KV

- Globální počítadlo bez přesunu DNS.
- Free tier má limity; před zapojením ověřit cenu a podmínky.
- Vyžaduje novou env proměnnou a malý klient; nebylo zavedeno bez schválení.

### C. Zůstat u současného stavu

Pro první externí tvůrce a jednotky příspěvků denně je současná kombinace
dostatečná. Globální WAF/Redis má smysl až při větším provozu.

## Ochrana UCA proti nadměrnému nahrávání

- Jeden request max. 4 MB, jednotlivé soubory 2/2/5 MB.
- Max. 3 screenshoty + cover + GIF.
- UCA obrázky zmenšuje na max. 2560 px a re-encoduje do WebP.
- UCA má vlastní 10 uploadů/min na token.
- Fronta pending je zastropovaná, takže útočník nemůže donekonečna
  plnit moderaci.
- Token má jen `media:upload`, ne delete/publish.

## Co ještě zvážit

- Cloudflare Turnstile je priorita č. 1; bez něj je nahrávání zavřené.
- Po otevření sledovat počet pending a dobu moderace.
- Při prvním spamu zvážit Upstash nebo Cloudflare WAF.
