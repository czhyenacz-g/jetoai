# Publikování a moderace

## Tok

1. Tvůrce odešle formulář na `/pridat`.
2. Server validuje vstup a skutečný formát obrázků.
3. V UCA vznikne záznam ve stavu `pending` a nahrají se média.
4. Moderátor zkontroluje záznam v UCA adminu.
5. Po schválení se aplikace objeví v katalogu (cache max. 60 s).
6. Zamítnutí nebo vrácení k úpravě se řeší ručně e-mailem.

## Co formulář vyžaduje

| Sekce | Pole | Limit / pravidlo |
|---|---|---|
| A | typ, název, krátký popis, podrobný popis, návod, kategorie, AI nástroje | název 3–80, tagline 20–160, popis 80–4000, návod 30–2000 |
| B | hlavní obrázek, až 3 screenshoty, volitelný GIF | 2 MB / 2 MB / 5 MB, JPG/PNG/WebP/GIF |
| C | YouTube video | povinné, jen youtube.com / youtu.be, 11znakové ID |
| D | veřejná https URL aplikace | povinné; HTML upload je vypnutý |
| E | zájem o budoucí prodej | ano / možná / ne |
| F | jméno, přezdívka, e-mail, bio, práva, pravidla, souhlas | e-mail nikdy veřejně |

## Limity

- Hlavní obrázek: 2 MB, doporučeno 16:9 (1600×900).
- Screenshot: 2 MB, max. 3 soubory.
- GIF: 5 MB, jen skutečný GIF.
- HTML: 1 MB, jeden soubor — **nepřijímá se**, dokud není izolovaný hosting.
- Denní limit publikací: 1 na tvůrce (připraveno; bez účtů nevynutitelné).
- Rate limit serveru: 3 příspěvky / hodina / IP, 5 poptávek / hodina / IP.

## UCA kolekce

### `apps`

`auto_approve = false`, `visibility = public`.

Data záznamu:

```json
{
  "kind": "app|game",
  "name": "…",
  "slug": "…",
  "tagline": "…",
  "description": "odstavce oddělené prázdným řádkem",
  "howTo": "jeden krok na řádek",
  "category": "hry|kancelar|vzdelavani|ostatni",
  "aiTools": ["claude", "chatgpt"],
  "videoUrl": "https://www.youtube.com/watch?v=…",
  "appUrl": "https://…",
  "interest": "ano|mozna|ne",
  "authorName": "…",
  "authorEmail": "… (privátní)",
  "authorHandle": "…",
  "authorBio": "…",
  "tags": "…",
  "source": "jetoai-web",
  "submittedAt": "ISO",
  "consentAt": "ISO",
  "appUrlKind": "external",
  "iframeAllowed": false,
  "htmlUpload": false
}
```

Média mají v `public_metadata.role` hodnotu `cover`, `screenshot` nebo `gif`.
Cover je povinný; bez něj se záznam v katalogu nezobrazí.

### `interests`

`auto_approve = false`, `visibility = private`.

Data: `appSlug`, `appName`, `authorSlug`, `type`, `offer`, `message`,
`contact` (privátní), `consent`, `createdAt`, `status`.

## Stavy moderace

| Stav | Význam | Veřejně? |
|---|---|---|
| `pending` | čeká na kontrolu | ne |
| `approved` | schváleno | ano |
| `rejected` | zamítnuto | ne |

Provozní stavy „vyžaduje úpravu“, „pozastaveno“ a „archivováno“ se dnes řeší
domluvou a změnou statusu; samostatný stav v UCA není. Pro první verzi to
stačí, ale pro větší objem doporučujeme doplnit.

## Moderace v UCA

1. Přihlas se do Filament adminu `https://content-api.darbujan.com/admin`.
2. Otevři projekt `jetoai` → kolekci `apps` → záznam se statusem `pending`.
3. Zkontroluj:
   - funguje `appUrl` bez přihlášení,
   - video je dostupné a ukazuje skutečnou funkčnost,
   - obrázky odpovídají aplikaci,
   - popis nepřehání a neporušuje pravidla,
   - e-mail je vyplněný a smysluplný.
4. Schval (`approved`) nebo zamítni (`rejected`).
5. Při zamítnutí pošli autorovi e-mail s důvodem (ručně; notifikace není).

**Nikdy neotvírej uživatelský HTML v privilegovaném kontextu administrace.**
Dnes se HTML nepřijímá. Až bude, kontroluj ho jen v sandboxované doméně.

## Video

- Povinné pro externí tvůrce.
- Veřejné nebo „neveřejné“ (unlisted) přes odkaz.
- Délka 30 s až 3 min, bez nutnosti komentáře a obličeje.
- Embed vytváří systém z ověřeného ID, ne uživatel.
- Redakční ukázkové aplikace mají evidovanou výjimku (`editorialExemption`).

## Co chybí

- Účty tvůrců a správa vlastních výtvorů (Google OAuth).
- Přesné počítadlo zbývajících publikací.
- Platby za další publikace.
- Automatické e-mailové notifikace.
- Record-level ACL v UCA (dnes izolace po projektech, ne po uživatelích).
- Veřejné nahrávání HTML a jeho karanténa na oddělené doméně.

Postup zapnutí je v [OPERATIONS.md](OPERATIONS.md).
