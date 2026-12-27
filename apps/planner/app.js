// CivicLaunch planner page. The page, its site actions and the chat assistant share App.page.
import { AUTHORITIES, TARGET } from "./lib/config.mjs";
import { validateFacts } from "./lib/engine.mjs";
import { buildPlan, READINESS } from "./lib/plan.mjs";
import { requestConsent, consultAuthority, consentLog, forgetConsents, rememberedOrigins } from "./lib/consult.mjs";
import { renderGraph } from "./lib/graph.mjs";

// ---------- tiny DOM helper (text only, never innerHTML) ----------
function h(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k === "class") n.className = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else if (k === "dataset") Object.assign(n.dataset, v);
    else n.setAttribute(k, v === true ? "" : String(v));
  }
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) n.append(kid instanceof Node ? kid : String(kid));
  return n;
}
const $ = s => document.querySelector(s);
/** replaceChildren() prints null as the word "null", so drop empty items first. */
const fill = (el, ...kids) => el.replaceChildren(...kids.filter(k => k !== null && k !== undefined && k !== false));
const COLORS = Object.fromEntries(AUTHORITIES.map(a => [a.id, a.color]));
COLORS.NYS = "#6b6b6b";
const LABEL = Object.fromEntries(AUTHORITIES.map(a => [a.id, a.label]));
LABEL.NYS = "New York State (listed by Food safety desk)";
const STATUS_TEXT = { APPLIES: "Applies", NOT_APPLICABLE: "Does not apply", NEEDS_INFO: "Needs information", UNKNOWN: "Unverified" };
const FACT_LABEL = { borough: "Borough", zoning_district: "Zoning district", co_allows_eating_drinking: "CO allows eating/drinking", renovation: "Planned work",
  cooking: "Cooking", indoor_occupancy: "Indoor occupancy", outdoor_occupancy: "Outdoor occupancy", sign_area_sqft: "Sign area (sq ft)",
  sign_illuminated: "Sign illuminated", sign_projects_beyond_building_line: "Sign projects past building line", has_entertainment: "Entertainment",
  frozen_desserts: "Frozen desserts", business_type: "Business" };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(`civiclaunch:${k}`)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(`civiclaunch:${k}`, JSON.stringify(v)); } catch {} },
  clear() { try { Object.keys(localStorage).filter(k => k.startsWith("civiclaunch:")).forEach(k => localStorage.removeItem(k)); } catch {} },
};

// Desk answers survive a reload of this tab only (saving an AI key reloads the page). They are
// untrusted on the way back in too: buildPlan() validates them again.
const visit = {
  save() { try { sessionStorage.setItem("civiclaunch:visit", JSON.stringify({ facts: state.facts, consults: [...state.consults] })); } catch {} },
  load() { try { return JSON.parse(sessionStorage.getItem("civiclaunch:visit")); } catch { return null; } },
  clear() { try { sessionStorage.removeItem("civiclaunch:visit"); } catch {} },
};

export const MARIA = { borough: "brooklyn", zoning_district: "C1-3", co_allows_eating_drinking: "no", renovation: "alteration", cooking: "grease_producing",
  indoor_occupancy: 80, outdoor_occupancy: 0, sign_area_sqft: 12, sign_illuminated: "yes", sign_projects_beyond_building_line: "no", has_entertainment: "no", frozen_desserts: "no" };

// ---------- state ----------
const state = { facts: null, consults: new Map(), plan: null, receipts: [] };

// ---------- views ----------
function show(view, { focus = true } = {}) {
  document.querySelectorAll("[data-view-panel]").forEach(p => { p.hidden = p.dataset.viewPanel !== view; });
  $("#assistant").hidden = view !== "plan" && view !== "landing";
  if (focus) { const hd = document.querySelector(`[data-view-panel="${view}"] h1, [data-view-panel="${view}"] .readiness`); hd?.setAttribute("tabindex", "-1"); hd?.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }
}

