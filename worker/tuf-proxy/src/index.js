/* Read-only CORS proxy for the TUF API calls the settings demo makes.
   Only the GET paths the Quartz mod uses pass; everything else is 404/405. */
const UPSTREAM = "https://api.tuforums.com";
const ROUTES = [
  /^\/v2\/database\/levels$/,
  /^\/v2\/database\/levels\/\d{1,9}$/,
  /^\/v2\/database\/levels\/byId\/\d{1,9}$/,
  /^\/v2\/database\/levels\/packs$/,
  /^\/v2\/database\/levels\/packs\/[A-Za-z0-9_-]{1,64}$/,
  /^\/v2\/database\/difficulties$/
];
const CACHE_TTL = 60;

export function allowedOrigin(origin) {
  if (!origin) return null;
  if (origin === "https://quartzz.xyz") return origin;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/.test(origin) ? origin : null;
}

export function allowedPath(pathname) {
  return ROUTES.some((re) => re.test(pathname));
}

function cors(origin) {
  const h = new Headers({ Vary: "Origin" });
  if (origin) {
    h.set("Access-Control-Allow-Origin", origin);
    h.set("Access-Control-Allow-Methods", "GET, OPTIONS");
    h.set("Access-Control-Allow-Headers", "Accept");
    h.set("Access-Control-Max-Age", "86400");
  }
  return h;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const origin = allowedOrigin(request.headers.get("Origin"));
    const headers = cors(origin);
    if (!allowedPath(url.pathname)) return new Response("Not found", { status: 404, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (request.method !== "GET") {
      headers.set("Allow", "GET, OPTIONS");
      return new Response("Method not allowed", { status: 405, headers });
    }
    const target = UPSTREAM + url.pathname + url.search;
    const cache = caches.default;
    const key = new Request(target, { method: "GET" });
    let upstream = await cache.match(key);
    if (!upstream) {
      upstream = await fetch(target, {
        method: "GET",
        redirect: "manual",
        headers: { Accept: "application/json", "User-Agent": "Quartz-Demo-Proxy/1.0" },
        cf: { cacheTtl: CACHE_TTL, cacheEverything: true }
      });
      if (upstream.status === 200) {
        const copy = new Response(upstream.clone().body, {
          status: 200,
          headers: { "Content-Type": upstream.headers.get("Content-Type") || "application/json", "Cache-Control": `public, max-age=${CACHE_TTL}` }
        });
        ctx.waitUntil(cache.put(key, copy));
      }
    }
    if (upstream.status >= 300 && upstream.status < 400) return new Response("Upstream redirect", { status: 502, headers });
    headers.set("Content-Type", upstream.headers.get("Content-Type") || "application/json");
    headers.set("Cache-Control", `public, max-age=${CACHE_TTL}`);
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(upstream.body, { status: upstream.status, headers });
  }
};
