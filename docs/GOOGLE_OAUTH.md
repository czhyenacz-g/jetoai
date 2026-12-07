# Google OAuth — přesný postup zprovoznění

Stav k 7. 12. 2026: **účty nejsou implementované ani zapnuté.** Na stroji
není žádný Google OAuth klient a v ostatních projektech žádný použitelný
Google client také není (Neon Auth je ve stavu „provisioning“). Níže je
postup, kterým se účty bezpečně zapnou.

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

## 4. Co implementovat v kódu

Aktuální kód má jen feature flag a texty. Pro funkční účty je potřeba:

1. `GET /api/auth/google/login`
   - vygeneruje `state` a PKCE `code_verifier`,
   - uloží je do krátkodobé `httpOnly` cookie,
   - přesměruje na `https://accounts.google.com/o/oauth2/v2/auth` se scopes
     `openid email profile`, `response_type=code`, `prompt=select_account`.
2. `GET /api/auth/google/callback`
   - ověří `state` a vymění `code` za tokeny,
   - ověří ID token (`iss`, `aud`, `exp`, `nonce`) nebo zavolá userinfo,
   - vyžaduje `email_verified === true`,
   - jako stabilní identitu použije **`sub`**, ne e-mail,
   - vytvoří HMAC session cookie (`httpOnly`, `secure`, `SameSite=Lax`,
     expirace 30 dní).
3. `POST /api/auth/logout` smaže cookie.
4. `lib/auth/session.ts` — HMAC-SHA256, `timingSafeEqual`, expirace.
5. `lib/auth/current-user.ts` — serverové čtení session; nikdy identita
   z `formData`.
6. Uložení uživatelů:
   - nová privátní UCA kolekce `users` (nebo vlastní DB),
   - `userKey = "google:" + sub`,
   - profil: přezdívka, bio, avatar (volitelně), `is_blocked`.
7. Napojení na publikování:
   - `publicationUserKey` nahradit `google:<sub>` místo e-mailového hashe,
   - formulář vyžaduje přihlášení, e-mail se bere ze session,
   - `Moje výtvory` filtruje podle `userKey`, ne podle e-mailu.
8. Ochrana:
   - `state` + PKCE proti CSRF,
   - whitelist `returnTo` (žádný open redirect),
   - rate limit na login,
   - blokace uživatelů,
   - session secret jen server-side.

## 5. Testovací postup

1. Otevři `/prihlaseni` (až vznikne) v anonymním okně.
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
