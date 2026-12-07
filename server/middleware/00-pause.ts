/**
 * Site pause. While SITE_PAUSED is true, every public page answers with a
 * "taking a short break" screen (HTTP 503 + Retry-After, which tells search
 * engines the pause is temporary so rankings are kept).
 *
 * Still reachable: /api/* (Stripe webhooks, auth) and the owners' /desk and
 * /login, so bookings already made can be managed. Files in public/ (images,
 * favicon, sitemap) are served by the CDN and never reach this function.
 *
 * To reopen the site: set SITE_PAUSED to false (or delete this file) and deploy.
 */
const SITE_PAUSED = true;

const OPEN_PREFIXES = ["/api/", "/_serverFn", "/desk", "/login"];

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lighthill Studio is taking a short break</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Outfit:wght@300;400&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0}
  html,body{height:100%}
  body{background:#0c0b0a;color:#f4f1ea;font-family:"Outfit",ui-sans-serif,system-ui,sans-serif;
    display:flex;align-items:center;justify-content:center;padding:24px;text-align:center}
  main{max-width:36rem}
  img{width:120px;height:auto;opacity:.9}
  h1{margin-top:40px;font-family:"Cormorant Garamond","Times New Roman",serif;font-weight:400;
    font-size:clamp(2.2rem,1.4rem + 3.6vw,3.75rem);line-height:1.08;letter-spacing:-.01em}
  .rule{width:48px;height:1px;background:#f4f1ea;opacity:.35;margin:32px auto 0}
</style>
</head>
<body>
<main>
  <img src="/brand/logo-white.png" alt="Lighthill Studio">
  <h1>LightHill Studio is taking a short break.</h1>
  <div class="rule" aria-hidden="true"></div>
</main>
</body>
</html>`;

interface PauseEvent {
  url: URL;
}

export default function pauseMiddleware(
  event: PauseEvent,
  next: () => unknown | Promise<unknown>,
): unknown {
  if (!SITE_PAUSED) return next();
  const path = event.url.pathname;
  if (OPEN_PREFIXES.some((p) => path.startsWith(p))) return next();
  return new Response(html, {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "retry-after": "86400",
      // Lets scripts/smoke-preview.mjs tell this deliberate 503 from a crash.
      "x-site-paused": "1",
    },
  });
}
