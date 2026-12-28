// CivicLaunch's one change to the copied reference runtime, applied on every build.
// The chat renders [text](url) links, but not inside *italic* or **bold** text, where models
// often put their "Source:" line. This formats the inside of those too. Links still go through
// the runtime's own safeLink allowlist, and text is still added as text, never as HTML.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EDITS = [
  ["// Changed by agentic-web. See README.md in this folder for what changed.\n",
    "// Changed by agentic-web. See README.md in this folder for what changed.\n// Changed by CivicLaunch: links inside bold and italic text (scripts/patch-runtime.mjs).\n"],
  [`else if (token.startsWith("**")) el.append(node("strong", token.slice(2, -2)));
    else el.append(node("em", token.slice(1, -1)));`,
  `else {
      const bold = token.startsWith("**"), styled = node(bold ? "strong" : "em");
      inline(styled, bold ? token.slice(2, -2) : token.slice(1, -1));
      el.append(styled);
    }`],
];

export function patchRuntime(dir) {
  const file = join(dir, "cruse-render.js");
  let code = readFileSync(file, "utf8");
  for (const [from, to] of EDITS) {
    if (code.split(from).length !== 2) throw new Error(`patch-runtime: ${file} no longer matches; check the new reference runtime`);
    code = code.replace(from, () => to);
  }
  writeFileSync(file, code);
}
