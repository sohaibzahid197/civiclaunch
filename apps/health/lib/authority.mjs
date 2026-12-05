// The Food safety desk page object. Page, site actions and bridge all call these methods.
import { evaluate, policySources, FACTS_SCHEMA, validateRulePack } from "./engine.mjs";
import PACK from "./rulepack.mjs";
validateRulePack(PACK);
export class Authority {
  static PACK = PACK;
  static FACTS_SCHEMA = FACTS_SCHEMA;
  /** Evaluate a café proposal against this desk's own rules. Read-only. */
  static evaluateCafeProposal(args) {
    const { facts } = args || {};
    return evaluate(PACK, facts || {});
  }
  /** List the official sources behind this desk's rules. Read-only. */
  static getPolicySources() { return policySources(PACK); }
}
