# Changelog
## 0.2.3 — 2026-12-27
- Fixed: Groq and Anthropic were offered in the AI settings, but the site's own security policy blocked them. A test now checks that every offered provider is allowed.
- Frozen dessert rule reread on the city's pages: it is a second permit, the fee is $25 ($12.50 late in the permit year), and the city proposed ending it in July 2026. Three sources now cited.
- The four desk sites now also retry loading their assistant after a dropped connection.
- Added the Apache 2.0 LICENSE file and `research/problem-evidence.md`.
## 0.2.2 — 2026-12-27
- The assistant now tries again by itself (up to three times) when a connection drops while it loads, then offers a Try again button. Found in a real browser where the connection dropped and the chat stayed missing until a reload.
## 0.2.1 — 2026-12-27
- Fixed: the word "null" appeared in the Evidence panel and under the open questions. A browser test now checks the whole plan for it.
## 0.2.0 — 2026-12-26 (deployed 2026-12-27)
- Fixed: saving an AI key reloads the page, which lost the plan, so the chat said "no plan yet". The plan now survives a reload in the same tab, is validated again on load, and is removed by Delete my data.
- Runtime updated to spec commit 2775370b (readable provider errors, time limits on model calls, unknown consent answers count as a decline). Each agent now lists the website actions it may call.
- New browser tests for the chat with a scripted model: consent, desk calls, call limits, provider errors.
- Deploy script stops if the signed-in Cloudflare account does not hold the CivicLaunch sites.
## 0.1.0 — 2026-12-05
- Research, requirements, architecture (NYC café, 4 authorities).
- Rule engine + 4 cited rule packs (18 rules; UNKNOWN rules never evaluated).
- 4 authority agent sites + planner, all passing official `build_network.mjs --check` and `check_partner.mjs` locally.
- Keyless consultation through authority bridges behind per-origin consent cards.
- Plan engine: ordering, blockers, cross-department gates, interactions, source disagreements.
- Planner UI: landing, intake, consent, readiness dashboard, action plan, dependency map, conflicts, by-authority view, evidence drawer, inspector, Markdown export, simulated clarification request, chat (BYOK).
