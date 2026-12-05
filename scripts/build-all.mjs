// Generate (authorities) and build/check every site with the official skill script.
// Usage: node scripts/build-all.mjs [--check]
import { execFileSync } from "node:child_process";
import { SITES, SKILL_DIR } from "./sites.mjs";
const ROOT = new URL("../", import.meta.url).pathname;
const check = process.argv.includes("--check");
if (!check) { execFileSync("node", [ROOT + "scripts/make-authority.mjs"], { stdio: "inherit" }); execFileSync("node", [ROOT + "scripts/make-planner.mjs"], { stdio: "inherit" }); }
let failed = 0;
for (const [key, s] of Object.entries(SITES)) {
  const dir = ROOT + s.dir;
  try {
    const out = execFileSync("node", [SKILL_DIR + "scripts/build_network.mjs", `${dir}/${s.network}.hocon`, "--manifest", `${dir}/agent-manifest.json`, ...(check ? ["--check"] : [])], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    const warn = out.split("\n").filter(l => /^(WARNING|ERROR)/.test(l));
    console.log(`${key}: OK${warn.length ? "\n  " + warn.join("\n  ") : ""}`);
  } catch (e) {
    if (e.code === "ENOENT" || /Cannot find|ENOENT/.test(String(e.stderr))) { console.log(`${key}: not built yet`); continue; }
    failed++; console.log(`${key}: FAILED\n${(e.stdout || "") + (e.stderr || "")}`.split("\n").filter(l => /ERROR|WARNING|FAILED|Error/.test(l)).join("\n"));
  }
}
process.exit(failed ? 1 : 0);
