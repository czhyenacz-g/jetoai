# Verzování publikovaných výtvorů

## Co je hotové

Úprava již schváleného výtvoru nevytváří jen změnu původního záznamu. Vytvoří
**novou revizi**:

1. Původní záznam zůstává `approved` a veřejně dostupný.
2. Nová revize je samostatný UCA record ve stavu `draft`, případně `pending`
   po odeslání ke kontrole. V `data.revisionOf` odkazuje na původní record.
3. Stávající zdrojová média (cover, screenshoty, GIF, HTML) se zkopírují do
   nové revize jako privátní média. Nové soubory se ukládají také jako
   privátní.
4. Katalog po schválení revize zobrazí nejnovější schválenou verzi a starší
   záznam skryje. Sandbox sync starší HTML verzi přeskočí, takže se do
   sandboxu nasadí nová.
5. Zamítnutí nové revize nemění původní `approved` záznam. Autor vidí obě
   verze v `/moje` s označením „Nová verze“ / „Veřejná verze“.

Toto řešení je záměrně v aplikační vrstvě JeToAI. Zachovává zpětnou
kompatibilitu UCA i ostatních projektů a nevyžaduje migraci jejich dat.

## Známá omezení

- Starý záznam zůstává v UCA jako `approved` pro historii; katalog ho skryje
  podle `revisionOf` v novější schválené revizi.
- Při schválení revize UCA observer unpublishne veřejné deriváty staršího
  záznamu, takže přesné URL starých obrázků přestanou servírovat obsah.
  Zdrojová média zůstávají private pro audit.
- UCA admin neumí revizi automaticky archivovat; vidí oba records.
- Mazání celé historie revizí není zatím automatizované.

## Návrh univerzálního verzování v UCA

Pokud bude potřeba verzování pro více projektů, doporučený krok je:

- přidat `supersedes_record_id` (nullable FK) a stav `archived` nebo
  `superseded_at`;
- v API povolit vytvoření revize jen vlastníkovi původního recordu;
- při schválení revize automaticky archivovat předchozí record a unpublishovat
  jeho veřejné deriváty;
- v katalogovém API vracet jen aktuální schválenou větev;
- přesunout kopírování médií do UCA služby, aby se stejná logika nemusela
  implementovat v každém projektu.

Tato změna by měla být samostatný projekt s migrací, testy a zpětnou
kompatibilitou; v této etapě by zasáhla příliš mnoho částí produkce.
