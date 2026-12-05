// Registers the CivicLaunch planner's operations with the agent runtime. Business rules live in app.js (App.page).
import { App } from "./app.js";
import { AUTHORITIES } from "./lib/config.mjs";
export function registerActions(actions) {
  actions.register({
    name: "get_current_plan",
    description: "Read the visitor's current CivicLaunch plan: café facts, readiness, ordered steps with authority, status, prerequisites, fees, documents and source links, blockers, cross-authority interactions, source conflicts, unverified questions and missing facts. Changes nothing. Call it before answering about the plan.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => App.page.getCurrentPlan(),
  });
  actions.register({
    name: "list_authorities",
    description: "List the four authority desks this planner uses, with their pages and network URLs. Changes nothing.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({ ok: true, authorities: AUTHORITIES.map(({ id, label, network_url, page }) => ({ id, label, network_url, page })) }),
  });
  actions.register({
    name: "draft_clarification_request",
    description: "SIMULATION. Save, in this browser only, a clarification question addressed to one authority about a rule or conflict in the plan. Nothing is sent to any agency. Use rule ids and authority ids from website_get_current_plan. Never include names, emails, phone numbers or addresses. The visitor confirms in a dialog.",
    effect: "irreversible",
    inputSchema: { type: "object", additionalProperties: false, required: ["authority", "question"], properties: {
      authority: { type: "string", enum: ["DCP", "DOB", "FDNY", "DOHMH", "NYS"], description: "Authority id." },
      rule_id: { type: "string", maxLength: 60, description: "Rule id from the plan, if the question is about one." },
      question: { type: "string", minLength: 10, maxLength: 600, description: "The question, without personal details." } } },
    execute: args => App.page.draftClarification(args),
  });
}