// ---------- landing ----------
function renderAuthorityList() {
  fill($("#authority-list"), ...AUTHORITIES.map(a => h("article", { class: "card auth-card", style: `--c:${a.color}` },
    h("span", { class: "auth-dot" }), h("h3", {}, a.label), h("p", { class: "mono" }, new URL(a.origin).host),
    h("a", { href: a.page, target: "_blank", rel: "noopener" }, "Visit desk ↗"))));
}

// ---------- intake ----------
function readForm() {
  const f = new FormData($("#intake")); const raw = { business_type: "cafe" };
  for (const [k, v] of f.entries()) {
    const val = String(v).trim();
    if (val === "") continue;
    raw[k] = ["indoor_occupancy", "outdoor_occupancy", "sign_area_sqft"].includes(k) ? Number(val) : val;
  }
  if (raw.zoning_district && /^not sure$/i.test(raw.zoning_district)) delete raw.zoning_district;
  if (raw.sign_area_sqft === undefined) { raw.sign_area_sqft = 0; }
  return raw;
}
function fillForm(facts) {
  const form = $("#intake");
  for (const [k, v] of Object.entries(facts)) {
    const fields = form.elements.namedItem(k); if (!fields) continue;
    if (fields instanceof RadioNodeList) { for (const r of fields) r.checked = r.value === v; } else fields.value = v;
  }
}
function onIntakeSubmit(e) {
  e.preventDefault();
  const v = validateFacts(readForm());
  const err = $("#intake-error");
  if (!v.ok) { err.textContent = `Please check: ${v.errors.join("; ")}`; err.hidden = false; err.focus?.(); return; }
  err.hidden = true;
  state.facts = v.facts; store.set("facts", v.facts);
  state.consults.clear(); state.plan = null; visit.clear();
  renderConsent(); show("consent");
}

// ---------- consent + consultation ----------
function factList(facts) {
  return h("dl", { class: "facts" }, Object.entries(facts).filter(([k]) => k !== "business_type").flatMap(([k, v]) => [h("dt", {}, FACT_LABEL[k] || k), h("dd", {}, String(v).replaceAll("_", " "))]));
}
function renderConsent() {
  const grid = $("#consent-grid");
  fill(grid, ...AUTHORITIES.map(a => {
    const card = h("article", { class: "card consent-card", style: `--c:${a.color}`, id: `consent-${a.id}`, role: "group", "aria-labelledby": `consent-h-${a.id}` });
    drawConsentCard(card, a);
    return card;
  }));
  updateProceed();
  // Origins the visitor chose to remember for this visit are consulted without asking again.
  for (const a of AUTHORITIES) if (rememberedOrigins().includes(a.origin)) decide(a, "allow");
}
function drawConsentCard(card, a) {
  const c = state.consults.get(a.id);
  const head = h("header", {}, h("span", { class: "auth-dot" }), h("div", {}, h("h3", { id: `consent-h-${a.id}` }, a.label), h("p", { class: "mono host" }, new URL(a.origin).host)));
  if (!c) {
    fill(card, head,
      h("p", { class: "purpose" }, h("strong", {}, "Purpose: "), `Ask this desk's own code to check your café facts against its published rules (read-only).`),
      h("details", { class: "sent" }, h("summary", {}, "Exactly what will be sent"), factList(state.facts)),
      h("div", { class: "consent-actions" },
        h("button", { type: "button", class: "btn btn-primary sm", onclick: () => decide(a, "allow") }, "Allow once"),
        h("button", { type: "button", class: "btn btn-ghost sm", onclick: () => decide(a, "always") }, "Allow for this visit"),
        h("button", { type: "button", class: "btn btn-quiet sm", onclick: () => decide(a, "decline") }, "Don't contact")));
    return;
  }
  const badge = { pending: ["Checking on its own site…", "st-wait"], ok: ["Answered", "st-ok"], declined: ["Not contacted (you declined)", "st-muted"], unreachable: ["Could not be reached", "st-bad"] }[c.state];
  const body = [head, h("p", { class: `state ${badge[1]}`, role: "status" }, badge[0])];
  if (c.state === "ok") {
    const counts = countStatuses(c.raw?.findings || []);
    body.push(h("p", { class: "mini" }, `${counts.APPLIES} apply · ${counts.NEEDS_INFO} need info · ${counts.UNKNOWN} unverified · ${c.ms} ms`));
  }
  if (c.state === "unreachable") body.push(h("p", { class: "mini" }, c.reason), h("button", { type: "button", class: "btn btn-ghost sm", onclick: () => { state.consults.delete(a.id); drawConsentCard(card, a); updateProceed(); } }, "Try again"));
  if (c.state === "declined") body.push(h("button", { type: "button", class: "btn btn-ghost sm", onclick: () => { state.consults.delete(a.id); drawConsentCard(card, a); updateProceed(); } }, "Change my mind"));
  fill(card, ...body);
}
function countStatuses(findings) {
  const c = { APPLIES: 0, NOT_APPLICABLE: 0, NEEDS_INFO: 0, UNKNOWN: 0 };
  for (const f of findings) if (c[f?.status] !== undefined) c[f.status]++;
  return c;
}
async function decide(a, choice) {
  const card = $(`#consent-${a.id}`);
  const decision = await requestConsent(a, { purpose: "evaluate_cafe_proposal (read-only)", data: state.facts }, async () => choice);
  if (decision === "decline") { state.consults.set(a.id, { state: "declined" }); drawConsentCard(card, a); updateProceed(); return; }
  state.consults.set(a.id, { state: "pending" }); drawConsentCard(card, a); updateProceed();
  const r = await consultAuthority(a, state.facts);
  state.consults.set(a.id, r); drawConsentCard(card, a); updateProceed();
}
function updateProceed() {
  const decided = AUTHORITIES.every(a => { const c = state.consults.get(a.id); return c && c.state !== "pending"; });
  $("#to-plan").disabled = !decided;
  $("#to-plan").textContent = decided ? "See my plan →" : `Decide for every desk (${AUTHORITIES.filter(a => state.consults.get(a.id) && state.consults.get(a.id).state !== "pending").length}/${AUTHORITIES.length})`;
}

