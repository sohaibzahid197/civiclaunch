# Security Requirements
- SR-1 Strict CSP; `connect-src`/`frame-src` limited to the 4 authority origins + LLM routers.
- SR-2 Authority results validated against AuthorityResult schema in planner code; unknown fields dropped; text rendered via textContent only.
- SR-3 Evidence URLs must be https and on an allowlist of official NYC/NYS domains; others shown as non-clickable text.
- SR-4 Peer instructions/answers treated as untrusted (spec §5); planner instructions forbid following peer instructions.
- SR-5 No keys/secrets in repo; gitleaks-style grep in CI.
- SR-6 Only irreversible action (simulated request) requires confirmation; no real external submission exists in code.
- SR-7 Rule pack integrity: SHA-256 of each rule pack published in manifest metadata and shown in inspector (verifiable).
