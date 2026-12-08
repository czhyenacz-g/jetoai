# Google OAuth — přesný postup zprovoznění

Stav k 8. 12. 2026: **OAuth je nakonfigurovaný v produkci.** Client ID,
Client Secret a SESSION_SECRET jsou ve Vercelu; redirect URI je
`https://jetoai.cz/api/auth/google/callback`. Klientský JSON je uložený
mimo repo v `~/.config/jetoai/google-oauth-client.json` (600).

## 1. Proč nesdílet existujícího klienta

- V žádném vlastním projektu na stroji není `GOOGLE_CLIENT_ID`.
- Neon Auth v HowToFish/GEMBL/Hlasuju/Penisometr je „provisioning“, ne hotový
  Google provider.
- Sdílení OAuth klienta mezi doménami znamená stejný consent screen, stejné
  redirect URI a stejný client secret. Zvyšuje dopad případného úniku a mate
  uživatele názvem aplikace.
- Doporučení: **jeden Google Cloud projekt pro JeToAI.cz a samostatný OAuth
  klient**. V jednom Google Cloud projektu může být víc klientů (jetoai,
  jiný projekt), ale secrets se nesdílejí.

## 2. Google Cloud Console

1. Vytvoř nebo použij existující Google Cloud projekt.
2. **APIs & Services → OAuth consent screen**:
   - User type: External.
   - App name: `JeToAI.cz`.
   - User support email: `info@jetoai.cz`.
   - Developer contact: `hynek@darbujan.com`.
   - Scopes: `openid`, `email`, `profile` (nic víc).
   - Domény: `jetoai.cz`.
3. **Credentials → Create credentials → OAuth client ID → Web application**.
4. Authorized JavaScript origins:
   - `https://jetoai.cz`
5. Authorized redirect URIs:
   - `https://jetoai.cz/api/auth/google/callback`
   - volitelně preview: `https://<konkrétní-preview>.vercel.app/api/auth/google/callback`
   - lokálně: `http://localhost:3000/api/auth/google/callback` (jen pro vývoj)
6. Ulož `Client ID` a `Client secret`. Secret se zobrazí jen jednou.

## Branding URL pro Google Console

- Application home page: `https://jetoai.cz`
- Privacy policy: `https://jetoai.cz/zasady-ochrany-osobnich-udaju`
- Terms of service: `https://jetoai.cz/podminky-pouziti`
- Authorized domain: `jetoai.cz`
- Redirect URI: `https://jetoai.cz/api/auth/google/callback`

Obě právní stránky jsou veřejné bez přihlášení a odkazované z patičky.

## 3. Proměnné prostředí

Do `.env.local` a Vercelu (production/preview/development):

```bash
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
SESSION_SECRET=<náhodných 32+ bajtů>
NEXT_PUBLIC_ACCOUNTS_ENABLED=true
```

`SESSION_SECRET` vygeneruj například:

```bash
openssl rand -base64 48
```

`NEXT_PUBLIC_ACCOUNTS_ENABLED` zapínej až po implementaci a otestování.

## 4. Co je v kódu hotové

- `/api/auth/google/login` se state + PKCE,
- `/api/auth/google/callback` s výměnou kódu, userinfo, `email_verified` a
  serverovým upsertem identity v UCA,
- HMAC session cookie (`jetoai_session`, httpOnly, secure, SameSite=Lax),
- `/api/auth/me`, `/api/auth/logout`, `/prihlaseni`,
- `/moje`, `/moje/koncept`, `/moje/[id]/upravit`, `/moje/profil`,
- serverové akce pro uložení, odeslání a smazání vlastního výtvoru,
- UCA identity/profil a record ACL.

Co zbývá pouze dodat: credentials a zapnout flag. Implementace používá
UCA `identities` a `profiles`, ne vlastní tabulku uživatelů.

Důležité vazby:

- `sub` z Google userinfo je `provider_user_id`; nikdy se nemění.
- UCA upsert vrací UUID identity; to je `sub` v podepsané session.
- Server posílá `X-UCA-Identity` jen s tokenem, který má `users:act`.
- `publicationUserKeyFromIdentity(uuid)` nahrazuje e-mailový hash.
- Formulář bere e-mail a jméno ze serverové session, ne z klienta.
- `Moje výtvory` používají UCA record ACL, ne filtr nad e-mailem.

Zbývající volitelné rozšíření: pole `is_blocked` pro okamžitou blokaci
identity. Rate limit na login endpoint je hotový (10 pokusů / 10 min / IP).

## 5. Testovací postup

1. Otevři `/prihlaseni` v anonymním okně.
2. Přihlas se testovacím Google účtem.
3. Ověř cookie `HttpOnly`, `Secure`, `SameSite=Lax`.
4. Ověř, že uživatel nemůže editovat cizí výtvor (změň ID v requestu).
5. Ověř odhlášení a expiraci session.
6. Ověř, že po smazání účtu zmizí veřejný profil a výtvory se stanou
   neschválenými / skrytými podle pravidel.

## 6. Co nedělat

- Neukládat hesla.
- Nepředávat Google access token do prohlížeče.
- Nepoužívat e-mail jako primární klíč (může se změnit).
- Nezveřejňovat e-mail tvůrce.
- Nezapínat `NEXT_PUBLIC_ACCOUNTS_ENABLED=true` před testy.
- Nesdílet client secret s jiným projektem.

## 7. Odhad práce

- Session + login/callback/logout: 0,5–1 den.
- UCA users + profily + Moje výtvory: 0,5–1 den.
- Napojení limitů a testy: 0,5 dne.
- Celkem 1,5–2,5 dne včetně testů. Bez credentials to nejde ověřit.
