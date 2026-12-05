// The read this planner shares with other agent sites: which authority desks it uses.
import { AUTHORITIES } from "../lib/config.mjs";
export function registerActions(actions) {
  actions.register({
    name: "list_authorities",
    description: "List the four CivicLaunch authority desks (zoning, buildings, fire, food safety) with their network URLs, so another agent site can ask them directly. Changes nothing.",
    effect: "read", availability: "bridge", callerOrigins: ["*"],
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({ ok: true, authorities: AUTHORITIES.map(({ id, label, network_url, page }) => ({ id, label, network_url, page })) }),
  });
}
