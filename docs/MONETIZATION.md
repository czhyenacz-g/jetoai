# Monetizace

Cílem je minimalizovat bariéru pro tvůrce a vydělat první 1 EUR, ne
postavit e-shop. Nic se dnes nestrhává a žádná platba se nepředstírá.

## Publikování

Výchozí model (konfigurovatelný v `app/config/site.ts`):

- Registrace a veřejný profil zdarma.
- První 3 publikace zdarma.
- 4. a každá další publikace za 1 EUR.
- Aktualizace již publikované aplikace zdarma.
- Používání aplikací zdarma.
- Zaváděcí režim: dnes je publikování dočasně zdarma
  (`NEXT_PUBLIC_PUBLISHING_LAUNCH_FREE`).

Konfigurace:

| Proměnná | Význam |
|---|---|
| `NEXT_PUBLIC_FREE_PUBLICATIONS` | počet publikací zdarma |
| `NEXT_PUBLIC_PUBLICATION_PRICE_CENTS` | cena další publikace v centech |
| `NEXT_PUBLIC_PUBLISHING_LAUNCH_FREE` | zaváděcí režim (`false` vypne) |
| `NEXT_PUBLIC_PUBLISH_DAILY_LIMIT` | max. nových publikací za 24 h |

## Proč mikroplatba 1 EUR nestačí

Jednorázová platba 1 EUR má vysoký podíl transakčních nákladů. Před
zapnutím plateb je potřeba ověřit u konkrétního poskytovatele:

- poplatek za transakci a pevnou částku,
- měnu a převodní kurz,
- minimální částku,
- vratky a chargebacky,
- ověřování webhooků a idempotenci,
- daňové a právní povinnosti.

**Doporučení:** pokud je 1 EUR neekonomické, nabídni balíček (např. 5
publikací za 4 EUR) místo jednorázové mikroplatby. Konkrétní cenu a
podmínky musí schválit majitel.

## Obchodní zájem

- Tlačítko „Mám zájem o tuto aplikaci“ je u aplikací s `interestEnabled`.
- Poptávka se ukládá do privátní kolekce `interests` v UCA.
- Typy: koupě projektu, licence, zdrojový kód, spolupráce, jiný zájem.
- Provize za úspěšné zprostředkování: **10 %**, vždy sjednaná předem.
- Dnes žádná automatická platba, úschova ani výplaty.
- Kontakty se nepředávají bez souhlasu obou stran.

## Budoucí zdroje příjmů

- Prodej aplikací a her.
- Prodej licencí a zdrojového kódu.
- Exkluzivní prodej celého projektu.
- Dobrovolná podpora tvůrců.
- Placené zvýraznění (až po ověření, že nekazí katalog).
- Větší aplikace za vyšší poplatek.
- Placený hosting a cloudová paměť.
- Provize z obchodů.

## Co nechceme

- Falešná hodnocení a recenze.
- Platby za lepší umístění bez označení.
- Automatické výplaty bez právního základu.
- Vlastní peněženku a kreditní systém.
- Reklamy, které překrývají obsah nebo mate návštěvníka.

## Ekonomika prvních 30 dní

- Fixní náklady: 0 EUR nově (Vercel, UCA a doména jsou existující).
- Variabilní: disk UCA, případně Cloudflare při růstu.
- První cíl: 1 EUR příjmu.
- Druhý cíl: 1 EUR denně.
- Třetí cíl: 100 EUR měsíčně.
- Sledovat reálné náklady a příjmy, ne počet naprogramovaných funkcí.

## Co musí předplatit

1. Právní kontrola podmínek a zpracování údajů.
2. Ověřený platební provider a webhooky.
3. Účty tvůrců, aby šel limit vynutit.
4. Idempotentní zpracování plateb a logování.
5. Zákaznická podpora a postup vratek.

Do té doby zůstává monetizace v režimu „poptávky a zaváděcí publikování
zdarma“.
