# E-mailové notifikace

Využívá existující Resend účet (ověřené domény `gembl.cz`, `hlasuju.cz`,
`penisometr.cz`) a `RESEND_API_KEY` v Next.js. UCA zůstává zdrojem pravdy.

## Co se posílá

| Událost | Příjemce | Kdy |
|---|---|---|
| Nový výtvor čeká na schválení | admin `NOTIFY_EMAIL_TO` | ihned po úspěšném uložení |
| Nová obchodní poptávka | admin | ihned po uložení |
| Výtvor byl schválen | autor | cron do 10 min |
| Výtvor potřebuje úpravu | autor | cron do 10 min |

- Odesílatel: `JeToAI.cz <jetoai@gembl.cz>`.
- Admin kontakt: `hynek@darbujan.com` (konfigurovatelné).
- E-mail autora je v UCA privátní; používá se jen jako příjemce.
- Žádný obsah formuláře se neposílá do analytiky.

## Cron

`vercel.json`:

```json
{ "crons": [{ "path": "/api/cron/notifications", "schedule": "*/10 * * * *" }] }
```

Endpoint vyžaduje `Authorization: Bearer $CRON_SECRET`. Vercel cron hlavičku
posílá automaticky, pokud je `CRON_SECRET` nastavený.

Pro každý approved/rejected record bez `data.notifyStatus` pošle e-mail a
nastaví `notifyStatus`, aby se zpráva neopakovala. Při změně stavu
(approve → reject → approve) se pošle znovu.

## Ověření

- Testovací e-mail na `hynek@darbujan.com` byl Resendem přijat.
- `GET /api/cron/notifications` bez hlavičky vrací 401.
- Cron běží každých 10 minut; při výpadku Resendu se stav neoznačí a zkusí
  se příště.
