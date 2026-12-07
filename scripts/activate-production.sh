#!/usr/bin/env bash
# Jednorázová aktivace produkce po dodání credentials.
# Spusť z kořene repa s proměnnými v prostředí. Skript nikdy nevypisuje hodnoty.
#
#   GOOGLE_CLIENT_ID=... GOOGLE_CLIENT_SECRET=... \
#   TURNSTILE_SITE_KEY=... TURNSTILE_SECRET_KEY=... \
#   ./scripts/activate-production.sh
#
# SESSION_SECRET se vygeneruje, pokud není předán.
set -euo pipefail

cd "$(dirname "$0")/.."

: "${GOOGLE_CLIENT_ID:?Chybí GOOGLE_CLIENT_ID}"
: "${GOOGLE_CLIENT_SECRET:?Chybí GOOGLE_CLIENT_SECRET}"
: "${TURNSTILE_SITE_KEY:?Chybí TURNSTILE_SITE_KEY}"
: "${TURNSTILE_SECRET_KEY:?Chybí TURNSTILE_SECRET_KEY}"
SESSION_SECRET="${SESSION_SECRET:-$(openssl rand -base64 48)}"

for env in production preview development; do
  vercel env add GOOGLE_CLIENT_ID "$env" "" --value "$GOOGLE_CLIENT_ID" --force -y >/dev/null
  vercel env add GOOGLE_CLIENT_SECRET "$env" "" --value "$GOOGLE_CLIENT_SECRET" --force -y >/dev/null
  vercel env add SESSION_SECRET "$env" "" --value "$SESSION_SECRET" --force -y >/dev/null
  vercel env add NEXT_PUBLIC_ACCOUNTS_ENABLED "$env" "" --value "true" --force -y >/dev/null
  vercel env add NEXT_PUBLIC_TURNSTILE_SITE_KEY "$env" "" --value "$TURNSTILE_SITE_KEY" --force -y >/dev/null
  vercel env add TURNSTILE_SECRET_KEY "$env" "" --value "$TURNSTILE_SECRET_KEY" --force -y >/dev/null
  vercel env add NEXT_PUBLIC_HTML_HOSTING_ENABLED "$env" "" --value "true" --force -y >/dev/null
done

echo "Env nastaveny. Spouštím produkční deployment…"
vercel --prod --yes

echo "Hotovo. Ověř /prihlaseni, /pridat, /moje a jeden testovací HTML upload."
