import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMarket } from "../scripts/build-market.mjs";
const release = (version, extra = {}) => ({ tag_name: `v${version}`, published_at: "2026-10-18T00:00:00Z", assets: [{ name: `dsh-purge-community-${version}.tgz` }], ...extra });
const git = (args) => args[0] === "show" ? JSON.stringify({ name: "dsh-purge-community", version: args[1].split(":")[0].slice(1), dsh: { bundle: { patch: "./cordis.patch.yml" } } }) : "a".repeat(40);
test("market includes only published stable qualified bundles, pinned to complete commits", () => {
  const index = buildMarket([release("1.2.0"), release("1.1.9"), release("1.2.1", { draft: true }), release("1.2.2", { prerelease: true }), release("1.2.3", { assets: [] })], git);
  assert.equal(index.format, 1); assert.equal(index.plugins[0].versions.length, 1);
  assert.equal(index.plugins[0].versions[0].version, "1.2.0");
  assert.equal(index.plugins[0].versions[0].source.commit, "a".repeat(40));
  assert.equal(index.plugins[0].versions[0].publishTimestamp, 1792281600);
});
test("market fails rather than publishing an empty index, mismatched package or invalid commit", () => {
  assert.throws(() => buildMarket([], git), /No published/);
  assert.throws(() => buildMarket([release("1.6.5")], () => "{}"), /Invalid bundle/);
  assert.throws(() => buildMarket([release("1.6.5")], (args) => args[0] === "show" ? git(args) : "master"), /identity/);
});
test('each release uses its own declared compatibility; historical absence keeps narrow fallback',()=>{
 const read=args=>args[0]==='show'?JSON.stringify({name:'dsh-purge-community',version:args[1].split(':')[0].slice(1),dsh:{bundle:{},...(args[1].startsWith('v1.6.74:')?{compatibility:{dsh:'>=0.2.1-rc.1 <0.3.0'}}:{})}}):'b'.repeat(40);
 const versions=buildMarket([release('1.6.74'),release('1.6.5')],read).plugins[0].versions;
 assert.equal(versions.find(v=>v.version==='1.6.74').engines.dsh,'>=0.2.1-rc.1 <0.3.0');
 assert.equal(versions.find(v=>v.version==='1.6.5').engines.dsh,'>=0.2.1-rc.1 <0.2.2-0');
});

test("qwen market falls back to the local snapshot when the live source is unavailable", async () => {
  const { loadQwenMarket } = await import("../scripts/build-market.mjs");
  const { mkdtempSync, writeFileSync, rmSync } = await import("node:fs");
  const os = await import("node:os");
  const path = await import("node:path");
  const dir = mkdtempSync(path.join(os.tmpdir(), "purge-qwen-"));
  try {
    const snapshot = path.join(dir, "snapshot.json");
    writeFileSync(snapshot, JSON.stringify({ format: 1, plugins: [{ name: "dsh-qwen-studio" }] }));
    const logs = [];
    const log = (m) => logs.push(m);
    const offline = await loadQwenMarket({ request: async () => { throw Object.assign(new Error("offline"), { name: "TimeoutError" }); }, snapshot, log });
    assert.equal(offline.plugins[0].name, "dsh-qwen-studio");
    const httpError = await loadQwenMarket({ request: async () => ({ ok: false, status: 503 }), snapshot, log });
    assert.equal(httpError.plugins.length, 1);
    const live = await loadQwenMarket({ request: async () => ({ ok: true, json: async () => ({ format: 1, plugins: [] }) }), snapshot, log });
    assert.equal(live.plugins.length, 0);
    assert.equal(logs.length, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test("the install manifest pins the package archive to its own release tag", async () => {
  const {readFile} = await import("node:fs/promises");
  const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.dsh.install.tarball,
    `https://github.com/macherll/dsh-purge/releases/download/v${pkg.version}/${pkg.name}-${pkg.version}.tgz`);
});
