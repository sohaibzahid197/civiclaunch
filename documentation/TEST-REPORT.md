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