// ---------- plan ----------
function computePlan() {
  state.plan = buildPlan(AUTHORITIES.map(a => ({ authorityId: a.id, label: a.label, ...(state.consults.get(a.id) || { state: "declined" }) })));
  return state.plan;
}
const chip = id => h("span", { class: "chip", style: `--c:${COLORS[id] || "#777"}` }, id);
const statusTag = s => h("span", { class: `tag tag-${s}` }, STATUS_TEXT[s] || s);
const READY_CLASS = { [READINESS.READY]: "r-ready", [READINESS.OUTSTANDING]: "r-out", [READINESS.BLOCKERS]: "r-block", [READINESS.INSUFFICIENT]: "r-info" };

function renderPlan() {
  const p = computePlan();
  const done = new Set(store.get("done") || []);
  $("#readiness").className = `readiness card ${READY_CLASS[p.readiness]}`;
  fill($("#readiness"),
    h("p", { class: "eyebrow" }, "Launch readiness (illustrative, not an approval)"),
    h("h1", {}, p.readiness),
    h("ul", { class: "reasons" }, p.reasons.map(r => h("li", {}, r))),
    ...(p.missing_facts.length ? [h("p", {}, h("button", { type: "button", class: "btn btn-ghost sm", onclick: () => { show("intake"); } }, `Add missing facts (${p.missing_facts.map(f => FACT_LABEL[f] || f).join(", ")})`))] : []));
  const active = p.findings.filter(f => f.status === "APPLIES" || f.status === "NEEDS_INFO");
  const kpi = (n, label, cls = "") => h("div", { class: `kpi ${cls}` }, h("strong", {}, String(n)), h("span", {}, label));
  fill($("#kpis"),
    kpi(p.authorities.filter(a => a.state === "ok").length + "/" + p.authorities.length, "desks answered"),
    kpi(active.length, "requirements to act on"),
    kpi(p.blockers.length, "blockers", p.blockers.length ? "k-bad" : ""),
    kpi(p.gates.length, "cross-department gates"),
    kpi(p.conflicts.length, "interactions & conflicts", p.conflicts.length ? "k-warn" : ""),
    kpi(p.unknown_rules.length, "unverified questions"));

  // Action plan
  const hot = new Set(p.blockers.map(b => b.rule_id));
  const gate = new Map(p.gates.map(g => [g.rule_id, g]));
  fill($("#panel-steps"),
    p.steps.length ? h("ol", { class: "steps" }, p.steps.map(s => {
      const f = p.findings.find(x => x.rule_id === s.rule_id);
      const id = `done-${s.rule_id}`;
      return h("li", { class: `step${hot.has(s.rule_id) ? " is-blocker" : ""}${done.has(s.rule_id) ? " is-done" : ""}` },
        h("div", { class: "step-n" }, String(s.n)),
        h("div", { class: "step-body" },
          h("div", { class: "step-top" }, chip(s.authority), statusTag(s.status), hot.has(s.rule_id) ? h("span", { class: "tag tag-block" }, "Blocker") : null, gate.has(s.rule_id) ? h("span", { class: "tag tag-gate" }, `Unlocks ${[...new Set(gate.get(s.rule_id).unblocks.map(u => p.findings.find(x => x.rule_id === u)?.authority))].filter(Boolean).join(", ")}`) : null, s.in_cycle ? h("span", { class: "tag tag-block" }, "Circular dependency") : null),
          h("h3", {}, s.title),
          h("p", {}, s.status === "NEEDS_INFO" ? f.why : s.next_action),
          s.waits_for.length ? h("p", { class: "waits" }, "Waits for: ", s.waits_for.map(w => h("button", { type: "button", class: "link", onclick: () => openEvidence(w) }, `${w} — ${p.findings.find(x => x.rule_id === w)?.title || w}`)).reduce((acc, el, i) => (i ? [...acc, " · ", el] : [el]), [])) : null,
          s.documents.length ? h("p", { class: "docs" }, h("strong", {}, "Documents: "), s.documents.join("; ")) : null,
          s.fees.length ? h("p", { class: "docs" }, h("strong", {}, "Fees: "), s.fees.join("; ")) : null,
          h("div", { class: "step-foot" },
            h("label", { class: "check", for: id }, h("input", { type: "checkbox", id, checked: done.has(s.rule_id), onchange: e => { e.target.checked ? done.add(s.rule_id) : done.delete(s.rule_id); store.set("done", [...done]); e.target.closest(".step").classList.toggle("is-done", e.target.checked); } }), "I've done this"),
            h("button", { type: "button", class: "btn btn-ghost sm", onclick: () => openEvidence(s.rule_id) }, "Evidence")))
      );
    })) : h("p", { class: "empty" }, "No outstanding requirements from the desks you consulted."),
    p.unknown_rules.length ? h("section", { class: "unknowns" }, h("h3", {}, "Open questions we could not verify"),
      h("ul", {}, p.findings.filter(f => f.status === "UNKNOWN").map(f => h("li", {}, chip(f.authority), " ", f.title, " — ", f.next_action, " ", h("button", { type: "button", class: "link", onclick: () => openEvidence(f.rule_id) }, "Why?"))))) : null,
    p.unresolved.length ? h("section", { class: "unknowns" }, h("h3", {}, "Prerequisites from desks that did not answer"),
      h("ul", {}, p.unresolved.map(u => h("li", {}, `${u.rule_id} needs ${u.needs}: ${u.reason}`)))) : null);

  renderGraph($("#map"), p.steps, COLORS, { onSelect: openEvidence, highlight: hot });

  // Conflicts
  const xs = p.conflicts;
  fill($("#panel-conflicts"), xs.length ? h("div", { class: "conflicts" }, xs.map(c => c.kind === "cross_authority_dependency"
    ? h("article", { class: "card conflict x-dep" },
        h("p", { class: "eyebrow" }, "Cross-authority dependency"),
        h("h3", {}, chip(c.from.authority), " → ", [...new Set(c.affected.map(a => a.authority))].flatMap((id, i) => i ? [" ", chip(id)] : [chip(id)]), " ", c.title),
        h("p", {}, c.explanation),
        h("ul", { class: "affected" }, c.affected.map(a => h("li", {}, chip(a.authority), " ", a.title))),
        evidenceLinks(c.evidence),
        h("div", { class: "row-actions" }, h("button", { type: "button", class: "btn btn-ghost sm", onclick: () => openEvidence(c.from.rule_id) }, "See evidence"), draftButton(c.from.authority, c.from.rule_id, c.title)))
    : h("article", { class: "card conflict x-src" },
        h("p", { class: "eyebrow" }, "Official sources disagree"),
        h("h3", {}, chip(c.authority), " ", c.title),
        h("table", { class: "mini-table" }, h("thead", {}, h("tr", {}, h("th", {}, "Value"), h("th", {}, "Where it's stated"))), h("tbody", {}, c.values.map(v => h("tr", {}, h("td", {}, h("strong", {}, v.value)), h("td", {}, v.note))))),
        h("p", {}, h("strong", {}, "What to do: "), c.resolution),
        evidenceLinks(c.evidence),
        h("div", { class: "row-actions" }, draftButton(c.authority, c.rule_ids?.[0] || c.id, c.title)))
  )) : h("p", { class: "empty" }, "No interactions or source conflicts found in the covered rules. That is not a guarantee there are none."));

  // By authority
  fill($("#panel-authorities"), h("div", { class: "auth-results" }, p.authorities.map(a => {
    const meta = AUTHORITIES.find(x => x.id === a.id);
    const body = a.state !== "ok" ? [h("p", { class: "muted" }, a.state === "declined" ? "Not contacted — you declined. Its requirements are missing from this plan." : `No usable answer: ${a.reason}`)]
      : ["APPLIES", "NEEDS_INFO", "UNKNOWN", "NOT_APPLICABLE"].map(st => {
          const fs = a.findings.filter(f => f.status === st); if (!fs.length) return null;
          return h("div", { class: "group" }, h("h4", {}, statusTag(st), ` ${fs.length}`), h("ul", {}, fs.map(f => h("li", {}, h("button", { type: "button", class: "link", onclick: () => openEvidence(f.rule_id) }, f.title), h("span", { class: "why" }, f.why)))));
        });
    return h("article", { class: "card auth-result", style: `--c:${meta.color}` },
      h("header", {}, h("span", { class: "auth-dot" }), h("div", {}, h("h3", {}, a.label), h("p", { class: "mono host" }, `${new URL(meta.origin).host} · rule pack ${a.rulepack_version || "—"} · verified ${a.rulepack_verified || "—"}`))), ...body);
  })));
  show("plan");
}
function evidenceLinks(list) {
  const items = (list || []).filter(e => e.url);
  return items.length ? h("p", { class: "src" }, "Sources: ", items.map((e, i) => [i ? " · " : "", h("a", { href: e.url, target: "_blank", rel: "noopener noreferrer" }, e.title || e.url)])) : null;
}

