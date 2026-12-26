# Test Report — 2026-12-05 (local, macOS, Node 24.23.0, Chromium in Claude browser pane)
All results below were executed in this session. Nothing is projected.

| # | Test | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|
| 1 | `npm test` (unit, policy-engine, security) | all pass | 31/31 pass | PASS | terminal output |
| 2 | Official `build_network.mjs --check` × 5 sites | OK, no ERROR/WARNING | OK ×5, 0 warnings | PASS | `npm run check` |
| 3 | Official `check_partner.mjs` × 5 network URLs (no origin) | OK | OK ×5 | PASS | terminal |
| 4 | `check_partner.mjs` × 4 desks `--origin http://127.0.0.1:8090` | callable from planner | OK ×4 | PASS | terminal |
| 5 | Keyless bridge call planner→Fire (different origin) | catalog + findings | 2 reads; 4 findings | PASS | spike, then app |
| 6 | AC-2 no contact before consent | 0 desk requests before Allow | server logs: last desk request predates planner load | PASS | `reports/logs/*.jsonl` |
| 7 | Full E2E: Maria example → consent ×4 → plan | plan renders | 4/4 answered (54–147 ms); "Important blockers identified"; 13 steps; 1 blocker; 3 gates; 5 interactions/conflicts; 2 unverified | PASS | screenshots/dev/01–04 |
| 8 | AC-11 simulated request | confirm dialog, no network | dialog shown labelled SIMULATION; 0 new network requests | PASS | browser JS check |
| 9 | Mobile 375 px | no horizontal scroll | scrollWidth 375 = width | PASS | screenshots/dev/05 |
| 10 | Authority page boots runtime | chat + BYOK settings, no errors | status "needs your AI provider key"; settings panel present; 0 console errors | PASS | screenshots/dev/06 |
| 11 | Bugs found & fixed during testing | — | runtime rejects `pattern` schema keyword (moved to `x-pattern`, regression test added); `*.localhost` refused by runtime (moved to loopback hosts); stray "null" in readiness; nested-array rendering of source links; blocker definition too broad | FIXED | — |

