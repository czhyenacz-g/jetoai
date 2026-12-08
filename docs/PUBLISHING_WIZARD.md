# Publikační průvodce `/pridat`

Šestikrokový wizard, který má snížit bariéru publikování. Vždy zobrazuje jen
aktuální krok; serverové API, UCA integrace, validace, karanténa médií a
moderace zůstávají beze změny.

## Kroky

1. **Nápad** — typ, název, krátký popis. Bez přihlášení.
2. **Přihlášení** — Google OAuth. Přeskočí se, pokud je uživatel přihlášený.
   Teprve tady se zobrazí výhody účtu.
3. **Aplikace** — externí https URL, nebo HTML soubor v izolovaném sandboxu.
4. **Prezentace** — hlavní obrázek, volitelné screenshoty/GIF a volitelné YouTube video. Hlavní obrázek je povinný až při odeslání.
5. **Detaily** — kategorie, AI nástroje, popis, návod, štítky, zájem o prodej.
6. **Náhled** — katalogová karta, práva, pravidla, souhlas, odeslání.

## Chování

- Každý krok validuje jen svá pole; finální serverová validace je stejná
  jako dřív (`/api/submissions`).
- Textový koncept se automaticky ukládá do `localStorage`
  (`jetoai-publish-wizard-v1`). Soubory se do localStorage neukládají.
- Před OAuth se koncept uloží; po návratu na `/pridat?krok=3` se obnoví.
- Pokud jsou účty vypnuté, krok 2 vysvětlí, že přihlášení není dostupné.
  Uživatel si může průvodce prohlédnout, ale odeslání zůstává zakázané.
  Nevzniká falešné ani obejité přihlášení.
- Pokud je zavřený submission gate (chybí Turnstile nebo auth), průvodce
  lze projít, ale odeslání je zakázané.
- HTML varianta je aktivní: jeden soubor max. 1 MB, UTF-8, bez externích
  závislostí a síťových požadavků. Uloží se jako private médium a do
  sandboxu se nasadí až po schválení.
- Hlavní obrázek je povinný při odeslání, ale ne při ukládání konceptu.
  YouTube video je volitelné; u budoucího placeného prodeje bude podmínkou.
- Prezentační pole sdílí wizard i editace výtvoru.
- U existujícího výtvoru lze HTML nahrát i v `/moje/{id}/upravit`; volba
  „Jak se má výtvor spustit?“ je vždy nahoře ve formuláři.
- Turnstile widget je na posledním kroku, pokud je nakonfigurovaný.
- Analytika posílá jen anonymizované `publish_wizard_step` s číslem kroku;
  nikdy obsah polí ani soubory.

## Přístupnost a UX

- Progress bar s `role="progressbar"` a aktuálním krokem.
- Zpět na předchozí krok, klávesnicové ovládání, labely a fieldsetů.
- Plynulé přechody respektují `prefers-reduced-motion`.
- Žádná modální okna; vše v toku stránky.
- Mobilní rozvržení jednoho sloupce.

## Obrázky

Viz `docs/screenshots/wizard-1-desktop.webp` až `wizard-6-mobile.webp`.
Screenshoty kroků 3–6 vznikly lokálně se simulovanou přihlášenou identitou,
protože produkce zatím nemá Google OAuth credentials.

## Co zůstává

- Reálné Google OAuth credentials a Turnstile klíče.
- Serverové koncepty s médii (aktuálně textový koncept v prohlížeči +
  samostatný `/moje/koncept`).
- Samostatná registrovatelná doména pro sandbox (nyní subdoména).
