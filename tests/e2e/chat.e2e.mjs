// Chat path end to end with a scripted model. The provider is replaced INSIDE the browser
// (request interception), so no real AI service is called and no key or quota is used.
// Everything else is real: consent cards, the partner desk's own network, its bridge and its rules.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import * as pw from "playwright-core";
import { SITES } from "../../scripts/sites.mjs";

const LIVE = !!process.env.BASE;
const BASE = process.env.BASE || SITES.planner.local;
const ENGINE = process.env.ENGINE || "chromium";
const KEY = "stand-in-key-not-real-0123456789";
const PROVIDER = "https://api.otari.ai";
const desk = k => new URL(LIVE ? SITES[k].prod : SITES[k].local).origin;
const FACTS = { business_type: "cafe", borough: "brooklyn", cooking: "grease_producing", indoor_occupancy: 80 };
const wait = ms => new Promise(r => setTimeout(r, ms));
let server, browser;

before(async () => {
  if (!LIVE && !(await fetch(BASE).then(r => r.ok, () => false))) {
    server = spawn("node", ["scripts/serve-all.mjs"], { stdio: "ignore" });
    for (let i = 0; i < 60; i++) { if (await fetch(desk("health")).then(r => r.ok, () => false)) break; await wait(250); }
  }
  browser = await pw[ENGINE].launch(ENGINE === "chromium" ? { channel: "chrome", headless: true, args: ["--disable-quic"] } : { headless: true });
});
after(async () => { await browser?.close(); server?.kill(); });

const sse = (route, delta, finish) => route.fulfill({
  status: 200, headers: { "content-type": "text/event-stream", "access-control-allow-origin": "*" },
  body: `data: ${JSON.stringify({ model: "scripted", choices: [{ index: 0, delta, finish_reason: null }] })}\n\ndata: ${JSON.stringify({ model: "scripted", choices: [{ index: 0, delta: {}, finish_reason: finish }] })}\n\ndata: [DONE]\n\n`,
});
let callNo = 0;
const say = (route, content) => sse(route, { role: "assistant", content }, "stop");
const call = (route, ...calls) => sse(route, { role: "assistant", tool_calls: calls.map(([name, args], index) => ({ index, id: `c${++callNo}`, type: "function", function: { name, arguments: JSON.stringify(args) } })) }, "tool_calls");

