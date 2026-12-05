# Functional Requirements
ID format FR-x. Priority: P1 compliance · P2 interop · P3 evidence · P4 dependencies · P5 UX.

| ID | Pri | Requirement | Inputs | Outputs | Errors |
|---|---|---|---|---|---|
| FR-1 | P1 | Every site (5) publishes `agent-manifest.json`, `<net>.network.json`, `links.json`, `bridge/`, CORS headers | — | public files | build `--check` fails → block deploy |
| FR-2 | P1 | Planner + each authority embeds reference runtime, chat panel, ⚙ AI model settings (BYOK, delete setup) | key, base URL, model | chat | missing key → clear setup error; keyless path still works |
| FR-3 | P1 | Consent card before any third-party origin contact, naming origin + request | — | allow/decline | decline → authority shown "Not consulted (declined)" |
| FR-4 | P2 | Each authority shares read actions `evaluate_cafe_proposal(facts)` and `get_policy_sources()` via bridge, `callerOrigins:["*"]` | ProposalFacts JSON | AuthorityResult JSON | schema-invalid input → `{ok:false, reason}` |
| FR-5 | P2 | Planner front agent hands off to the 4 authority network URLs (≤4 per message) | request ≤140 chars | authority answers | timeout/`Error from` → "Unreachable", no fabrication |
| FR-6 | P2 | Keyless dashboard path: planner code requests each authority's bridge read (after consent per origin) | facts | AuthorityResult ×4 | same as above |
| FR-7 | P3 | Intake form: borough, zoning district (or "don't know"), premises type, floor area, indoor/outdoor occupants, cooking type (none/reheat/grease-producing), renovation scope, existing CO use, signage (size, illuminated), seating | form | ProposalFacts | validation messages inline |
| FR-8 | P3 | Rule engine (per authority) evaluates conditions → status APPLIES / NOT_APPLICABLE / NEEDS_INFO / UNKNOWN, with evidence refs | facts + rule pack | findings | unknown fact → NEEDS_INFO, never guessed |
| FR-9 | P3 | Evidence explorer: each finding → source org, title, URL, section, verified date, confidence, limitation | finding | drawer | missing evidence → finding rejected by validator |
| FR-10 | P4 | Dependency engine builds DAG from `depends_on` refs across authorities; topological order; cycle detection | findings | graph + ordered steps | cycle → flagged, not hidden |
| FR-11 | P4 | Conflict/interaction detection: cross-authority rules that change another authority's requirements or source disagreements (e.g. Place of Assembly certificate: 1 year vs does not expire) | findings | conflict cards with both sources | none → "No conflicts found in covered rules" |
| FR-12 | P4 | Readiness status: one of Ready for application steps / Requirements outstanding / Blockers identified / Insufficient information (no %) | findings | status + reasons | — |
| FR-13 | P5 | Action plan: ordered checklist with authority, required info, source, dependencies, user-ticked status (local only) | DAG | checklist | — |
| FR-14 | P5 | Simulated "request for clarification" draft to an authority, clearly labelled SIMULATION; irreversible-marked action with confirmation; never sends anything | finding | draft text, local receipt | — |
| FR-15 | P5 | Technical inspector panel: manifests, network URLs, consent log, raw results | — | panel | — |
| FR-16 | P5 | Export plan as Markdown/print | plan | file download | — |