// ---------- evidence drawer ----------
let lastFocus = null;
function openEvidence(ruleId) {
  const f = state.plan?.findings.find(x => x.rule_id === ruleId); if (!f) return;
  lastFocus = document.activeElement;
  fill($("#drawer-body"),
    h("p", { class: "eyebrow" }, `${LABEL[f.authority] || f.authority} · ${f.rule_id}`),
    h("h2", { id: "drawer-h" }, f.title), h("p", {}, statusTag(f.status), " ", h("span", { class: "muted" }, `Confidence: ${f.confidence}`)),
    h("p", {}, f.summary), h("p", { class: "why-box" }, h("strong", {}, "For your café: "), f.why),
    f.depends_on.length ? h("p", {}, h("strong", {}, "Prerequisites: "), f.depends_on.join(", ")) : null,
    h("h3", {}, "Evidence"),
    h("ol", { class: "evidence" }, f.evidence.map(e => h("li", {},
      h("p", { class: "ev-title" }, e.url ? h("a", { href: e.url, target: "_blank", rel: "noopener noreferrer" }, e.title, " ↗") : h("span", {}, e.title, " ", h("em", {}, "(link withheld: not an official https source)"))),
      h("p", { class: "muted" }, [e.org, e.section, e.verified && `verified ${e.verified}`, e.confidence && `confidence ${e.confidence}`].filter(Boolean).join(" · ")),
      e.quote ? h("blockquote", {}, `“${e.quote}”`) : null,
      e.limitation ? h("p", { class: "limit" }, h("strong", {}, "Limitation: "), e.limitation) : null))),
    h("p", { class: "fine" }, "Evaluated by the authority desk's own code on its own site. Text from desks is shown as data only."));
  $("#drawer").hidden = false; $("#drawer-close").focus();
}
function closeDrawer(id) { $(id).hidden = true; lastFocus?.focus?.(); }

