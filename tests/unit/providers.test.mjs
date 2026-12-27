// Every AI provider the settings panel offers must be allowed by the planner's security policy.
// Otherwise a visitor can pick a provider whose requests the browser then blocks.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { API_KEY_PROVIDERS } from "../../apps/planner/runtime/ui.js";

test("the planner's security policy allows every AI provider it offers", () => {
  const policies = readFileSync(new URL("../../apps/planner/_headers", import.meta.url), "utf8").split("\n").filter(l => /connect-src 'self'/.test(l));
  assert.equal(policies.length, 2, "one policy for / and one for /index.html");
  assert.ok(API_KEY_PROVIDERS.length >= 6);
  for (const policy of policies) {
    const allowed = policy.match(/connect-src ([^;]+)/)[1].split(" ");
    for (const p of API_KEY_PROVIDERS) assert.ok(allowed.includes(new URL(p.router).origin), `${p.name} is offered but blocked`);
  }
});
