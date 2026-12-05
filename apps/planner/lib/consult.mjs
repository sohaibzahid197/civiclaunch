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
export async function consultAuthority(authority, facts, { timeoutMs = 20000, requestId } = {}) {
  const started = performance.now();
  const client = new ActionBridgeClient(authority.bridge, authority.label);
  let timer;
  try {
    const work = (async () => {
      await client.connect(false); // hidden frame only; never opens a popup for a read
      const catalog = await client.request("catalog");
      if (!Array.isArray(catalog) || !catalog.some(a => a.name === "evaluate_cafe_proposal" && a.effect === "read")) {
        throw new Error("This desk does not share a read-only evaluate_cafe_proposal action.");
      }
      return client.request("execute", { name: "evaluate_cafe_proposal", args: { facts }, requestId: requestId || crypto.randomUUID() });
    })();
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`No answer within ${timeoutMs / 1000} s.`)), timeoutMs); });
    const raw = await Promise.race([work, timeout]);
    return { state: "ok", raw, ms: Math.round(performance.now() - started) };
  } catch (error) {
    return { state: "unreachable", reason: String(error?.message || error), ms: Math.round(performance.now() - started) };
  } finally { clearTimeout(timer); client.dispose(); }
}
