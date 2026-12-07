# Účty, UCA identity a bezpečné publikování

Stav 7. 12. 2026: implementováno, ale bez credentials **vypnuté**.
`NEXT_PUBLIC_ACCOUNTS_ENABLED` je `false`, dokud majitel nedodá Google
OAuth a Turnstile klíče. Veřejné nahrávání je do té doby zavřené.

## Architektura

```
Prohlížeč
  └─ /api/auth/google/login (state + PKCE)
       └─ Google OAuth
            └─ /api/auth/google/callback
                 ├─ ověří e-mail (email_verified)
                 ├─ UCA POST /identities (provider=google, sub)
                 └─ podepsaná session cookie (identity UUID)

JeToAI server
  └─ UCA API token + X-UCA-Identity: <uuid>
       ├─ records (vlastní, ACL)
       ├─ media (private quarantine)
       └─ profiles (vlastní profil)
```

- Identita je v UCA globální (`identities`), profil je per projekt (`profiles`).
- `sub` od Google je neměnný `provider_user_id`; e-mail není klíč.
- Session je HMAC-SHA256 cookie `jetoai_session` (`httpOnly`, `secure`,
  `SameSite=Lax`, 30 dní). Identita se nikdy nebere z `formData`.
- UCA token má `users:act`; hlavičku `X-UCA-Identity` přijme jen s tímto
  scope. Bez hlavičky zůstává serverový/admin přístup.
- Uživatelský kontext nikdy nemůže nastavit `approved`/`rejected` ani
  spravovat média přímo.

## Co je hotové

- Google login/callback/logout a `GET /api/auth/me`.
- `/prihlaseni` s vysvětlením, když credentials chybí.
- `/moje` — seznam vlastních výtvorů se stavem moderace a limity.
- `/moje/koncept` — serverově uložený koncept (UCA `status=draft`).
- `/moje/[id]/upravit` — úprava, odeslání ke kontrole, smazání.
- `/moje/profil` — přezdívka, bio, veřejnost profilu.
- Serverové akce ověřují session a spoléhají na UCA ACL.
- Veřejný profil tvůrce zůstává `/tvurci/[slug]`.
- První tři publikace eviduje `publication_ledger`; klíč je
  `identity:<UCA uuid>`, ne e-mail.
- UCA `apps` má `user_submissions=true` a
  `media_private_until_approved=true`.
- Nahrané médium je private; veřejný derivát vznikne až při schválení.
  Zamítnutí, editace nebo smazání veřejný derivát skryje.
- Filament admin zobrazuje private média přes krátkodobou signed URL.

## Bezpečnostní hranice

- Cizí record nebo médium vrací `404`, ne `403`.
- Bez `users:act` je hlavička `X-UCA-Identity` odmítnuta `403`.
- Uživatel nemůže měnit cizí data; ověřeno testy UCA.
- Jeden projekt nemůže číst data jiného projektu; ověřeno testy.
- Session bez platného podpisu nebo po expiraci neplatí.
- OAuth `state` + PKCE + `email_verified`; `returnTo` jen interní cesta.
- Login rate limit 10 pokusů / 10 min / IP.
- Turnstile je vyžadován pro otevření nahrávání; bez klíčů je zavřeno.

## Co chybí dodat (credentials)

1. `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`.
2. `NEXT_PUBLIC_ACCOUNTS_ENABLED=true`.
3. `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`.
4. Ověřit redirect URI `https://jetoai.cz/api/auth/google/callback`.
5. Po nasazení otestovat login, `/moje`, draft, submit, edit, delete,
   schválení v UCA a zobrazení v katalogu.

## Známá omezení

- Koncepty jsou textové; nahrávání médií ke konceptu je další krok.
- Chybí `is_blocked` pro okamžitou blokaci identity (řeší se v UCA adminu).
- Publikační kvóta je vynucená v JeToAI serveru, ne v UCA.
- Veřejný profil se bere z dat schválených výtvorů; samostatná UCA profilová
  stránka v JeToAI zatím není.
- HTML upload je technicky aktivní v sandboxu, ale veřejně se otevře až s OAuth + Turnstile.
