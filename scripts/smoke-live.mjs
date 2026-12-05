// Live smoke test of the deployed sites. Usage: npm run smoke
import { execFileSync } from "node:child_process";
import { SITES, SKILL_DIR } from "./sites.mjs";
const prod = k => SITES[k].prod;
const planner = prod("planner");
let fails = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`); if (!cond) fails++; };
for (const [key, s] of Object.entries(SITES)) {
  const o = prod(key);
  const m = await fetch(`${o}/agent-manifest.json`, { headers: { Origin: planner } });
  ok(m.ok && m.headers.get("access-control-allow-origin") === "*", `${key}: manifest 200 + CORS`);
  const man = await m.json();
  ok(JSON.stringify(man).includes("https://") && !JSON.stringify(man).includes("http://localhost"), `${key}: manifest uses live addresses`);
  const n = await fetch(`${o}/${s.network}.network.json`);
  ok(n.ok, `${key}: network file 200`);
  const b = await fetch(`${o}/bridge/action-bridge.html`, { redirect: "manual" });
  ok(b.status === 200, `${key}: bridge served without redirect (${b.status})`);
  let out = "";
  try { out = execFileSync("node", [SKILL_DIR + "scripts/check_partner.mjs", `${o}/${s.network}`, ...(key === "planner" ? [] : ["--origin", planner])], { encoding: "utf8" }); } catch (e) { out = String(e.stdout); }
  ok(/^OK:/m.test(out) && !/^WARNING/m.test(out), `${key}: official check_partner OK, no warnings`);
}
const cfg = await (await fetch(`${planner}/lib/config.mjs`)).text();
ok(!cfg.includes("http://"), "planner: no local addresses in live config");
console.log(fails ? `\n${fails} failed` : "\nAll live checks passed");
process.exit(fails ? 1 : 0);