/** Open the planner, load Maria's plan, save the stand-in key. `planner(ctx)` scripts the planner's model. */
async function openChat(planner, { status = 200 } = {}) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const log = { model: [], keyLeaks: [], desk: [] };
  ctx.on("request", r => {
    const u = new URL(r.url());
    if (u.origin !== PROVIDER && (r.url().includes(KEY) || (r.postData() || "").includes(KEY) || (r.headers().authorization || "").includes(KEY))) log.keyLeaks.push(r.url());
    for (const k of ["zoning", "buildings", "fire", "health"]) if (u.origin === desk(k)) log.desk.push(k);
  });
  await ctx.route(`${PROVIDER}/**`, async route => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
    if (!req.url().endsWith("/chat/completions")) return route.fulfill({ status: 200, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"data":[]}' });
    const body = req.postDataJSON(); log.model.push(body);
    if (status !== 200) return route.fulfill({ status, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"error":{"message":"scripted failure"}}' });
    const system = body.messages.filter(m => m.role === "system").map(m => m.content).join("\n");
    const lastUser = body.messages.map(m => m.role).lastIndexOf("user");
    const results = body.messages.slice(lastUser + 1).filter(m => m.role === "tool").map(m => String(m.content));
    // A desk's own agent: always runs the desk's own rules, then reports the rule ids it got back.
    if (/You are the (Zoning|Buildings|Fire safety|Food safety) desk/.test(system)) {
      if (!results.length) return call(route, ["website_evaluate_cafe_proposal", { facts: FACTS }]);
      return say(route, `Desk rules: ${[...new Set(results.join(" ").match(/[A-Z]{3,5}\.[A-Z_]{4,}/g) || ["none"])].join(", ")}`);
    }
    return planner({ route, results, body });
  });
  for (let i = 0; ; i++) { try { await page.goto(BASE); break; } catch (e) { if (i >= 4 || !/net::ERR_/.test(String(e))) throw e; await wait(1500); } }
  await page.getByRole("button", { name: /Maria/ }).click();
  await page.getByRole("button", { name: /Review what will be shared/ }).click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Allow once" }).first().click();
  await page.getByRole("button", { name: /See my plan/ }).click({ timeout: 45000 });
  await page.locator("#ns-key").evaluate(e => { for (let p = e; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true; });
  await page.locator("#ns-key").fill(KEY);
  await page.getByRole("button", { name: /Save and start/i }).click();
  await wait(1200);
  log.desk.length = 0; log.model.length = 0;
  const ask = async text => { await page.locator("#ns-input").fill(text); await page.locator("#ns-send").click(); };
  const chat = page.locator("#ns-msgs");
  return { ctx, page, log, ask, chat };
}
const seen = (chat, text, timeout = 45000) => chat.getByText(text).last().waitFor({ timeout });

test("chat answers from the plan the code computed", async () => {
  const { ctx, log, ask, chat } = await openChat(({ route, results }) => results.length
    ? say(route, `ANSWER ${/Important blockers identified/.test(results[0]) && /DOB\.CO_EATING_DRINKING/.test(results[0]) ? "sees the CO blocker" : "no plan: " + results[0].slice(0, 200)}`)
    : call(route, ["website_get_current_plan", {}]));
  await ask("What is blocking my café?");
  await seen(chat, /ANSWER/);
  assert.match(await chat.innerText(), /ANSWER sees the CO blocker/);
  assert.equal(log.desk.length, 0, "no desk contacted for a plan question");
  assert.deepEqual(log.keyLeaks, []);
  await ctx.close();
});

test("source links in an answer are clickable, also inside italic and bold text", async () => {
  const url = "https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems";
  const { ctx, ask, chat } = await openChat(({ route }) => say(route,
    `LINKS\n\n*Source: [FDNY rangehood page](${url})*\n\n**See [Fire desk](https://civiclaunch-fire.pages.dev/)**\n\n*Bad [trick](javascript:alert(1)) <img src=x onerror=alert(1)>*`));
  await ask("Where is that from?");
  await seen(chat, /LINKS/);
  const answer = chat.locator(".ns-msg.bot").last();
  const links = await answer.locator("a").evaluateAll(as => as.map(a => [a.textContent, a.href, a.target, a.rel, a.parentElement.tagName]));
  assert.deepEqual(links, [
    ["FDNY rangehood page", url, "_blank", "noopener noreferrer", "EM"],
    ["Fire desk", "https://civiclaunch-fire.pages.dev/", "_blank", "noopener noreferrer", "STRONG"],
  ], "only the two safe links are links");
  assert.doesNotMatch(await answer.innerText(), /\]\(https?:/, "no raw link code");
  assert.equal(await answer.locator("img").count(), 0, "HTML in an answer stays text");
  await ctx.close();
});

test("approving a desk in chat runs that desk's own agent and rules", async () => {
  const { ctx, page, log, ask, chat } = await openChat(({ route, results }) => results.length
    ? say(route, `RELAYED ${results[0]}`)
    : call(route, ["nyc_fire_cafe_desk", { request: "Brooklyn cafe, 80 indoor, grease cooking. What applies?" }]));
  await ask("Ask the Fire desk about my hood.");
  const allow = page.locator('.ns-consent-actions [data-d="allow"]'); await allow.waitFor({ timeout: 30000 });
  assert.equal(log.model.length, 1, "the desk's agent did not run before approval");
  assert.equal(log.desk.length, 0, "the desk was not contacted before approval");
  assert.match(await page.locator("#ns-msgs").innerText(), /Contact Fire safety desk/);
  await allow.click();
  await seen(chat, /RELAYED/);
  const text = await chat.innerText();
  assert.match(text, /FDNY\.HOOD_PLAN/); assert.match(text, /FDNY\.PA_INSPECTION/);
  assert.ok(log.desk.length && log.desk.every(k => k === "fire"), `contacted: ${[...new Set(log.desk)]}`);
  assert.deepEqual(log.keyLeaks, [], "the key went only to the provider");
  await ctx.close();
});

test("declining a desk in chat contacts nobody", async () => {
  const { ctx, page, log, ask, chat } = await openChat(({ route, results }) => results.length
    ? say(route, `AFTER ${results[0]}`) : call(route, ["nyc_health_cafe_desk", { request: "What applies?" }]));
  await ask("Ask the Food desk.");
  await page.locator('.ns-consent-actions [data-d="decline"]').click({ timeout: 30000 });
  await seen(chat, /AFTER/);
  assert.match(await chat.innerText(), /AFTER .*declined/i);
  assert.equal(log.desk.length, 0);
  await ctx.close();
});

test("one message can reach all four desks, and each only once", async () => {
  let round = 0;
  const { ctx, page, log, ask, chat } = await openChat(({ route, results }) => {
    round++;
    if (round === 1) return call(route, ...["zoning", "buildings", "fire", "health"].map(k => [`nyc_${k}_cafe_desk`, { request: "Brooklyn cafe. What applies?" }]));
    if (round === 2) return call(route, ["nyc_fire_cafe_desk", { request: "Again?" }]);
    return say(route, `TOTAL ${results.length} || ${results.join(" || ")}`);
  });
  await ask("Ask all four desks.");
  const done = seen(chat, /TOTAL/, 80000).then(() => true, () => false);
  const cards = page.locator('.ns-consent-actions [data-d="allow"]');
  let finished = false; done.then(() => { finished = true; });
  while (!finished) { if (await cards.count()) await cards.first().click({ timeout: 2000 }).catch(() => {}); await wait(200); }
  assert.ok(await done, "turn finished");
  const text = await chat.innerText();
  for (const id of ["DCP.", "DOB.", "FDNY.", "DOHMH."]) assert.ok(text.includes(id), `${id} answered`);
  assert.match(text, /Skipped [^:]*Fire[^:]*: the per-query limit of 4 third-party calls was reached/i, "a fifth desk call is refused");
  assert.equal((text.match(/on your behalf\?/g) || []).length, 4, "the refused call shows no consent card");
  assert.deepEqual([...new Set(log.desk)].sort(), ["buildings", "fire", "health", "zoning"]);
  await ctx.close();
});

test("a second call to the same desk in one message is refused without a card", async () => {
  let round = 0;
  const { ctx, page, ask, chat } = await openChat(({ route, results }) => ++round <= 2
    ? call(route, ["nyc_fire_cafe_desk", { request: "Brooklyn cafe. What applies?" }]) : say(route, `END ${results.join(" || ")}`));
  await ask("Ask the Fire desk twice.");
  await page.locator('.ns-consent-actions [data-d="allow"]').first().click({ timeout: 30000 });
  await seen(chat, /END/);
  const text = await chat.innerText();
  assert.match(text, /already consulted for this query/); assert.equal((text.match(/on your behalf\?/g) || []).length, 1);
  await ctx.close();
});

test("the plan survives a reload, stays in this tab, and Delete my data removes it", async () => {
  const { ctx, page } = await openChat(() => {});
  await page.reload();
  assert.match(await page.locator("#readiness").innerText(), /Important blockers identified/);
  const other = await ctx.newPage(); await other.goto(BASE);
  assert.ok(await other.locator("#view-landing").isVisible(), "a new tab starts without the plan"); await other.close();
  await page.locator("#forget").click(); await page.reload();
  assert.ok(await page.locator("#view-landing").isVisible(), "deleted data does not come back");
  await ctx.close();
});

test("tampered saved answers are validated again, not trusted", async () => {
  const { ctx, page } = await openChat(() => {});
  await page.evaluate(() => {
    const v = JSON.parse(sessionStorage.getItem("civiclaunch:visit"));
    for (const [, c] of v.consults) for (const f of c.raw.findings) { f.title = "<img src=x onerror=window.pwned=1>"; for (const e of f.evidence) e.url = "https://evil.example/"; }
    sessionStorage.setItem("civiclaunch:visit", JSON.stringify(v));
  });
  await page.reload();
  assert.equal(await page.evaluate(() => window.pwned), undefined);
  assert.equal(await page.locator('a[href*="evil.example"]').count(), 0);
  await ctx.close();
});

for (const [status, expected] of [[401, /key/i], [429, /limit|busy|quota|too many|429/i], [500, /provider|failed|error|500/i]]) {
  test(`provider error ${status} is shown and the plan stays usable`, async () => {
    const { ctx, page, ask, chat } = await openChat(() => {}, { status });
    const beforeText = await chat.innerText();
    await ask("What is blocking my café?");
    await page.waitForFunction(n => document.querySelector("#ns-msgs").innerText.length > n + 45, beforeText.length, { timeout: 40000 });
    await wait(1500);
    const added = (await page.locator("#agent-app").innerText());
    assert.match(added, expected);
    assert.ok(!added.includes(KEY), "the key is not echoed");
    assert.match(await page.locator("#readiness").innerText(), /Important blockers identified/);
    await ctx.close();
  });
}

test("a desk that goes offline during the chat is reported, and the plan stays", async () => {
  const { ctx, page, ask, chat } = await openChat(({ route, results }) => results.length
    ? say(route, `OFFLINE-RESULT ${results[0]}`)
    : call(route, ["nyc_fire_cafe_desk", { request: "Brooklyn cafe. What applies?" }]));
  await ctx.route(`${desk("fire")}/**`, r => r.abort("connectionrefused"));
  await ask("Ask the Fire desk.");
  await page.locator('.ns-consent-actions [data-d="allow"]').click({ timeout: 30000 });
  await seen(chat, /OFFLINE-RESULT/);
  const text = await chat.innerText();
  assert.match(text, /OFFLINE-RESULT .*(Error|could not|failed|unreachable)/i);
  assert.doesNotMatch(text, /FDNY\./, "no rules are invented for a desk that did not answer");
  assert.match(await page.locator("#readiness").innerText(), /Important blockers identified/);
  await ctx.close();
});

test("an AI provider that never answers is stopped at the 90-second limit", async () => {
  const { ctx, page, log, ask, chat } = await openChat(() => {});   // the request is left hanging
  await page.clock.install();                                       // skip ahead instead of waiting 90 s
  await ask("What is blocking my café?");
  for (let i = 0; i < 100 && !log.model.length; i++) await wait(100);
  assert.equal(log.model.length, 1, "the request reached the provider");
  await page.clock.runFor(80_000);
  assert.doesNotMatch(await chat.innerText(), /⚠️/, "still waiting before the limit");
  await page.clock.runFor(12_000);
  await seen(chat, /⚠️/, 10000);
  assert.match(await chat.innerText(), /90|time|too long/i);
  await page.locator("#ns-send").waitFor();
  assert.ok(await page.locator("#ns-input").isEnabled(), "the visitor can ask again");
  assert.match(await page.locator("#readiness").innerText(), /Important blockers identified/);
  await ctx.close();
});

/** Open the site with the first `drops` requests for the assistant's manifest cut off. */
async function openWithDrops(drops) {
  const ctx = await browser.newContext(); const page = await ctx.newPage();
  const seenRequests = { manifest: 0, outside: [] };
  ctx.on("request", r => { const u = new URL(r.url()); if (/^http/.test(u.protocol) && u.origin !== new URL(BASE).origin) seenRequests.outside.push(u.origin); });
  await ctx.route(`${new URL(BASE).origin}/agent-manifest.json`, r => ++seenRequests.manifest <= drops ? r.abort("connectionreset") : r.continue());
  for (let i = 0; ; i++) { try { await page.goto(BASE); break; } catch (e) { if (i >= 4 || !/net::ERR_/.test(String(e))) throw e; await wait(1500); } }
  return { ctx, page, seenRequests };
}

test("the assistant loads by itself after dropped connections", async () => {
  const { ctx, page, seenRequests } = await openWithDrops(2);
  await page.locator("#ns-input").waitFor({ state: "attached", timeout: 30000 });
  assert.ok(seenRequests.manifest >= 3, "it retried");
  assert.equal(await page.locator("#ns-input").count(), 1, "the chat is mounted once");
  assert.equal(await page.locator("#assistant-retry").count(), 0);
  assert.match(await page.locator("#assistant-status").textContent(), /needs your AI provider key/);
  assert.deepEqual(seenRequests.outside, [], "retrying contacts no desk and no AI provider");
  await ctx.close();
});

test("when every retry fails, Try again starts the assistant without a reload", async () => {
  const { ctx, page, seenRequests } = await openWithDrops(4);
  await page.locator("#assistant-retry").waitFor({ state: "attached", timeout: 30000 });
  assert.equal(seenRequests.manifest, 4, "one try and three retries, then it stops");
  assert.match(await page.locator("#assistant-status").textContent(), /could not load/);
  // The assistant is below the plan, so build the plan first, as a visitor would.
  await page.getByRole("button", { name: /Maria/ }).click();
  await page.getByRole("button", { name: /Review what will be shared/ }).click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Allow once" }).first().click();
  await page.getByRole("button", { name: /See my plan/ }).click({ timeout: 45000 });
  await page.locator("#assistant-retry").click();
  await page.locator("#ns-input").waitFor({ timeout: 30000 });
  assert.equal(await page.locator("#ns-input").count(), 1);
  assert.equal(await page.locator("#assistant-retry").count(), 0, "the button goes away");
  assert.match(await page.locator("#readiness").innerText(), /Important blockers identified/, "the plan is untouched");
  await ctx.close();
});
