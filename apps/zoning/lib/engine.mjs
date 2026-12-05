// CivicLaunch rule engine — deterministic, dependency-free, runs in browsers and Node.
// An authority site runs this on its own origin against its own rule pack.
// The LLM never calls into rule logic; it only reads the structured result.

export const ENGINE_VERSION = "1.0.0";

export const STATUS = Object.freeze({
  APPLIES: "APPLIES",
  NOT_APPLICABLE: "NOT_APPLICABLE",
  NEEDS_INFO: "NEEDS_INFO",
  UNKNOWN: "UNKNOWN", // the rule itself is unverified; never evaluated as fact
});

const UNKNOWN_VALUES = new Set([undefined, null, "", "unknown"]);
const OFFICIAL_HOSTS = [/(^|\.)nyc\.gov$/, /(^|\.)cityofnewyork\.us$/, /(^|\.)ny\.gov$/];

// ---- Facts --------------------------------------------------------------

/** The only fields a planner may send to an authority. No names, emails or street addresses. */
export const FACTS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    business_type: { type: "string", enum: ["cafe"] },
    borough: { type: "string", enum: ["manhattan", "brooklyn", "queens", "bronx", "staten_island", "unknown"] },
    zoning_district: { type: "string", maxLength: 12, "x-pattern": "^([A-Za-z0-9.\\-/]{1,12}|unknown)$" },
    co_allows_eating_drinking: { type: "string", enum: ["yes", "no", "unknown"] },
    renovation: { type: "string", enum: ["none", "cosmetic", "alteration", "change_of_use", "unknown"] },
    cooking: { type: "string", enum: ["none", "no_exhaust", "grease_producing", "unknown"] },
    indoor_occupancy: { type: "integer", minimum: 0, maximum: 5000 },
    outdoor_occupancy: { type: "integer", minimum: 0, maximum: 5000 },
    sign_area_sqft: { type: "number", minimum: 0, maximum: 2000 },
    sign_illuminated: { type: "string", enum: ["yes", "no", "unknown"] },
    sign_projects_beyond_building_line: { type: "string", enum: ["yes", "no", "unknown"] },
    has_entertainment: { type: "string", enum: ["yes", "no", "unknown"] },
    frozen_desserts: { type: "string", enum: ["yes", "no", "unknown"] },
  },
};

/** Validate and normalise facts. Unknown keys are rejected, never silently forwarded. */
export function validateFacts(input) {
  const errors = [];
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: ["facts must be an object"] };
  const out = {};
  for (const [key, value] of Object.entries(input)) {
    const spec = FACTS_SCHEMA.properties[key];
    if (!spec) { errors.push(`unknown field: ${key}`); continue; }
    if (value === null || value === undefined) continue;
    if (spec.type === "string") {
      if (typeof value !== "string") { errors.push(`${key} must be a string`); continue; }
      if (spec.enum && !spec.enum.includes(value)) { errors.push(`${key} must be one of ${spec.enum.join(", ")}`); continue; }
      if (spec["x-pattern"] && !new RegExp(spec["x-pattern"]).test(value)) { errors.push(`${key} has an invalid format`); continue; }
      out[key] = spec.enum ? value : value.toUpperCase() === "UNKNOWN" ? "unknown" : value.toUpperCase();
    } else {
      const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
      if (typeof n !== "number" || !Number.isFinite(n)) { errors.push(`${key} must be a number`); continue; }
      if (spec.type === "integer" && !Number.isInteger(n)) { errors.push(`${key} must be a whole number`); continue; }
      if (n < spec.minimum || n > spec.maximum) { errors.push(`${key} must be between ${spec.minimum} and ${spec.maximum}`); continue; }
      out[key] = n;
    }
  }
  return errors.length ? { ok: false, errors } : { ok: true, facts: out };
}

// ---- Conditions (tri-state logic) ---------------------------------------
// Condition grammar:
//   {all:[c...]} | {any:[c...]} | {not:c} | {always:true}
//   {fact:"name", op:"eq"|"ne"|"in"|"gte"|"lt"|"truthy", value}
// Evaluates to true | false | null (null = a needed fact is unknown).

export function evalCondition(cond, facts, missing = new Set()) {
  if (!cond || typeof cond !== "object") throw new Error("invalid condition");
  if (cond.always === true) return true;
  if (Array.isArray(cond.all)) {
    let unknown = false;
    for (const c of cond.all) { const r = evalCondition(c, facts, missing); if (r === false) return false; if (r === null) unknown = true; }
    return unknown ? null : true;
  }
  if (Array.isArray(cond.any)) {
    let unknown = false;
    for (const c of cond.any) { const r = evalCondition(c, facts, missing); if (r === true) return true; if (r === null) unknown = true; }
    return unknown ? null : false;
  }
  if (cond.not) { const r = evalCondition(cond.not, facts, missing); return r === null ? null : !r; }
  if (typeof cond.fact === "string") {
    const v = facts[cond.fact];
    if (UNKNOWN_VALUES.has(v)) { missing.add(cond.fact); return null; }
    switch (cond.op) {
      case "eq": return v === cond.value;
      case "ne": return v !== cond.value;
      case "in": return Array.isArray(cond.value) && cond.value.includes(v);
      case "gte": return typeof v === "number" && v >= cond.value;
      case "lt": return typeof v === "number" && v < cond.value;
      default: throw new Error(`unsupported operator: ${cond.op}`);
    }
  }
  throw new Error("invalid condition");
}