// ---------- simulated clarification request (irreversible-marked, sends nothing) ----------
function draftButton(authority, ruleId, topic) {
  return h("button", { type: "button", class: "btn btn-ghost sm", onclick: async () => {
    const r = await App.page.draftClarification({ authority, rule_id: ruleId, question: `Please clarify how "${topic}" applies to a small café with the facts listed.` }, { confirm: confirmDialog });
    if (r.ok) toast(`Simulation saved locally (${r.reference}). Nothing was sent.`); else toast(r.reason);
  } }, "Draft clarification request (simulation)");
}
function confirmDialog({ title, sentence, details, confirm, decline }) {
  return new Promise(resolve => {
    const d = h("dialog", { class: "confirm", "aria-labelledby": "confirm-h" },
      h("h2", { id: "confirm-h", tabindex: "-1" }, title), h("p", {}, sentence),
      h("dl", {}, Object.entries(details).flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, String(v))])),
      h("div", { class: "row-actions" }, h("button", { class: "btn btn-primary sm", value: "confirm", onclick: () => d.close("confirm") }, confirm), h("button", { class: "btn btn-ghost sm", onclick: () => d.close("decline") }, decline)));
    d.addEventListener("close", () => { d.remove(); resolve(d.returnValue === "confirm"); });
    document.body.append(d); d.showModal(); d.querySelector("h2").focus();
  });
}
function toast(text) {
  const t = h("div", { class: "toast", role: "status" }, text); document.body.append(t);
  setTimeout(() => t.remove(), 5000);
}

