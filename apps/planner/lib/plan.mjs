// CivicLaunch plan engine — runs on the planner origin.
// Input: untrusted AuthorityResult objects returned by authority sites.
// Output: a deterministic launch-readiness plan. No LLM involved.

export const READINESS = Object.freeze({
  READY: "Ready for further application steps",
  OUTSTANDING: "Requirements outstanding",
  BLOCKERS: "Important blockers identified",
  INSUFFICIENT: "Insufficient information",
});

const STATUSES = new Set(["APPLIES", "NOT_APPLICABLE", "NEEDS_INFO", "UNKNOWN"]);
const ID_RE = /^[A-Z]{2,6}\.[A-Z0-9_]{2,40}$/;
const OFFICIAL = [/(^|\.)nyc\.gov$/, /(^|\.)cityofnewyork\.us$/, /(^|\.)ny\.gov$/];
const str = (v, max = 600) => (typeof v === "string" ? v.slice(0, max) : "");
const strList = (v, max = 20) => (Array.isArray(v) ? v.filter(x => typeof x === "string").slice(0, max).map(x => x.slice(0, 300)) : []);

export function safeUrl(url) {
  try { const u = new URL(url); return u.protocol === "https:" && OFFICIAL.some(re => re.test(u.hostname)) ? u.href : null; }
  catch { return null; }
}

/**
 * Validate one authority's result. Anything malformed is dropped, never trusted.
 * Returns { ok, result, warnings }.
 */
export function sanitizeResult(raw, expectedAuthorityId) {
  const warnings = [];
  if (!raw || typeof raw !== "object" || raw.ok !== true || !Array.isArray(raw.findings)) {
    return { ok: false, reason: str(raw?.reason) || "Malformed authority result", warnings };
  }
  const authorityId = str(raw.authority?.id, 10);
  if (expectedAuthorityId && authorityId !== expectedAuthorityId) {
    return { ok: false, reason: `Result claims to be from ${authorityId || "nobody"}, expected ${expectedAuthorityId}`, warnings };
  }
  const findings = [];
  for (const f of raw.findings.slice(0, 50)) {
    if (!f || !ID_RE.test(f.rule_id) || !STATUSES.has(f.status)) { warnings.push(`Dropped malformed finding ${str(f?.rule_id, 40)}`); continue; }
    const evidence = (Array.isArray(f.evidence) ? f.evidence : []).slice(0, 5).map(e => ({
      org: str(e?.org, 200), title: str(e?.title, 200), url: safeUrl(e?.url), raw_url: str(e?.url, 300),
      section: str(e?.section, 200), verified: str(e?.verified, 20), confidence: str(e?.confidence, 20),
      limitation: str(e?.limitation, 400), quote: str(e?.quote, 300),
    }));
    if (f.status !== "UNKNOWN" && !evidence.some(e => e.url)) { warnings.push(`Dropped ${f.rule_id}: no official evidence`); continue; }
    findings.push({
      rule_id: f.rule_id, authority: authorityId, title: str(f.title, 200), status: f.status,
      summary: str(f.summary), why: str(f.why), missing_facts: strList(f.missing_facts),
      blocking: f.blocking === true, documents: strList(f.documents), fees: strList(f.fees),
      depends_on: strList(f.depends_on).filter(id => ID_RE.test(id)),
      affects: strList(f.affects).filter(id => ID_RE.test(id)),
      next_action: str(f.next_action), confidence: str(f.confidence, 20), evidence,
    });
  }
  const source_conflicts = (Array.isArray(raw.source_conflicts) ? raw.source_conflicts : []).slice(0, 10).map(c => ({
    id: str(c?.id, 60), title: str(c?.title, 200), rule_ids: strList(c?.rule_ids),
    values: (Array.isArray(c?.values) ? c.values : []).slice(0, 5).map(v => ({ value: str(v?.value, 80), note: str(v?.note, 200) })),
    evidence: (Array.isArray(c?.evidence) ? c.evidence : []).slice(0, 4).map(e => ({ title: str(e?.title, 200), url: safeUrl(e?.url), section: str(e?.section, 200) })),
    resolution: str(c?.resolution, 300),
  })).filter(c => c.id && c.values.length >= 2);
  return {
    ok: true, warnings,
    result: {
      authority: { id: authorityId, name: str(raw.authority?.name, 80), full_name: str(raw.authority?.full_name, 200) },
      rulepack_version: str(raw.rulepack_version, 20), rulepack_verified: str(raw.rulepack_verified, 20),
      evaluated_at: str(raw.evaluated_at, 40), findings, source_conflicts,
    },
  };
}

