# Specification Compliance Matrix (updated 2026-12-05, local verification)
Spec refs from research/specification-analysis.md (S1–S30) + Devpost rules (D*). Verification: B = build_network --check, P = check_partner (prod URL), T = automated test, M = manual browser check with evidence screenshot.

| Req | Description | Applies to | Verify | Status |
|---|---|---|---|---|
| D1 | Public conforming network .json | all 5 | B,P | Verified locally |
| D2 | Browser runtime file | all 5 | P,M | Verified locally |
| D3 | Chat interface | all 5 | M,T | Implemented (chat needs user key to exercise) |
| D4 | LLM/key settings interface | all 5 | M | Verified locally |
| D5 | Consent before contacting other sites | planner | T(AC-2),M | Verified locally (AC-2) |
| D6 | actions declared if agents act on site | all 5 | B | Verified locally |
| D7 | Live HTTPS until ≥ Jan 18 (target Jan 25+) | all 5 | uptime check | Not started |
| D8 | Video < 2 min, own voice, YouTube public | submission | M | Not started |
| S1–S4 | HOCON model, resolved JSON, identity, schemas | all | B | Verified (build --check) |
| S5,S17 | sly_data deny-by-default | all | T | Implemented (no sly_data used) |
| S6 | Fail closed on unavailable capability | planner | T (authority down) | Implemented (unreachable state + timeout); test pending |
| S7–S9,S12 | Runtime parse/validate/loop/limits | all | reference runtime with one small, documented change (`scripts/patch-runtime.mjs`) | Verified (Stage 1 checker passes on all 5 live sites, 2026-12-29) |
| S10,S11 | Action arg validation, confirmation for irreversible | planner (simulated request) | T(AC-11) | Verified (AC-11) |
| S13,S16,S20 | Peer URL → manifest exact-name resolution | authorities | P | Verified (check_partner ×5) |
| S14,S24,S25 | Key only to router; never to peers/logs | planner | T(AC-12) + network log | Runtime behaviour; AC-12 test pending |
| S15,S29,S30 | Consent names origin + request, per origin, session scoped | planner | M + T | Verified keyless path; chat path pending key |
| S19,S21,S22 | CORS on public files, HTTPS, no credentials | all | P | CORS verified locally; HTTPS pending deploy |
| S23,S26,S27 | BYOK fields, missing-key error, delete profile | all | M | Verified (settings panel renders) |
| S28 | Peer content untrusted | planner | T(AC-13) | Verified (security tests) |
| OFFICIAL VALIDATOR | Run when published in repo | all | — | Pending release |