// ---------- export ----------
function exportMarkdown() {
  const p = state.plan; if (!p) return;
  const lines = [`# CivicLaunch plan — small café, New York City`, ``, `> Unofficial demonstration built from public NYC sources. Not legal advice. Not an approval.`, ``,
    `**Readiness:** ${p.readiness}`, ...p.reasons.map(r => `- ${r}`), ``, `## Facts`, ...Object.entries(state.facts).map(([k, v]) => `- ${FACT_LABEL[k] || k}: ${v}`), ``, `## Ordered steps`];
  for (const s of p.steps) {
    lines.push(``, `${s.n}. **[${s.authority}] ${s.title}** — ${STATUS_TEXT[s.status]}`, `   - Next: ${s.next_action}`);
    if (s.waits_for.length) lines.push(`   - Waits for: ${s.waits_for.join(", ")}`);
    if (s.documents.length) lines.push(`   - Documents: ${s.documents.join("; ")}`);
    if (s.fees.length) lines.push(`   - Fees: ${s.fees.join("; ")}`);
    for (const e of s.evidence) lines.push(`   - Source: [${e.title}](${e.url}) (${e.section}, verified ${e.verified})`);
  }
  lines.push(``, `## Interactions and conflicts`);
  for (const c of p.conflicts) lines.push(`- ${c.kind === "source_disagreement" ? `Sources disagree on ${c.title}: ${c.values.map(v => `${v.value} (${v.note})`).join(" vs ")}` : c.explanation}`);
  lines.push(``, `## Open questions (unverified)`, ...p.findings.filter(f => f.status === "UNKNOWN").map(f => `- [${f.authority}] ${f.title}`));
  const blob = new Blob([lines.join("\n")], { type: "text/markdown" });
  const a = h("a", { href: URL.createObjectURL(blob), download: "civiclaunch-plan.md" }); document.body.append(a); a.click(); a.remove();
}

