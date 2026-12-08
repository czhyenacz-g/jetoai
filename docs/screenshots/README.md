# Screenshoty implementace

Pořízeno 7. 12. 2026 headless Chromiem na produkci `https://jetoai.cz`
(kromě vývojových stavů, které jsou označené).

| Soubor | Obrazovka |
|---|---|
| `01-homepage-neon-purple.webp` | homepage, výchozí téma |
| `02-homepage-cyber-green.webp` | homepage po přepnutí tématu |
| `03-homepage-neon-fire.webp` | homepage po přepnutí tématu |
| `04-homepage-mobile.webp` | homepage na mobilu 390×844 |
| `05-katalog.webp` | katalog s filtry |
| `06-kategorie-hry.webp` | kategorie Hry |
| `07-detail-aplikace.webp` | detail Pavouk turnaje |
| `08-spustena-aplikace.webp` | aplikace spuštěná v sandboxu |
| `09-formular-publikovani.webp` | publikační formulář |
| `10-profil-tvurce.webp` | veřejný profil tvůrce |
| `11-navod.webp` | návod na export HTML |
| `12-app-standard.webp` | JeToAI App Standard |
| `13-ai-detektivka.webp` | AI detektivka |
| `14-final-home-neon-purple.webp` | finální produkce, Neon Purple |
| `15-final-home-cyber-green.webp` | finální produkce, Cyber Green |
| `16-final-home-neon-fire.webp` | finální produkce, Neon Fire |
| `17-final-mobile-menu.webp` | finální mobilní menu |
| `18-final-pridat-closed.webp` | zavřené nahrávání do Turnstile |

Chybí screenshot administrátorské moderace: UCA Filament admin vyžaduje
přihlašovací údaje, které v době implementace nebyly v session k dispozici.
Moderace je popsaná v `docs/PUBLISHING.md`.

## Průvodce publikováním (`/pridat`)

| Soubor | Obrazovka |
|---|---|
| `wizard-1-desktop.webp` / `wizard-1-mobile.webp` | krok 1 – Co jsi vytvořil? |
| `wizard-2-desktop.webp` / `wizard-2-mobile.webp` | krok 2 – Přihlášení |
| `wizard-3-desktop.webp` / `wizard-3-mobile.webp` | krok 3 – Kde běží |
| `wizard-4-desktop.webp` / `wizard-4-mobile.webp` | krok 4 – Obrázky a video |
| `wizard-5-desktop.webp` / `wizard-5-mobile.webp` | krok 5 – Kategorie a popis |
| `wizard-6-desktop.webp` / `wizard-6-mobile.webp` | krok 6 – Náhled a odeslání |

Screenshoty kroků 2–6 vznikly lokálně se simulovanou identitou, aby byly
vidět i kroky za přihlášením. Produkce bez Google OAuth credentials zobrazí
krok 2 jako vysvětlení, že přihlášení ještě není dostupné; kroky 3–6 lze
prohlédnout, ale odeslání je vypnuté.

## Přihlášení a uživatelské menu

| Soubor | Obrazovka |
|---|---|
| `auth-desktop-logged-in.webp` | desktop, přihlášený uživatel – avatar + křestní jméno |
| `auth-desktop-menu.webp` | desktop, otevřené menu účtu |
| `auth-desktop-1280.webp` | desktop 1280 px, přihlášený stav |
| `auth-desktop-logged-out.webp` | desktop, nepřihlášený – „Přihlásit se“ |
| `auth-mobile-logged-in.webp` | mobil, přihlášený – avatar v hlavičce |
| `auth-mobile-logged-out.webp` | mobil, nepřihlášený – ikona přihlášení |
| `auth-mobile-menu.webp` | mobilní menu s profilem a odkazy |
| `auth-mobile-avatar-menu.webp` | mobil, dropdown z avatara v hlavičce |

Screenshoty jsou z produkce `jetoai.cz` s dočasným testovacím účtem; e-mail
není v UI ani v `/api/auth/me` vystavený.

## Publikační proces a prezentační média

| Soubor | Obrazovka |
|---|---|
| `ux-wizard-step4-desktop.webp` | krok 4 – hlavní obrázek, volitelné video, screenshoty a GIF |
| `ux-wizard-step6-desktop.webp` | krok 6 – skutečná katalogová karta s nahraným obrázkem |
| `ux-wizard-step4-mobile.webp` | krok 4 na mobilu |
| `ux-wizard-step6-mobile.webp` | krok 6 na mobilu |
| `ux-edit-form-desktop.webp` | editace konceptu – stejná prezentační pole jako wizard |
| `ux-edit-form-saved-desktop.webp` | editace po nahrání obalu a HTML |

Screenshoty vznikly na produkci s dočasným testovacím účtem; po ověření byl
účet i testovací záznamy odstraněny.
| `ux-submitted-banner.webp` | potvrzení „Odesláno ke schválení“ s časem a přetrvávajícím stavem |
| `ux-comic-arrow-wizard.webp` | komiksová neonová šipka u neúplného pole ve wizardu |
| `ux-comic-arrow-edit.webp` | šipka u neúplného pole v editaci konceptu |
| `ux-comic-arrow-select.webp` | šipka u nevyplněného selectboxu „Kategorie“ |
