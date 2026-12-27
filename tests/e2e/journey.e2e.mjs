// Browser end-to-end tests (system Chrome via playwright-core, nothing downloaded).
// Local:  npm run e2e          (starts the five local sites)
// Live:   BASE=https://civiclaunch.pages.dev npm run e2e
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import * as pw from "playwright-core";
import { SITES } from "../../scripts/sites.mjs";

const LIVE = !!process.env.BASE;
const BASE = process.env.BASE || SITES.planner.local;
const DESKS = Object.entries(SITES).filter(([k]) => k !== "planner").map(([k, s]) => ({ key: k, origin: new URL(LIVE ? s.prod : s.local).origin }));
let server, browser;
const wait = ms => new Promise(r => setTimeout(r, ms));
// Retries only network-level failures of the first page load (flaky connections), never app errors.
async function goto(page, url) { for (let i = 0; ; i++) { try { return await page.goto(url); } catch (e) { if (i >= 4 || !/net::ERR_/.test(String(e))) throw e; await wait(1500); } } }

before(async () => {
  if (!LIVE && !(await fetch(BASE).then(r => r.ok, () => false))) {
    server = spawn("node", ["scripts/serve-all.mjs"], { stdio: "ignore" });
    for (let i = 0; i < 40; i++) { try { if ((await fetch(BASE)).ok) break; } catch {} await wait(250); }
  }
  const engine = process.env.ENGINE || "chromium";   // or firefox, webkit (CI installs them)
  browser = await pw[engine].launch(engine === "chromium" ? { channel: "chrome", headless: true, args: ["--disable-quic"] } : { headless: true });
});
after(async () => { await browser?.close(); server?.kill(); });

async function open(opts = {}) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [], deskRequests = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error" && !/favicon|ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });
  ctx.on("request", r => { const o = new URL(r.url()).origin; if (DESKS.some(d => d.origin === o)) deskRequests.push(r.url()); });
  await goto(page, BASE);
  return { ctx, page, errors, deskRequests };
}
async function toConsent(page) {
  await page.getByRole("button", { name: /Maria/ }).click();
  await page.getByRole("button", { name: /Review what will be shared/ }).click();
  await page.locator("#consent-grid").waitFor();
}
async function allowAll(page, n = 4) {
  for (let i = 0; i < n; i++) await page.getByRole("button", { name: "Allow once" }).first().click();
}
async function toPlan(page) {
  await page.getByRole("button", { name: /See my plan/ }).click({ timeout: 30000 });
  await page.locator("#readiness").waitFor();
}

test("no authority is contacted before consent", async () => {
  const { ctx, page, deskRequests } = await open();
  await toConsent(page);
  await wait(1500);
  assert.equal(deskRequests.length, 0, `contacted before consent: ${deskRequests.join(", ")}`);
  await ctx.close();
});