// ---- Rule pack validation -----------------------------------------------

export function isOfficialUrl(url) {
  try { const u = new URL(url); return u.protocol === "https:" && OFFICIAL_HOSTS.some(re => re.test(u.hostname)); }
  catch { return false; }
}

/** Throws on any rule without verifiable evidence. A rule pack that fails is never served. */
export function validateRulePack(pack) {
  const problems = [];
  if (!pack?.authority?.id) problems.push("authority.id missing");
  if (!Array.isArray(pack?.rules) || !pack.rules.length) problems.push("rules missing");
  const ids = new Set();
  for (const r of pack?.rules || []) {
    if (!r.id || ids.has(r.id)) problems.push(`duplicate or missing id: ${r.id}`);
    ids.add(r.id);
    if (!r.title) problems.push(`${r.id}: title missing`);
    if (r.confidence !== "UNKNOWN") {
      try { evalCondition(r.condition, {}); } catch (e) { problems.push(`${r.id}: ${e.message}`); }
    }
    if (!Array.isArray(r.evidence) || !r.evidence.length) problems.push(`${r.id}: no evidence`);
    for (const ev of r.evidence || []) {
      for (const k of ["org", "title", "url", "verified", "confidence"]) if (!ev[k]) problems.push(`${r.id}: evidence.${k} missing`);
      if (ev.url && !isOfficialUrl(ev.url)) problems.push(`${r.id}: evidence url not an official https source: ${ev.url}`);
      if (ev.quote && ev.quote.split(/\s+/).length > 25) problems.push(`${r.id}: quote over 25 words`);
    }
  }
  if (problems.length) throw new Error(`Invalid rule pack ${pack?.authority?.id}: ${problems.join("; ")}`);
  return true;
}

// ---- Evaluation ---------------------------------------------------------

/**
 * Evaluate a café proposal against one authority's rule pack.
 * Pure function: same facts + same pack → same result (except evaluated_at).
 */
export function evaluate(pack, rawFacts, { now = new Date() } = {}) {
  validateRulePack(pack);
  const v = validateFacts(rawFacts);
  if (!v.ok) return { ok: false, reason: `Invalid facts: ${v.errors.join("; ")}` };
  const facts = v.facts;
  const findings = pack.rules.map(rule => {
    const missing = new Set();
    let status;
    if (rule.confidence === "UNKNOWN") status = STATUS.UNKNOWN;
    else {
      const r = evalCondition(rule.condition, facts, missing);
      status = r === true ? STATUS.APPLIES : r === false ? STATUS.NOT_APPLICABLE : STATUS.NEEDS_INFO;
    }
    return {
      rule_id: rule.id,
      authority: pack.authority.id,
      title: rule.title,
      status,
      summary: rule.summary,
      why: status === STATUS.APPLIES ? rule.applies_because || rule.summary
        : status === STATUS.NOT_APPLICABLE ? rule.not_applicable_because || "Your facts do not meet this rule's conditions."
        : status === STATUS.NEEDS_INFO ? `Needs: ${[...missing].join(", ")}`
        : "This rule could not be verified from official sources; treat as an open question.",
      missing_facts: [...missing],
      blocking: !!rule.blocking,
      documents: status === STATUS.APPLIES ? rule.documents || [] : [],
      fees: status === STATUS.APPLIES ? rule.fees || [] : [],
      depends_on: rule.depends_on || [],
      affects: rule.affects || [],
      next_action: rule.next_action || "",
      confidence: rule.confidence,
      evidence: rule.evidence,
    };
  });
  return {
    ok: true,
    authority: pack.authority,
    rulepack_version: pack.version,
    rulepack_verified: pack.verified,
    engine_version: ENGINE_VERSION,
    evaluated_at: now.toISOString(),
    facts_received: facts,
    findings,
    source_conflicts: pack.source_conflicts || [],
    disclaimer: "Unofficial demonstration built from public sources. Not legal advice, not a permit, not an approval.",
  };
}

/** Public policy sources of a pack, for the evidence explorer. */
export function policySources(pack) {
  validateRulePack(pack);
  const seen = new Map();
  for (const r of pack.rules) for (const ev of r.evidence) {
    const key = `${ev.url}#${ev.section || ""}`;
    if (!seen.has(key)) seen.set(key, { ...ev, rules: [] });
    seen.get(key).rules.push(r.id);
  }
  return { ok: true, authority: pack.authority, rulepack_version: pack.version, sources: [...seen.values()] };
}
