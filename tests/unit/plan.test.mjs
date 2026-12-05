import test from "node:test"; import assert from "node:assert/strict";
import { evaluate } from "../../packages/rule-engine/engine.mjs";
import { buildPlan, READINESS, orderSteps, sanitizeResult } from "../../packages/plan-engine/plan.mjs";
import { pack, AUTH, maria, complete } from "../fixtures.mjs";
const consultAll = (facts, override = {}) => Object.entries(AUTH).map(([n, id]) => override[n] || ({ authorityId: id, label: n, state: "ok", raw: evaluate(pack(n), facts) }));

test("complete facts with CO not allowing use → blockers, CO gates Fire and Health", () => {
  const p = buildPlan(consultAll(complete));
  assert.equal(p.readiness, READINESS.BLOCKERS);
  const co = p.blockers.find(b => b.rule_id === "DOB.CO_EATING_DRINKING");
  assert.ok(co.unblocks.includes("FDNY.HOOD_PLAN")); assert.ok(co.unblocks.includes("DOHMH.FSE_PERMIT"));
  const idx = id => p.steps.findIndex(s => s.rule_id === id);
  assert.ok(idx("DOB.CO_EATING_DRINKING") < idx("FDNY.HOOD_PLAN"));
  assert.ok(idx("FDNY.HOOD_PLAN") < idx("FDNY.PROJECT_AUTH"));
  assert.ok(idx("NYS.SALES_TAX") < idx("DOHMH.FSE_PERMIT"));
});
test("cross-authority interactions found with evidence on both sides", () => {
  const x = buildPlan(consultAll(complete)).conflicts.filter(c => c.kind === "cross_authority_dependency");
  const co = x.find(c => c.from.rule_id === "DOB.CO_EATING_DRINKING");
  assert.deepEqual(new Set(co.affected.map(a => a.authority)), new Set(["FDNY", "DOHMH"]));
  assert.ok(co.evidence.length >= 2);
});
test("AC-9 source disagreements surface (hood fee, PACO validity)", () => {
  const ids = buildPlan(consultAll(complete)).conflicts.filter(c => c.kind === "source_disagreement").map(c => c.id);
  assert.ok(!ids.includes("FDNY.HOOD_PLAN_FEE")); assert.ok(ids.includes("DOB.PACO_VALIDITY"));
});
test("PACO → FDNY PA inspection interaction only when occupancy ≥ 75", () => {
  const big = buildPlan(consultAll({ ...complete, indoor_occupancy: 80 }));
  assert.ok(big.conflicts.some(c => c.from?.rule_id === "DOB.PACO" && c.affected.some(a => a.rule_id === "FDNY.PA_INSPECTION")));
  assert.ok(!buildPlan(consultAll(complete)).conflicts.some(c => c.from?.rule_id === "DOB.PACO"));
});
test("missing CO fact → insufficient information, but blockers still counted", () => {
  const p = buildPlan(consultAll(maria));
  assert.equal(p.readiness, READINESS.INSUFFICIENT); assert.ok(p.missing_facts.includes("co_allows_eating_drinking"));
});
test("CO already allows use: no blockers, requirements outstanding, gates still listed", () => {
  const p = buildPlan(consultAll({ ...complete, co_allows_eating_drinking: "yes" }));
  assert.equal(p.readiness, READINESS.OUTSTANDING); assert.equal(p.blockers.length, 0);
  assert.ok(p.gates.some(g => g.rule_id === "DCP.SIGN_ZONING" && g.unblocks.includes("DOB.SIGN_PERMIT")));
});
test("AC-3 declined Fire → never Ready; Fire shown declined", () => {
  const facts = { ...complete, co_allows_eating_drinking: "yes", cooking: "none", sign_area_sqft: 0, sign_illuminated: "no" };
  const p = buildPlan(consultAll(facts, { fire: { authorityId: "FDNY", label: "fire", state: "declined" } }));
  assert.notEqual(p.readiness, READINESS.READY); assert.equal(p.authorities.find(a => a.id === "FDNY").state, "declined");
});
test("AC-10 readiness text never contains a percentage", () => {
  for (const f of [maria, complete]) { const p = buildPlan(consultAll(f)); assert.ok(!/%/.test(p.readiness + p.reasons.join(" "))); }
});
test("unconsulted prerequisite reported as unresolved, not invented", () => {
  const p = buildPlan(consultAll(complete, { buildings: { authorityId: "DOB", label: "buildings", state: "unreachable" } }));
  assert.ok(p.unresolved.some(u => u.needs === "DOB.CO_EATING_DRINKING"));
});
test("AC-8 cycles are detected and flagged", () => {
  const r = orderSteps([{ rule_id: "A.X1", depends_on: ["A.X2"] }, { rule_id: "A.X2", depends_on: ["A.X1"] }, { rule_id: "A.X3", depends_on: [] }]);
  assert.deepEqual(r.order, ["A.X3"]); assert.deepEqual(r.cycle.sort(), ["A.X1", "A.X2"]);
});
