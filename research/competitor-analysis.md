# Competitor Analysis

Full inventory: `existing-submissions.md` (79 community-listed sites + ~208 GitHub repos; Devpost gallery not yet public as of 2026-12-05).

## Closest overlaps
| Project | Overlap | How CivicLaunch must differ |
|---|---|---|
| **Ankommen** (arrival desk + 4 authority guide sites, Germany) | Same topology: one site per authority + planner ordering steps | Ankommen *quotes and orders*; CivicLaunch *evaluates a specific proposal* with deterministic rules run on each authority's origin, then detects **cross-authority dependencies and conflicts** and blockers. Different audience (business owner vs immigrant). |
| **CommonTable** (4 party desks, sovereign debt) | Checks a proposal against each party's published conditions | One term vs a whole multi-permit plan; we add dependency graph + ordered critical path. |
| federated-town-hall, Maple Ward | Multi-site municipal networks | Those are info desks/comparison; no permit-readiness evaluation. |
| Haqdaar / Patrata | Eligibility across government desks, data minimisation | Individuals' welfare schemes vs business regulation; we borrow nothing but the privacy idea. |
| Second Helping, Lantern Lane, OpenRFQ | "Code decides, model explains", multi-origin, keyless path | Set the quality bar: keyless deterministic path, consent per origin, code-verified results. We must match this bar. |

## Patterns the strongest entries share (bar to meet)
1. Several real origins calling each other after consent cards.
2. Deterministic code decides; LLM only explains.
3. Works with **no AI key** for the core result.
4. Source link on every fact.
5. Peers are callable by others (bridge shares reads with `"*"`).
6. Something shared back to the community (validator, template, library).
