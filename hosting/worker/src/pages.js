const MESSAGES = {
  404: ["Tady nic není", "Na téhle adrese není žádná stránka. Zkontrolujte, jestli je odkaz správně."],
  405: ["Tohle nejde", "Aplikace na JeToAI.cz přijímají jen běžné zobrazení stránky."],
  410: ["Aplikace je vypnutá", "Autor nebo správce tuhle aplikaci vypnul."],
  429: ["Moc požadavků najednou", "Zkuste to prosím znovu za minutu."],
  503: ["Dočasná chyba", "Aplikaci se teď nepodařilo načíst. Zkuste to prosím za chvíli."],
};

export function errorPage(status, env, extraHeaders = {}) {
  const [title, text] = MESSAGES[status];
  const body = `<!doctype html>
<html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | JeToAI.cz</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b14;color:#f4f4f8;font:17px/1.6 system-ui,sans-serif}main{max-width:28rem;padding:2rem}h1{font-size:1.7rem;line-height:1.2;margin:0 0 .6rem}p{margin:0 0 1.2rem;color:#c3c3d2}a{color:#b9a2ff}</style>
</head><body><main><h1>${title}</h1><p>${text}</p><a href="https://${env.BASE_DOMAIN}/">Přejít na JeToAI.cz</a></main></body></html>`;
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
      ...extraHeaders,
    },
  });
}
