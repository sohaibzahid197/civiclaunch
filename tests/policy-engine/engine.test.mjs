import test from "node:test"; import assert from "node:assert/strict";
import { evaluate, evalCondition, validateFacts, validateRulePack, policySources } from "../../packages/rule-engine/engine.mjs";
import { pack, maria, complete } from "../fixtures.mjs";
const find = (r, id) => r.findings.find(f => f.rule_id === id);

test("all four rule packs validate", () => { for (const n of ["zoning","buildings","fire","health"]) assert.ok(validateRulePack(pack(n))); });
test("AC-4 grease cooking → FDNY hood plan applies, depends on DOB CO, cites official source", () => {
  const f = find(evaluate(pack("fire"), maria), "FDNY.HOOD_PLAN");
  assert.equal(f.status, "APPLIES"); assert.deepEqual(f.depends_on, ["DOB.CO_EATING_DRINKING"]);
  assert.ok(f.evidence.every(e => e.url.startsWith("https://")));
});
test("no-exhaust cooking → cooking permit not applicable", () => {
  assert.equal(find(evaluate(pack("fire"), { ...maria, cooking: "no_exhaust" }), "FDNY.COOKING_PERMIT").status, "NOT_APPLICABLE");
});
test("AC-5 unknown occupancy → PACO NEEDS_INFO, never NOT_APPLICABLE", () => {
  const { indoor_occupancy, outdoor_occupancy, ...rest } = maria;
  const f = find(evaluate(pack("buildings"), rest), "DOB.PACO");
  assert.equal(f.status, "NEEDS_INFO"); assert.ok(f.missing_facts.includes("indoor_occupancy"));
});
test("AC-6 PACO boundary 74/75 indoor, 199/200 outdoor", () => {
  const s = (i, o) => find(evaluate(pack("buildings"), { ...maria, indoor_occupancy: i, outdoor_occupancy: o }), "DOB.PACO").status;
  assert.equal(s(74, 0), "NOT_APPLICABLE"); assert.equal(s(75, 0), "APPLIES");
  assert.equal(s(0, 199), "NOT_APPLICABLE"); assert.equal(s(0, 200), "APPLIES");
});
test("sign permit: 5.9 sqft unlit exempt; 6 sqft or lit requires permit", () => {
  const s = (a, l) => find(evaluate(pack("buildings"), { ...maria, sign_area_sqft: a, sign_illuminated: l }), "DOB.SIGN_PERMIT").status;
  assert.equal(s(5.9, "no"), "NOT_APPLICABLE"); assert.equal(s(6, "no"), "APPLIES"); assert.equal(s(2, "yes"), "APPLIES");
});
test("CO confirmed → CO rule satisfied (NOT_APPLICABLE)", () => {
  assert.equal(find(evaluate(pack("buildings"), { ...maria, co_allows_eating_drinking: "yes" }), "DOB.CO_EATING_DRINKING").status, "NOT_APPLICABLE");
});
test("UNKNOWN rules are never evaluated as fact", () => {
  assert.equal(find(evaluate(pack("health"), complete), "DOHMH.PLAN_REVIEW").status, "UNKNOWN");
  assert.equal(find(evaluate(pack("buildings"), complete), "DOB.CHANGE_OF_USE_FILING").status, "UNKNOWN");
});
test("NFR-7 deterministic", () => {
  const now = new Date("2027-01-01T00:00:00Z");
  assert.deepEqual(evaluate(pack("fire"), maria, { now }), evaluate(pack("fire"), maria, { now }));
});
test("facts: unknown fields and PII-like fields rejected", () => {
  assert.equal(validateFacts({ owner_name: "Maria" }).ok, false);
  assert.equal(validateFacts({ street_address: "1 Main St" }).ok, false);
  assert.equal(evaluate(pack("fire"), { email: "a@b.c" }).ok, false);
});
test("facts: type and range validation", () => {
  assert.equal(validateFacts({ indoor_occupancy: -1 }).ok, false);
  assert.equal(validateFacts({ indoor_occupancy: 2.5 }).ok, false);
  assert.equal(validateFacts({ cooking: "deep_fry" }).ok, false);
  assert.equal(validateFacts({ zoning_district: "<script>" }).ok, false);
  assert.deepEqual(validateFacts({ zoning_district: "c1-3" }).facts, { zoning_district: "C1-3" });
});
test("tri-state logic", () => {
  assert.equal(evalCondition({ any: [{ fact: "a", op: "eq", value: 1 }, { fact: "b", op: "eq", value: 1 }] }, { a: 1 }), true);
  assert.equal(evalCondition({ all: [{ fact: "a", op: "eq", value: 1 }, { fact: "b", op: "eq", value: 1 }] }, { a: 1 }), null);
  assert.equal(evalCondition({ all: [{ fact: "a", op: "eq", value: 2 }, { fact: "b", op: "eq", value: 1 }] }, { a: 1 }), false);
  assert.throws(() => evalCondition({ fact: "a", op: "regex", value: "x" }, { a: 1 }));
});
test("AC-7 pack without official evidence is rejected", () => {
  const bad = structuredClone(pack("fire")); bad.rules[0].evidence[0].url = "https://example.com/x";
  assert.throws(() => validateRulePack(bad), /official/);
  const none = structuredClone(pack("fire")); none.rules[0].evidence = [];
  assert.throws(() => validateRulePack(none), /no evidence/);
});
test("policy sources list is deduplicated", () => {
  const s = policySources(pack("buildings")); assert.ok(s.sources.length >= 4);
  assert.equal(new Set(s.sources.map(x => x.url + x.section)).size, s.sources.length);
});
test("FACTS_SCHEMA passes the reference runtime's action schema checker", async () => {
  const { checkSchema } = await import("../../research/sources/agentic-web/skills/agentify-website/runtime/actions.js");
  const { FACTS_SCHEMA } = await import("../../packages/rule-engine/engine.mjs");
  assert.doesNotThrow(() => checkSchema({ type: "object", additionalProperties: false, required: ["facts"], properties: { facts: FACTS_SCHEMA } }));
});