test("happy path: Maria's café produces the full plan", async () => {
  const { ctx, page, errors } = await open();
  await toConsent(page); await allowAll(page); await toPlan(page);
  const r = await page.locator("#readiness").innerText();
  assert.match(r, /Important blockers identified/);
  assert.match(r, /Certificate of Occupancy/);
  const k = await page.locator("#kpis").innerText();
  assert.match(k, /4\/4/); assert.match(k, /13\s*requirements/i);
  await page.locator("#tab-map").click();
  assert.ok(await page.locator("#map svg .g-node").count() >= 10, "map nodes rendered");
  await page.locator("#tab-conflicts").click();
  assert.match(await page.locator("#panel-conflicts").innerText(), /1 year[\s\S]*Does not expire/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test("declining a desk: it is never contacted and readiness says so", async () => {
  const { ctx, page, deskRequests } = await open();
  await toConsent(page);
  await page.getByRole("button", { name: "Don't contact" }).first().click(); // zoning
  await allowAll(page, 3); await toPlan(page);
  assert.equal(deskRequests.filter(u => u.startsWith(DESKS[0].origin)).length, 0, "declined desk was contacted");
  const r = await page.locator("#readiness").innerText();
  assert.match(r, /Insufficient information/); assert.match(r, /Not consulted: Zoning desk/);
  await ctx.close();
});

test("an unreachable desk is reported, not hidden", async () => {
  const { ctx, page } = await open();
  await ctx.route(`${DESKS[2].origin}/**`, r => r.abort());   // fire offline
  await toConsent(page); await allowAll(page);
  const card = page.locator("#consent-grid").getByText("Could not be reached");
  await card.waitFor({ timeout: 60000 });
  assert.ok(await page.getByRole("button", { name: "Try again" }).isVisible());
  await toPlan(page);
  assert.match(await page.locator("#readiness").innerText(), /Insufficient information[\s\S]*Not consulted: Fire safety desk/);
  await ctx.close();
});

test("missing facts lead to 'Insufficient information', never a guess", async () => {
  const { ctx, page } = await open();
  await page.locator("#start").click();
  await page.locator('input[name="co_allows_eating_drinking"][value="unknown"]').check();
  await page.locator('select[name="cooking"]').selectOption("unknown");
  await page.getByRole("button", { name: /Review what will be shared/ }).click();
  const err = await page.locator("#intake-error").innerText().catch(() => "");
  if (err.trim()) assert.fail(`intake refused: ${err}`);
  await allowAll(page); await toPlan(page);
  const r = await page.locator("#readiness").innerText();
  assert.match(r, /Insufficient information/); assert.match(r, /Missing information/);
  await ctx.close();
});

test("evidence drawer shows an official source", async () => {
  const { ctx, page } = await open();
  await toConsent(page); await allowAll(page); await toPlan(page);
  await page.getByRole("button", { name: "Evidence" }).first().click();
  const links = await page.locator("#drawer-body a[href]").evaluateAll(as => as.map(a => a.href));
  assert.ok(links.length && links.every(h => /^https:\/\/([a-z0-9-]+\.)*(nyc\.gov|ny\.gov|cityofnewyork\.us)\//.test(h)), links.join(" "));
  await ctx.close();
});

test("no stray null, undefined or [object Object] anywhere on the plan", async () => {
  const { ctx, page } = await open();
  await toConsent(page); await allowAll(page); await toPlan(page);
  const clean = async where => { const t = await page.locator("body").evaluate(b => b.textContent.replace(document.querySelector("#inspector-body")?.textContent || "", "")); assert.doesNotMatch(t.replace(/<!--|<script[^]*?script>/g, ""), /\bnull\b|\bundefined\b|\[object Object\]/, where); };
  await clean("plan");
  const n = await page.locator("#panel-steps").getByRole("button", { name: "Evidence" }).count(); assert.ok(n >= 13);
  for (let i = 0; i < n; i++) { await page.locator("#panel-steps").getByRole("button", { name: "Evidence" }).nth(i).click(); await clean(`evidence ${i + 1}`); await page.locator("#drawer-close").click(); }
  for (const q of await page.locator(".unknowns").getByRole("button", { name: "Why?" }).all()) { await q.click(); await clean("open question"); await page.locator("#drawer-close").click(); }
  await ctx.close();
});

test("Markdown export carries the plan and the disclaimer", async () => {
  const { ctx, page } = await open({ acceptDownloads: true });
  await toConsent(page); await allowAll(page); await toPlan(page);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("#export").click()]);
  const text = await new Response((await dl.createReadStream())).text();
  assert.match(text, /Important blockers identified/); assert.match(text, /not legal advice|Not legal advice|unofficial/i);
  await ctx.close();
});

test("clarification request is a simulation and sends nothing", async () => {
  const { ctx, page } = await open();
  await toConsent(page); await allowAll(page); await toPlan(page);
  await page.locator("#tab-conflicts").click();
  const reqs = []; ctx.on("request", r => reqs.push(r.url()));
  await page.getByRole("button", { name: /Draft clarification request/ }).first().click();
  const dlg = page.getByRole("dialog");
  await dlg.waitFor(); assert.match(await dlg.innerText(), /SIMULATION/);
  const before = reqs.length;
  await dlg.getByRole("button").filter({ hasText: /Save|Confirm|Yes|Approve/ }).first().click();
  await wait(500);
  assert.equal(reqs.length - before, 0, `network requests: ${reqs.slice(before).join(", ")}`);
  await ctx.close();
});

test("Delete my data clears the stored plan", async () => {
  const { ctx, page } = await open();
  await toConsent(page); await allowAll(page); await toPlan(page);
  await page.locator("#forget").click();
  const keys = await page.evaluate(() => Object.keys(localStorage).filter(k => /civiclaunch/i.test(k) && !/ns-|setup|key/i.test(k)));
  assert.deepEqual(keys, []);
  assert.ok(await page.locator("#view-landing").isVisible());
  await ctx.close();
});

test("phone width: no sideways scrolling on the plan", async () => {
  const { ctx, page } = await open({ viewport: { width: 375, height: 812 } });
  await toConsent(page); await allowAll(page); await toPlan(page);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(over <= 0, `overflows by ${over}px`);
  await ctx.close();
});

test("dark mode: plan view text meets WCAG AA contrast", async () => {
  const { ctx, page } = await open({ colorScheme: "dark" });
  await toConsent(page); await allowAll(page); await toPlan(page);
  const fails = await page.evaluate(() => {
    const d = document.createElement("canvas").getContext("2d");
    const rgb = c => { d.clearRect(0,0,1,1); d.fillStyle = c; d.fillRect(0,0,1,1); return [...d.getImageData(0,0,1,1).data]; };
    const L = c => { const [r,g,b] = rgb(c).map(v => { v/=255; return v<=.03928?v/12.92:((v+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
    const bg = e => { while (e) { const c = getComputedStyle(e).backgroundColor; if (rgb(c)[3] > 200) return c; e = e.parentElement; } return "#0f1720"; };
    const out = [];
    for (const e of document.querySelectorAll("body *")) {
      if (!e.offsetParent) continue;
      const t = [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join(""); if (!t) continue;
      const cs = getComputedStyle(e), a = L(cs.color), b = L(bg(e)), r = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
      if (r < (big ? 3 : 4.5)) out.push(`${r.toFixed(2)} ${t.slice(0, 30)}`);
    }
    return out;
  });
  assert.deepEqual(fails, []);
  await ctx.close();
});

test("each authority site loads its rules and chat with no errors", async () => {
  for (const d of DESKS) {
    const ctx = await browser.newContext(); const page = await ctx.newPage(); const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    await goto(page, d.origin + "/");
    await page.locator("table").first().waitFor();
    assert.ok(await page.locator("table tbody tr").count() >= 3, `${d.key}: rules table`);
    assert.match(await page.locator("body").innerText(), /Unofficial|unofficial/);
    assert.deepEqual(errors, [], d.key);
    await ctx.close();
  }
});

test("each authority site's assistant recovers from dropped connections", async () => {
  await Promise.all(DESKS.map(async d => {
    const ctx = await browser.newContext(); const page = await ctx.newPage(); let n = 0;
    await ctx.route(`${d.origin}/agent-manifest.json`, r => ++n <= 2 ? r.abort("connectionreset") : r.continue());
    await goto(page, d.origin + "/");
    await page.locator("#ns-input").waitFor({ state: "attached", timeout: 30000 });
    assert.ok(n >= 3, `${d.key}: it retried`);
    assert.equal(await page.locator("#ns-input").count(), 1, `${d.key}: mounted once`);
    await ctx.close();
  }));
});
