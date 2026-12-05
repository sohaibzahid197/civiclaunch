# Threat Model (STRIDE-lite)
| Threat | Vector | Mitigation | Test |
|---|---|---|---|
| Prompt injection via peer network/results | malicious authority text | schema validation; textContent rendering; LLM never decides; planner instruction rule | AC-13 |
| Spoofed authority | DNS/host swap | allowed_peers closed; rule-pack SHA-256 shown | P checks |
| Key theft | 3rd-party JS | no 3rd-party scripts, strict CSP | AC-12 |
| Malicious evidence URL | javascript:/off-domain link | https + domain allowlist | unit |
| Fabricated approval | LLM hallucination | readiness computed in code; banned phrases filter in UI copy; disclaimer | unit |
| DoS via hanging peer | runtime has no fetch timeout | planner-side 15 s timeout → "Unreachable" | integration |
| Dependency manipulation | rule pack claims cycle/bogus dep | cycle detection; unknown rule ids flagged | AC-8 |