/** Kahn topological sort over active findings. Cycles are reported, not hidden. */
export function orderSteps(nodes) {
  const ids = new Set(nodes.map(n => n.rule_id));
  const indeg = new Map(nodes.map(n => [n.rule_id, 0]));
  const out = new Map(nodes.map(n => [n.rule_id, []]));
  for (const n of nodes) for (const d of n.depends_on) if (ids.has(d)) { indeg.set(n.rule_id, indeg.get(n.rule_id) + 1); out.get(d).push(n.rule_id); }
  const rank = id => nodes.findIndex(n => n.rule_id === id);
  const queue = nodes.filter(n => indeg.get(n.rule_id) === 0).map(n => n.rule_id).sort((a, b) => rank(a) - rank(b));
  const order = [];
  while (queue.length) {
    const id = queue.shift(); order.push(id);
    for (const m of out.get(id)) { indeg.set(m, indeg.get(m) - 1); if (indeg.get(m) === 0) queue.push(m); }
    queue.sort((a, b) => rank(a) - rank(b));
  }
  const cycle = nodes.map(n => n.rule_id).filter(id => !order.includes(id));
  return { order, cycle };
}

/**
 * Build the plan.
 * @param consults Array of { authorityId, label, state: "ok"|"declined"|"unreachable"|"invalid", raw?, reason? }
 */
