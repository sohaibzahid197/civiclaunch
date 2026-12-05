# Protocol Analysis — how one agent site calls another

Sources: `skills/agentify-website/references/linking.md`, `bundle_and_hosting.md`, `runtime/README.md`,
example `examples/harbor_tours_agentified/agent-manifest.json` (repo commit `ffae6f28`). All VERIFIED
unless marked.

## Call sequence (caller = CivicLaunch planner, peer = an authority site)
1. Planner front agent emits a tool call to `https://<authority>/<network>` (listed in its `tools`).
2. Runtime checks the origin is in planner manifest `allowed_peers` (`peer_policy.mode: "closed"`).
3. **Consent card** shows the `link_labels` label, the host, and the first **140 chars** of the request.
   Allow / Decline / Always allow (host-scoped until reload). Nothing is fetched before Allow.
4. After Allow: fetch peer `agent-manifest.json`, `<network>.network.json`, `links.json`; validate.
5. If peer manifest has `actions`, load peer `bridge/action-bridge.html` in a **hidden iframe on the
   peer's origin**; ask which actions it shares with the visitor's page origin (`callerOrigins`).
6. Run peer front agent in the planner's browser, on the **visitor's router/key**, with only the
   request text (no chat history, no sly_data).
7. Peer agent may call its shared reads → executed by **peer's own code on peer's origin**.
8. Answer returns as `{"cruse":1,"text":...}` through the normal tool-result path.

Result prefixes the planner must handle: `The user declined to contact <host>.` ·
`Skipped <label>: ...` · `Error from tool '<tool>': ...` · `Error from <host>: ...` · answer.

## Limits (runtime/engine.js)
4 partner calls per visitor message · 1 per partner network · 24 agent calls · 90 s (checked at call
start) · nesting depth 5 · no fetch timeout on partner files (hang risk → host on reliable CDN).

## Hosting
`Access-Control-Allow-Origin: *` on `agent-manifest.json`, `<network>.network.json`, `links.json`,
`agent-mcp.json`, `.well-known/*`. No `X-Frame-Options`/`frame-ancestors` on `bridge/`. Specific CSP
for `runtime/sandbox-worker.js`. If the site sets a CSP, partner origins go in `connect-src` + `frame-src`.
Local multi-origin testing: `127.0.0.1`, `localhost`, `[::1]` (3 host names) — for >3 local sites use
distinct ports AND rely on cookie caveat, or `*.localhost` names (ASSUMPTION: needs testing).

## Design consequences for CivicLaunch
- Each authority = **its own origin** (own Cloudflare Pages project / subdomain), own manifest, own
  network, own `bridge/bridge-actions.js` exposing read-only, **deterministic** actions:
  `evaluate_cafe_proposal(facts)` and `get_policy_sources()`. `callerOrigins: ["*"]` is safe because
  they return only public policy facts.
- Requests to authorities carry **only non-identifying business facts** (use, floor area, seats,
  cooking type, renovation scope, zoning district) — never names or street addresses. Fits the 140-char
  card.
- The LLM never decides a requirement: the authority's bridge code returns structured findings with
  citations; the LLM only relays/explains. Planner-side code merges results and runs dependency/
  conflict detection deterministically.
- Keyless path (ASSUMPTION, to verify in Phase B): the dashboard can invoke the same bridge reads
  directly (still after a consent card per origin) so judges without a key see the full plan; the chat
  adds explanations when a key is present. Several gallery entries already offer "no key needed".
