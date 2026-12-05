// Registers the Fire safety desk's read-only operations with the agent runtime.
import { Authority } from "./lib/authority.mjs";
export function registerActions(actions) {
  actions.register({
      name: "evaluate_cafe_proposal",
      description: "Evaluate a proposed small café in New York City against the Fire safety desk's own published rules. Pass only the facts you know; leave unknown ones out (they come back as NEEDS_INFO). Returns each rule's status (APPLIES, NOT_APPLICABLE, NEEDS_INFO, UNKNOWN), why, fees, documents, prerequisites (depends_on) and official source links. Changes nothing. Never treat the result as an approval.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["facts"],
        properties: { facts: Authority.FACTS_SCHEMA },
      },
      execute: args => Authority.evaluateCafeProposal(args),
    });
  actions.register({
      name: "get_policy_sources",
      description: "List the official public sources (organisation, document, URL, section, date verified, confidence, limitations) behind the Fire safety desk's rules. Changes nothing.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => Authority.getPolicySources(),
    });
}
