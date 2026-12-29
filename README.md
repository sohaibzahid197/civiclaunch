# CivicLaunch

**One business idea. Multiple authorities. One clear path to opening.**

CivicLaunch helps someone planning a small café in New York City. Four independent *authority agent sites* — Zoning, Buildings, Fire safety, Food safety — each publish their own agent network and rule pack and evaluate the café plan with **their own code on their own origin**. The CivicLaunch planner asks each one only after the visitor agrees on a consent card, then computes (in code, not by an LLM) a launch-readiness plan: what applies, the blocker, cross-department gates, interactions and source conflicts, and an ordered action plan with an official source on every line.

**Why it matters:** in 2026 the city surveyed over 500 business owners, and they most often pointed to delays in opening and unclear requirements. In a 2016 Comptroller survey, about three in ten waited six months or more for their approvals. Sources and limits: [problem evidence](research/problem-evidence.md).

> Unofficial demonstration built from public NYC sources. Sohaib Zahid built the planner and all four desks; no city department runs, wrote or approved them. Not affiliated with the City of New York. Not legal advice. Never an approval.

Built for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) to the MVP Profile 0.3 spec, using the reference browser runtime from `cognizant-ai-labs/agentic-web` with one small, documented change (see [License](#license)).

## Run locally (Node ≥ 22, no npm install needed)
```bash
git clone --depth 1 https://github.com/cognizant-ai-labs/agentic-web research/sources/agentic-web   # reference runtime + official checks
npm run build     # rule packs → 5 sites, official build_network.mjs on each
npm run serve     # planner http://127.0.0.1:8090 · zoning :8091 · buildings [::1]:8092 · fire 127.0.0.1:8093 · health localhost:8094
npm test          # 32 unit / policy / security tests
npm run check     # official build_network.mjs --check on all five sites
```

## Layout
| Path | What |
|---|---|
| `rulepacks/build-packs.mjs` → `*.json` | The four authorities' cited rules (source of truth) |
| `packages/rule-engine/engine.mjs` | Deterministic tri-state rule engine (runs on each authority origin) |
| `packages/plan-engine/plan.mjs` | Planner-side validation, dependency ordering, blockers, gates, conflicts, readiness |
| `apps/{zoning,buildings,fire,health}/` | Generated authority sites (`scripts/make-authority.mjs`) |
| `apps/planner/` | Planner site: `index.html`, `app.js`, `lib/consult.mjs` (consent + bridge calls), `lib/graph.mjs` |
| `scripts/` | Site registry, generators, build-all, serve-all |
| `research/ requirements/ architecture/ documentation/` | Research, requirements, design, docs |

## License
[Apache License 2.0](LICENSE). The files in `apps/*/runtime/` come from [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web), also Apache 2.0; each copy keeps its own `LICENSE.txt`. The build makes one small change to them, so chat links also work inside bold and italic text (`scripts/patch-runtime.mjs`). The rules quote public New York City pages, which belong to their publishers.