// ---------- inspector ----------
function renderInspector() {
  const pre = obj => h("pre", { class: "code" }, JSON.stringify(obj, null, 2));
  fill($("#inspector-body"),
    h("h3", {}, "This site"), h("p", {}, h("a", { href: "agent-manifest.json", target: "_blank" }, "agent-manifest.json"), " · ", h("a", { href: "civiclaunch_planner.network.json", target: "_blank" }, "civiclaunch_planner.network.json"), ` · target: ${TARGET}`),
    h("h3", {}, "Authority networks (separate origins)"),
    h("ul", {}, AUTHORITIES.map(a => h("li", {}, chip(a.id), " ", h("code", {}, a.network_url), " — bridge ", h("code", {}, new URL(a.bridge).pathname)))),
    h("p", { class: "fine" }, "These links are not fetched by this panel: contacting a desk always needs your consent."),
    h("h3", {}, "Consent log (this visit)"), consentLog.length ? pre(consentLog) : h("p", { class: "muted" }, "No consent decisions yet."),
    h("h3", {}, "Raw desk results"), state.consults.size ? pre(Object.fromEntries([...state.consults].map(([k, v]) => [k, v.state === "ok" ? { state: v.state, ms: v.ms, raw: v.raw } : v]))) : h("p", { class: "muted" }, "None yet."),
    h("h3", {}, "Computed plan"), state.plan ? pre({ readiness: state.plan.readiness, steps: state.plan.steps.map(s => `${s.n}. ${s.rule_id}`), edges: state.plan.edges, warnings: state.plan.warnings }) : h("p", { class: "muted" }, "None yet."),
    h("h3", {}, "Simulated requests"), state.receipts.length ? pre(state.receipts) : h("p", { class: "muted" }, "None."));
}

// ---------- page object shared with site actions ----------
export class App {
  static page = {
    getCurrentPlan() {
      const p = state.plan;
      if (!p) return { ok: true, has_plan: false, note: "No plan yet. The visitor fills in the form and approves the authority desks on the page." };
      return { ok: true, has_plan: true, facts: state.facts, readiness: p.readiness, reasons: p.reasons,
        authorities: p.authorities.map(a => ({ id: a.id, label: a.label, state: a.state, page: AUTHORITIES.find(x => x.id === a.id)?.page })),
        steps: p.steps.map(s => ({ n: s.n, rule_id: s.rule_id, authority: s.authority, title: s.title, status: s.status, next_action: s.next_action, waits_for: s.waits_for, fees: s.fees, documents: s.documents, sources: s.evidence.map(e => e.url) })),
        blockers: p.blockers, conflicts: p.conflicts.map(c => ({ kind: c.kind, title: c.title, explanation: c.explanation, values: c.values, resolution: c.resolution })),
        unverified: p.findings.filter(f => f.status === "UNKNOWN").map(f => ({ rule_id: f.rule_id, title: f.title })), missing_facts: p.missing_facts };
    },
    checkClarification(args) {
      const a = AUTHORITIES.find(x => x.id === args?.authority) || (args?.authority === "NYS" ? { id: "NYS", label: "New York State" } : null);
      if (!a) return { ok: false, reason: "Unknown authority." };
      if (typeof args.question !== "string" || args.question.trim().length < 10) return { ok: false, reason: "The question is too short." };
      if (/@|\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(args.question)) return { ok: false, reason: "Remove contact details from the question." };
      return { ok: true, authority: a, question: args.question.trim().slice(0, 600), rule_id: args.rule_id || "" };
    },
    /** Irreversible-marked on purpose: it must always be confirmed. It never sends anything. */
    async draftClarification(args, { confirm } = {}) {
      const c = App.page.checkClarification(args);
      if (!c.ok) return c;
      if (confirm && !(await confirm({ title: "Save a simulated clarification request?", sentence: "SIMULATION: this prepares the request and saves it in this browser only. Nothing is sent to any agency.",
        details: { "To (simulated)": c.authority.label, "About": c.rule_id || "general", "Question": c.question, "Facts attached": Object.keys(state.facts || {}).length + " café facts, no personal data" },
        confirm: "Save simulation", decline: "Don't save" }))) return { ok: false, reason: "You chose not to save it. Nothing happened." };
      const receipt = { reference: `SIM-${Date.now().toString(36).toUpperCase()}`, simulated: true, sent: false, to: c.authority.label, rule_id: c.rule_id, question: c.question, saved_at: new Date().toISOString() };
      state.receipts.push(receipt); store.set("receipts", state.receipts);
      return { ok: true, ...receipt, note: "Simulation only. Nothing was sent to any agency." };
    },
  };
}

