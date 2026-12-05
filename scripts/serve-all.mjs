// Serve all five sites on five distinct local origins with the official skill server (CORS headers included).
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { SITES, SKILL_DIR } from "./sites.mjs";
const ROOT = new URL("../", import.meta.url).pathname;
mkdirSync(ROOT + "reports/logs", { recursive: true });
for (const [key, s] of Object.entries(SITES)) {
  const u = new URL(s.local);
  const host = u.hostname === "[::1]" || u.hostname.endsWith(".localhost") ? "::1" : "127.0.0.1";
  const args = [SKILL_DIR + "scripts/serve_site.mjs", ROOT + s.dir, "--port", u.port, "--host", host, "--log", `${ROOT}reports/logs/${key}.jsonl`];
  if (host === "127.0.0.1") args.push("--open-as", u.hostname);
  const p = spawn("node", args, { stdio: ["ignore", "pipe", "pipe"] });
  p.stdout.on("data", d => process.stdout.write(`[${key}] ${d}`));
  p.stderr.on("data", d => process.stderr.write(`[${key}] ${d}`));
}
