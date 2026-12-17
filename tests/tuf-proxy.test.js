const test = require("node:test");
const assert = require("node:assert/strict");

const load = () => import("../worker/tuf-proxy/src/index.js");

test("tuf proxy allows only the mod's TUF paths", async () => {
  const { allowedPath } = await load();
  for (const p of ["/v2/database/levels", "/v2/database/levels/123", "/v2/database/levels/byId/123", "/v2/database/levels/packs", "/v2/database/levels/packs/6MYNchz1", "/v2/database/difficulties"]) assert.ok(allowedPath(p), p);
  for (const p of ["/", "/v2/users", "/v2/database/levels/abc", "/v2/database/levels/packs/a/b", "/v2/database/passes", "/v2/auth/login"]) assert.ok(!allowedPath(p), p);
});

test("tuf proxy echoes only allowed origins", async () => {
  const { allowedOrigin } = await load();
  for (const o of ["https://quartzz.xyz", "http://localhost:3000", "http://127.0.0.1:8080", "http://localhost"]) assert.equal(allowedOrigin(o), o);
  for (const o of [null, "https://evil.example", "http://quartzz.xyz", "https://quartzz.xyz.evil.example", "http://localhost.evil.example"]) assert.equal(allowedOrigin(o), null);
});

test("tuf proxy rejects other paths and methods", async () => {
  const { default: worker } = await load();
  assert.equal((await worker.fetch(new Request("https://x.dev/v2/users"))).status, 404);
  assert.equal((await worker.fetch(new Request("https://x.dev/v2/database/levels", { method: "POST" }))).status, 405);
  const pre = await worker.fetch(new Request("https://x.dev/v2/database/levels", { method: "OPTIONS", headers: { Origin: "http://localhost:3000" } }));
  assert.equal(pre.status, 204);
  assert.equal(pre.headers.get("Access-Control-Allow-Origin"), "http://localhost:3000");
  assert.equal(pre.headers.get("Access-Control-Allow-Credentials"), null);
});
