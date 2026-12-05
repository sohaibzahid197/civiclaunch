// Keyless consultation of authority desks through their published action bridges.
// Spec §3.2 consent: before EACH contact with a third-party origin, identify the origin and
// purpose and obtain approval. A remembered approval is scoped to that origin for this page
// session only (spec §5). Nothing is fetched from an authority before approval.
import { ActionBridgeClient } from "../runtime/action-transport.js";

const remembered = new Set(); // origins the visitor chose to trust for this page session
export const consentLog = []; // shown in the inspector panel

export function rememberedOrigins() { return [...remembered]; }
export function forgetConsents() { remembered.clear(); }

/** Record and resolve a consent decision. `ask` renders the card and resolves "allow" | "always" | "decline". */
export async function requestConsent(authority, request, ask) {
  const entry = { time: new Date().toISOString(), origin: authority.origin, label: authority.label, purpose: request.purpose, data: request.data };
  if (remembered.has(authority.origin)) { consentLog.push({ ...entry, decision: "allow (remembered for this visit)" }); return "allow"; }
  const decision = await ask(authority, request);
  if (decision === "always") remembered.add(authority.origin);
  consentLog.push({ ...entry, decision });
  return decision === "decline" ? "decline" : "allow";
}

/**
 * Ask one authority's own code to evaluate the facts, on the authority's origin.
 * Returns { state: "ok"|"unreachable", raw?, reason?, ms }.
 */
export async function consultAuthority(authority, facts, { timeoutMs = 12000, requestId, retries = 2 } = {}) {
  // Retries cover dropped connections only, for the same approved request to the same origin.
  // A desk that answers but lacks the read action is reported at once, never retried.
  const started = performance.now();
  const id = requestId || crypto.randomUUID();
  let last;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt) await new Promise(r => setTimeout(r, 700 * attempt));
    last = await attemptOnce(authority, facts, { timeoutMs, requestId: id });
    if (last.state === "ok" || last.final) break;
  }
  const { final, ...out } = last;
  return { ...out, ms: Math.round(performance.now() - started) };
}

async function attemptOnce(authority, facts, { timeoutMs, requestId }) {
  const started = performance.now();
  const client = new ActionBridgeClient(authority.bridge, authority.label);
  let timer;
  try {
    const work = (async () => {
      await client.connect(false); // hidden frame only; never opens a popup for a read
      const catalog = await client.request("catalog");
      if (!Array.isArray(catalog) || !catalog.some(a => a.name === "evaluate_cafe_proposal" && a.effect === "read")) {
        throw Object.assign(new Error("This desk does not share a read-only evaluate_cafe_proposal action."), { final: true });
      }
      return client.request("execute", { name: "evaluate_cafe_proposal", args: { facts }, requestId });
    })();
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`No answer within ${timeoutMs / 1000} s.`)), timeoutMs); });
    const raw = await Promise.race([work, timeout]);
    return { state: "ok", raw, ms: Math.round(performance.now() - started) };
  } catch (error) {
    return { state: "unreachable", final: error?.final === true, reason: String(error?.message || error), ms: Math.round(performance.now() - started) };
  } finally { clearTimeout(timer); client.dispose(); }
}
