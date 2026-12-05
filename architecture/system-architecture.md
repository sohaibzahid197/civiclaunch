# System Architecture

```
                         Visitor's browser (one tab on civiclaunch origin)
 ┌──────────────────────────────────────────────────────────────────────────────┐
 │ CivicLaunch planner page                                                     │
 │  UI (intake · consent pre-flight · dashboard · evidence · map · plan · chat) │
 │  Reference runtime (nsDeploy copy, unmodified)  ── LLM calls ──► visitor's   │
 │  Planner code: schema validation · dependency engine · conflict engine        │  router (BYOK)
 │        │ consent card per origin                                              │
 │        ├── hidden iframe ─► zoning.<host>/bridge  (DCP rule pack + engine)    │
 │        ├── hidden iframe ─► buildings.<host>/bridge (DOB rules: CO, PA, signs) │
 │        ├── hidden iframe ─► fire.<host>/bridge (FDNY: hood permit, inspection)│
 │        └── hidden iframe ─► health.<host>/bridge (DOHMH: food service permit)  │
 └──────────────────────────────────────────────────────────────────────────────┘
 Each authority site is ALSO a standalone open agentic website (own page, chat, BYOK).
```

Layers (strictly separated):
1. **Policy data** — `rulepacks/<authority>.json`, owned by each authority site, cited.
2. **Deterministic evaluation** — `packages/rule-engine` (pure TS, no deps), bundled into each authority's `bridge/bridge-actions.js`. Runs on the authority's origin.
3. **Agent communication** — reference runtime: network hand-offs (chat path) and bridge reads (keyless path), both behind consent.
4. **Dependency & conflict analysis** — `packages/plan-engine`, planner side, consumes validated AuthorityResults only.
5. **LLM explanation** — planner + authority networks; instructions: facts only from tool results.
6. **UI** — planner app (vanilla TS + Vite, no framework runtime), shared design tokens.