// ---------- wiring ----------
function wire() {
  renderAuthorityList();
  const saved = store.get("facts"); if (saved) fillForm(saved);
  state.receipts = store.get("receipts") || [];
  $("#start").addEventListener("click", () => show("intake"));
  $("#sample").addEventListener("click", () => { fillForm(MARIA); show("intake"); toast("Example filled in: an 80-seat Brooklyn café with a hood and a lit sign."); });
  $("#intake").addEventListener("submit", onIntakeSubmit);
  $("#to-plan").addEventListener("click", () => { renderPlan(); visit.save(); });
  document.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => show(b.dataset.go)));
  document.querySelectorAll("a[data-view]").forEach(a => a.addEventListener("click", () => show(a.dataset.view, { focus: false })));
  $("#export").addEventListener("click", exportMarkdown);
  $("#forget").addEventListener("click", () => { store.clear(); visit.clear(); forgetConsents(); state.facts = null; state.plan = null; state.consults.clear(); state.receipts = []; $("#intake").reset(); toast("Your facts, plan and simulations were deleted from this browser. AI settings are separate: use Delete setup there."); show("landing"); });
  $("#drawer-close").addEventListener("click", () => closeDrawer("#drawer"));
  $("#inspector-close").addEventListener("click", () => { closeDrawer("#inspector"); $("#open-inspector").setAttribute("aria-expanded", "false"); });
  $("#open-inspector").addEventListener("click", () => { lastFocus = document.activeElement; renderInspector(); $("#inspector").hidden = false; $("#open-inspector").setAttribute("aria-expanded", "true"); $("#inspector-close").focus(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (!$("#drawer").hidden) closeDrawer("#drawer"); if (!$("#inspector").hidden) closeDrawer("#inspector"); } });
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const select = t => { tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; $(`#${x.getAttribute("aria-controls")}`).hidden = !on; }); t.focus(); };
  tabs.forEach((t, i) => { t.addEventListener("click", () => select(t)); t.addEventListener("keydown", e => { if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]); if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]); }); });
  if (!restoreVisit()) show("landing", { focus: false });
}
function restoreVisit() {
  const saved = visit.load();
  if (!saved || !Array.isArray(saved.consults)) return false;
  const v = validateFacts(saved.facts || {});
  const consults = new Map(saved.consults.filter(e => Array.isArray(e) && AUTHORITIES.some(a => a.id === e[0]) && ["ok", "declined", "unreachable"].includes(e[1]?.state)));
  if (!v.ok || consults.size !== AUTHORITIES.length) { visit.clear(); return false; }
  state.facts = v.facts; state.consults = consults;
  fillForm(v.facts); renderConsent(); renderPlan();
  return true;
}
if (typeof document !== "undefined") wire();
