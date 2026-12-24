# Hosting: co musí udělat majitel

> **Hotovo 24. 12. 2026.** Zbývá jen zkušební e-mail na `@jetoai.cz`. Postup
> níže zůstává jako záznam. DNSSEC a nameservery se přepnuly přes WAPI:
> `vedos-dns dnssec jetoai.cz off` a `vedos-dns nameservers jetoai.cz …`
> (NSSET `JETOAI-CLOUDFLARE`).
>
> **Návrat k Wedosu:** `vedos-dns nameservers jetoai.cz ns.wedos.com ns.wedos.cz
> ns.wedos.eu ns.wedos.net --nsset WEDOS --apply --force-critical`. Aplikace na
> `*.jetoai.cz` tím přestanou fungovat.

Všechno ostatní je připravené. Pořadí je důležité: **DNSSEC se musí vypnout
dřív, než se změní nameservery.** Jinak přestane fungovat celý web i e-mail.

## 1. Přidat doménu do Cloudflare

1. Otevřete <https://dash.cloudflare.com> a zvolte přidání domény
   (**Add a domain**).
2. Zadejte `jetoai.cz` a vyberte tarif **Free**.
3. Nabídnuté DNS záznamy potvrďte tak, jak jsou. Skript je pak sám
   zkontroluje a opraví. Nameservery zatím **neměňte**.

## 2. Aktivovat R2

V levém menu **Storage & databases → R2** dokončete aktivaci. Cloudflare při ní
chce platební údaje, i když se do bezplatného limitu vejdete (10 GB). Nad
limitem by účtoval, proto náš systém další nahrávání zastaví už na 9 GB.

## 3. Vytvořit API token

<https://dash.cloudflare.com/profile/api-tokens> → **Create Token** →
**Create Custom Token**. Globální API klíč nepoužívejte.

| Skupina | Oprávnění | Úroveň |
|---|---|---|
| Account | Workers Scripts | Edit |
| Account | Workers R2 Storage | Edit |
| Zone | Zone | Read |
| Zone | DNS | Edit |
| Zone | Workers Routes | Edit |

- **Account Resources:** jen váš účet.
- **Zone Resources:** Include → Specific zone → `jetoai.cz`.

Token uložte na tomto počítači (nikam ho nevkládejte do chatu):

```bash
install -m 600 /dev/null ~/.config/jetoai/cloudflare.env
nano ~/.config/jetoai/cloudflare.env     # CLOUDFLARE_API_TOKEN=…
```

## 4. Vypnout DNSSEC a změnit nameservery

Tohle je jediná změna DNS, která potřebuje váš souhlas. Mění správce DNS pro
celou doménu; web, sandbox i e-mail mají zůstat, kde jsou.

1. Ve správě domény u Wedosu vypněte **DNSSEC**.
2. Počkejte několik hodin a spusťte:

   ```bash
   cd /srv/projects/jetoai && node hosting/deploy.mjs
   ```

   Skript připraví DNS záznamy v Cloudflare. Pokud DNSSEC ještě doznívá, řekne
   vám, ať počkáte. Až bude vše v pořádku, vypíše dva nové nameservery.
3. Ty zadejte u Wedosu místo stávajících.

## 5. Dokončit

Až Cloudflare pošle e-mail, že je doména aktivní, spusťte tentýž příkaz znovu:

```bash
cd /srv/projects/jetoai && node hosting/deploy.mjs
```

Nasadí Worker, zapne publikování, zveřejní dvě testovací aplikace a ověří je.
Nakonec si pošlete zkušební e-mail na adresu `@jetoai.cz`: přesměrování pošty
zůstává u Wedosu a skript umí zkontrolovat jen MX záznam.

**Když se něco pokazí:** vraťte u Wedosu původní nameservery (`ns.wedos.com`,
`ns.wedos.cz`, `ns.wedos.net`, `ns.wedos.eu`). Záznamy tam zůstávají.