## Not yet tested (honest gaps)
- Chat path with a real LLM key (needs the user's own key; never spent by Claude). Small-model test pending.
- Production HTTPS deployment and `check_partner` against prod URLs.
- Official validator (not yet released in the spec repo as of commit ffae6f28).
- Safari/Firefox; dark mode visual pass; keyboard-only full journey; Lighthouse a11y score.
- Playwright automated E2E (currently manual-scripted in the browser pane).

# Live deployment — 2026-12-05 (Cloudflare Pages, free plan)
| # | Test | Result |
|---|---|---|
| L1 | `npm run smoke`: 26 checks (manifest + CORS, live addresses, network file, bridge 200 without redirect, official `check_partner` with no warnings) × 5 sites | PASS 26/26 |
| L2 | Full journey on https://civiclaunch.pages.dev (Maria → consent ×4 → plan) | PASS: 4/4 desks ~2 s each; same plan as local (1 blocker, 3 gates, 13 steps) |
| L3 | Dark mode contrast audit of planner plan view (WCAG AA) | PASS: 0 failures (chat panel fixed to stay light) |
| L4 | Keyboard: skip link, visible focus ring on Tab | PASS |
| L5 | Bugs found & fixed: deploy uploaded local build; Cloudflare `.html` → 308 redirect on bridge (fixed with `_redirects` rewrite); unreadable chat panel in dark mode | FIXED |

# Completion pass — 2026-12-05
| # | Test | Result |
|---|---|---|
| C1 | Official-source re-verification of all 18 rules + 2 conflicts (`research/source-reverification-2026-12-05.md`) | 12 confirmed, 5 partly, 1 changed, 0 unreachable. All 6 fixes applied (grease bulletin superseded → Plumbing Code + DEP rule; hood fee $375 + $525 CTA; PACO wording + new evidence; illuminated sign "may also be required"; FDNY PA permit wording + 311 evidence; change-of-use note). "$375 vs $210" removed: $210 + $165 processing = $375, not a disagreement. PA validity conflict kept with 311 evidence. |
| C2 | `npm test` | 31/31 PASS |
| C3 | `npm run e2e` (12 browser tests, system Chrome): no contact before consent; happy path; decline → never contacted + "Not consulted"; offline desk → "Could not be reached" + Try again; missing facts → "Insufficient information"; evidence links official; Markdown export; simulation sends 0 requests; Delete my data; 375 px no overflow; dark mode WCAG AA; 4 authority pages load | 12/12 PASS (local) |
| C4 | `npm run smoke` (live) | 26/26 PASS |
| C5 | `BASE=https://civiclaunch.pages.dev npm run e2e` (live) | NOT CONCLUSIVE: this Mac's network resets Chrome connections in bursts (github.com and wikipedia.org failed the same way in the same run). Live journey passed earlier in the in-app browser (4/4 desks, same plan). Re-run from a stable network. |

## Remaining honest gaps
- Chat path with a real LLM key: user test.
- Safari/Firefox not tested (no extra browser downloads).
- Live E2E needs a stable network run.

# Network resilience — 2026-12-05
| # | Test | Result |
|---|---|---|
| N1 | Live journey in the user's real Chrome, before fix | 2/4 desks answered: connections were reset (`ERR_CONNECTION_RESET`) on this Mac's network |
| N2 | Fix: planner retries a desk up to 2 more times (0.7 s, 1.4 s back-off; 12 s per try) on connection failures only; a desk that answers without the read action is never retried. Same approved request, same origin — no new contact. | Implemented, deployed |
| N3 | Live journey in the user's real Chrome after fix, 3 runs | 3/3 PASS: 4/4 desks, "Important blockers identified", 13 steps, 1 blocker, 3 gates, 4 interactions & conflicts |
| N4 | Local `npm run e2e` (offline-desk test now waits for the retries) | 12/12 PASS |
| N5 | Live automated headless suite from this Mac | Inconclusive: swings between pass and fail with the network; single tests pass in isolation. Test loader now retries network-level page-load failures. |

# CI on GitHub Actions (stable network) — 2026-12-05
Run https://github.com/sohaibzahid197/civiclaunch/actions/runs/47545821687 — all green:
unit 31/31 · official build check ×5 OK · browser tests (local) 12/12 · live smoke 26/26 · **browser tests (live) 12/12**.
This confirms the live failures from the developer's Mac (N5) were that network, not the app. The workflow re-runs on every push and daily.

# Chat, official validator and runtime update — 2026-12-26
The chat tests replace the AI provider inside the browser with a scripted model: no real AI call, key or quota. Consent cards, the desks' own agents, bridges and rules are real.

| # | Test | Result |
|---|---|---|
| V1 | Official `conformance/check_site.mjs` on the 5 live sites (version deployed 2026-12-05) | PASS x5. The real-model request was skipped (no key set) |
| V2 | Same validator on the 5 local sites, new version | PASS x5 (one warning each: local sites are not HTTPS) |
| V3 | `tests/e2e/chat.e2e.mjs`: plan answer; approved desk; declined desk; all four desks; fifth call refused; repeat call refused; reload keeps the plan; tampered saved data not trusted; provider errors 401, 429, 500 | 10/10 PASS (local) |
| V4 | `npm test` / `npm run check` / `journey.e2e.mjs`, new version | 31/31, OK x5, 12/12 PASS (local) |
| V5 | `npm run smoke` on the live sites (old version) | PASS |

Bug found and fixed: saving an AI key reloads the page and lost the plan, so the chat answered "no plan yet". Every visitor who added a key after making a plan would have hit it. **The live sites still have this bug until the next deploy.**

Correction: the statement above that the workflow "re-runs on every push and daily" is wrong. Only one run exists, started by hand on 2026-12-05. The cause is not known yet.

Still open: deploy the new version and repeat the live tests; Safari and Firefox; a real AI model; the time limit on a whole chat turn; a desk going offline during a chat.

# Deployed and tested in three browser engines — 2026-12-27
The new version is live on all 5 sites, so the lost-plan bug (above) is fixed there too.

| # | Test | Result |
|---|---|---|
| D1 | Official validator on the 5 live sites, new version | PASS x5 (this Mac and GitHub). Real-model request skipped (no key set) |
| D2 | `npm run smoke`, new version | PASS |
| D3 | GitHub run https://github.com/sohaibzahid197/civiclaunch/actions/runs/52010112242: 22 browser tests in Chrome, Firefox and WebKit, on the local and the live sites | 22/22 in all 6 jobs |
| D4 | Same 22 tests against the live sites from the developer's Mac | 10 passed, 12 failed: `ERR_CONNECTION_RESET` or pages and desks that did not load. The same version passed in D3, so this points to that Mac's network |
| D5 | New: a desk goes offline during a chat; an AI provider that never answers is stopped at 90 s (browser clock moved forward) | 2/2 PASS (local, Chrome) |

Still open: a real AI model; the Safari app itself; why GitHub does not start the workflow on pushes or daily.