export function buildPlan(consults) {
  const authorities = [];
  const all = [];
  const conflicts = [];
  const warnings = [];
  for (const c of consults) {
    if (c.state !== "ok") { authorities.push({ id: c.authorityId, label: c.label, state: c.state, reason: c.reason || "", findings: [] }); continue; }
    const s = sanitizeResult(c.raw, c.authorityId);
    warnings.push(...s.warnings);
    if (!s.ok) { authorities.push({ id: c.authorityId, label: c.label, state: "invalid", reason: s.reason, findings: [] }); continue; }
    authorities.push({ id: c.authorityId, label: c.label, state: "ok", ...s.result });
    all.push(...s.result.findings);
    for (const sc of s.result.source_conflicts) conflicts.push({ kind: "source_disagreement", authority: c.authorityId, ...sc });
  }

  const byId = new Map(all.map(f => [f.rule_id, f]));
  const active = all.filter(f => f.status === "APPLIES" || f.status === "NEEDS_INFO");
  const satisfied = id => byId.get(id)?.status === "NOT_APPLICABLE";

  // Dependencies: an edge is real only if both ends were returned by consulted authorities.
  const edges = [];
  const unresolved = [];
  for (const f of all) for (const d of f.depends_on) {
    if (byId.has(d)) edges.push({ from: d, to: f.rule_id, cross: byId.get(d).authority !== f.authority, satisfied: satisfied(d) });
    else if (f.status === "APPLIES" || f.status === "NEEDS_INFO") unresolved.push({ rule_id: f.rule_id, needs: d, reason: "Prerequisite belongs to an authority that was not consulted or did not answer." });
  }
  const { order, cycle } = orderSteps(active);

  // Blockers: rules marked blocking that apply now (e.g. a CO that does not allow the use).
  const unblocksOf = id => edges.filter(e => e.from === id && !e.satisfied && active.some(a => a.rule_id === e.to)).map(e => e.to);
  const blockers = active.filter(f => f.blocking && f.status === "APPLIES")
    .map(f => ({ rule_id: f.rule_id, authority: f.authority, title: f.title, unblocks: unblocksOf(f.rule_id) }));
  // Gates: active steps that another department's active step waits for.
  const gates = active.filter(f => edges.some(e => e.from === f.rule_id && e.cross && !e.satisfied && active.some(a => a.rule_id === e.to)))
    .map(f => ({ rule_id: f.rule_id, authority: f.authority, title: f.title, unblocks: unblocksOf(f.rule_id) }));

  // Cross-authority interactions: a finding in one authority that triggers or gates another authority's rule.
  for (const f of active) {
    const touched = [...f.affects, ...edges.filter(e => e.from === f.rule_id && e.cross).map(e => e.to)];
    const others = [...new Set(touched)].filter(id => byId.has(id) && byId.get(id).authority !== f.authority && byId.get(id).status !== "NOT_APPLICABLE");
    if (others.length) conflicts.push({
      kind: "cross_authority_dependency", id: `X.${f.rule_id}`, title: f.title, from: { rule_id: f.rule_id, authority: f.authority },
      affected: others.map(id => ({ rule_id: id, authority: byId.get(id).authority, title: byId.get(id).title })),
      evidence: [...f.evidence, ...others.flatMap(id => byId.get(id).evidence)].filter(e => e.url).slice(0, 4),
      explanation: `${f.authority}'s requirement must be settled before ${[...new Set(others.map(id => byId.get(id).authority))].join(" and ")} can complete: ${others.map(id => byId.get(id).title).join("; ")}.`,
    });
  }

  const missingFacts = [...new Set(active.flatMap(f => f.missing_facts))];
  const unknownRules = all.filter(f => f.status === "UNKNOWN");
  const notConsulted = authorities.filter(a => a.state !== "ok");

  let readiness;
  const reasons = [];
  if (notConsulted.length === authorities.length) { readiness = READINESS.INSUFFICIENT; reasons.push("No authority was consulted."); }
  else if (missingFacts.length || notConsulted.length) {
    readiness = READINESS.INSUFFICIENT;
    if (missingFacts.length) reasons.push(`Missing information: ${missingFacts.join(", ")}.`);
    if (notConsulted.length) reasons.push(`Not consulted: ${notConsulted.map(a => a.label).join(", ")}.`);
    if (blockers.length) reasons.push(`${blockers.length} blocker(s) already identified.`);
  } else if (blockers.length) { readiness = READINESS.BLOCKERS; reasons.push(...blockers.map(b => `Blocker: ${b.title}${b.unblocks.length ? ` (holds up ${b.unblocks.length} later step${b.unblocks.length > 1 ? "s" : ""})` : ""}.`)); }
  else if (active.length) { readiness = READINESS.OUTSTANDING; reasons.push(`${active.length} requirement(s) to complete${gates.length ? `; ${gates.length} of them gate steps in another department` : ""}.`); }
  else { readiness = READINESS.READY; reasons.push("No outstanding requirements in the covered rules."); }
  if (unknownRules.length) reasons.push(`${unknownRules.length} question(s) could not be verified from official sources.`);
  if (cycle.length) reasons.push(`Circular dependency among: ${cycle.join(", ")}.`);

  const steps = [...order, ...cycle].map((id, i) => {
    const f = byId.get(id);
    return { n: i + 1, rule_id: id, authority: f.authority, title: f.title, status: f.status,
      next_action: f.next_action, documents: f.documents, fees: f.fees,
      waits_for: f.depends_on.filter(d => byId.has(d) && !satisfied(d)), in_cycle: cycle.includes(id),
      evidence: f.evidence.filter(e => e.url).slice(0, 2) };
  });

  return { readiness, reasons, authorities, findings: all, edges, steps, blockers, gates, conflicts, unresolved, missing_facts: missingFacts, unknown_rules: unknownRules.map(f => f.rule_id), warnings };
}
