# Judging Criteria (verified — see official-rules.md for source URLs)

**Stage 1 — pass/fail:** does the site meet the spec? Office-hour Q&A: an automated script does first filtering.
**Stage 2 — four equally weighted criteria** (official wording, rules §11):

| Criterion | Official question | CivicLaunch plan to score |
|---|---|---|
| Technological Implementation | "How well is the project built, and how effectively does it use the open agentic web specification?" | 5 conforming origins (planner + 4 authorities), reference runtime with one small, documented change (chat links, `scripts/patch-runtime.mjs`), deterministic rules executed on each authority's own origin via bridge reads, official checks green, automated test suite |
| Design | "Does the project deliver a complete, coherent product experience not just a technical proof of concept?" | One polished journey: intake → consent → live authority panel → readiness dashboard, dependency map, evidence drawer, action plan; mobile-tested |
| Potential Impact | "...credible, specific case for solving a real problem for a real audience...? ...any tools or services the Entrant built and shared with the community?" | Real city, real cited rules; open-source rule-pack format + reusable "authority site" template + dependency/conflict engine shared on GitHub and the community list |
| Quality of the Idea | "Is this a creative, non-obvious use of an open agentic website and does the team show genuine understanding of the problem space?" | Authorities each own & publish their own rules; cross-authority dependency/conflict detection only possible when authorities are peers; honest UNKNOWN handling |

Tie-break: criteria in the order above, then judge vote.
Q&A guidance: usefulness valued most; judges read submission text first; "show a problem agents solve that the plain site can't".
Judges: Babak Hodjat (Cognizant), Ramesh Raskar (MIT / NANDA), Risto Miikkulainen (UT Austin).
