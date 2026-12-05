# Specification Analysis — Open Agentic Web Challenge

Source of truth: `cognizant-ai-labs/agentic-web` @ commit `ffae6f28` (4 Dec 2026), cloned to
`research/sources/agentic-web/`. Spec: `docs/worldwide_agentic_web_mvp_spec.md`, **MVP Profile 0.3**
(18 Nov 2026). README FAQ: "MVP Profile 0.2 or 0.3. They are the same apart from fixed links and typos."

Legend: **VERIFIED** = read in the repo at that commit. **ASSUMPTION** = our inference.

## 1. What an "open agentic website" must contain (README §What) — VERIFIED
1. A publicly accessible `.json` file describing an agent network and its capabilities.
2. A `runtime` that runs the agent network **in the browser**.
3. An interface for users to interact with the network (chat).
4. An interface for users to configure the LLM and keys (BYOK settings).
5. It must follow the MVP spec.

Key principles: networks are JSON *configuration, not code*; executed in the browser with no required
server code; visitor picks LLM provider/key so **host does not pay**; agent networks reference other
networks **by URL**; networks can call MCP tools.

## 2. MUST-level requirements extracted from MVP 0.3

| # | Spec § | Requirement | How CivicLaunch satisfies it |
|---|---|---|---|
| S1 | 2 | Canonical representation follows Neuro SAN HOCON; published JSON fully resolved, no local includes/env substitutions | Author `.hocon`, build with official `build_network.mjs` → `.network.json` |
| S2 | 2.1 | Network identity: stable name, description, front agent | Manifest `networks[].name/front_man/hocon/description` per site |
| S3 | 2.1 | Each agent: unique name, function description, instructions (if LLM), tools list | Built + validated by runtime validator |
| S4 | 2.1 | Invocation schemas JSON-Schema compatible; structured outputs SHOULD declare schemas | `function.parameters` on each agent; action `inputSchema` |
| S5 | 2.1 | Private context (sly_data) deny-by-default across sites; network MUST name allowed fields | No sly_data crosses sites; business address never sent to peers |
| S6 | 2.1 | Unavailable external capability → runtime fails closed, reports clearly, never bypasses browser security | Use reference runtime unchanged; UI shows per-authority "unreachable" state |
| S7 | 3 | Runtime usable from a normal web page; executes graph in JavaScript | Reference runtime (patched nsDeploy copy from skill) |
| S8 | 3.1 | Parse/validate; reject malformed networks before any model call | Reference runtime |
| S9 | 3.1 | Agent loop: streaming, tool calls, delegation, error propagation, bounded history | Reference runtime |
| S10 | 3.1 | Site actions: validate args; show destination + args before write/irreversible | Our only irreversible action = "send simulated review request"; confirmation dialog |
| S11 | 3.1 | Report outcomes accurately; unknown outcome after write timeout; never auto-repeat a write | Runtime + our action returns `{ok,reason}` |
| S12 | 3.1 | Bounded execution (depth, invocations, remote calls, concurrency, time) | Runtime: 4 partner calls / message, 1 per partner, 24 agent calls, 90 s, depth 5 |
| S13 | 3.2 | Peer reference = URL whose last path segment is network name; manifest at preceding path | Each authority network URL `https://<authority-origin>/<network_name>` |
| S14 | 3.2 | Peer runs in caller's browser on caller's router; user key never sent to peer | Runtime |
| S15 | 3.2 | **Consent**: identify external origin + purpose, get approval **before each contact**; relaxation only by explicit user choice | Runtime consent card + our pre-flight "authorities to contact" panel |
| S16 | 3.2 | Exact name match in peer manifest or fail | Runtime |
| S17 | 3.2 | Private context never returned except explicitly permitted fields | Runtime / no sly_data |
| S18 | 3.2 | Per-hop policy: each further peer/MCP hop repeats origin policy + consent | Runtime; authorities do not call further peers |
| S19 | 3.2 | Cross-origin artifacts MUST have CORS headers | `_headers` file: `Access-Control-Allow-Origin: *` on public agent files |
| S20 | 3.3 | Public files: `agent-manifest.json` (networks with name/front_man/hocon, LLM router metadata, peer policy), network definition, `links.json` | Built per site |
| S21 | 3.3 | Production MUST use HTTPS | Cloudflare Pages / GitHub Pages (HTTPS) |
| S22 | 3.4 | Public artifact requests MUST NOT include caller credentials | Runtime |
| S23 | 4 | BYOK (if offered): user can select/enter router base URL, model, credential | Runtime "⚙ AI model settings" |
| S24 | 4 | Key never in URLs, manifests, network, prompts, action args, traces, analytics, peer requests | Runtime + our own code must not log it (tested) |
| S25 | 4 | Peer manifest router metadata can't override caller router | Runtime |
| S26 | 4 | Missing key with key-requiring router → clear setup error | Runtime; plus our keyless deterministic path |
| S27 | 4 | User can delete stored profiles | Runtime "Delete setup" |
| S28 | 5 | Peer network definitions = untrusted input | Planner instructions + code-side validation of authority results |
| S29 | 5 | Before third-party contact, consent names destination origin + nature of request; cross-origin redirect = new destination | Runtime |
| S30 | 5 | Remembered approval scoped to destination origin for the current session | Runtime ("Always allow" until reload) |

SHOULD-level: structured output schemas (S4), restrictive CSP + few third-party scripts (§4 threat
boundary), configurable limits.

## 3. Things the spec explicitly does NOT require (avoid over-building)
- No central registry, no server runtime, no WebMCP (listed as future work), no A2A card (optional),
  `.well-known/nsdeploy*` optional, coded-tool bundles optional, cross-site action transport optional
  (but the skill's runtime implements it via `bridge/` and the examples use it).

## 4. Validator status — VERIFIED (as of 4 Dec 2026)
README §Testing: "A validation script will be in this repo before the challenge deadline." Until then:
`build_network.mjs --check`, `serve_site.mjs`, `check_partner.mjs` (Node ≥ 22; we have v24.23.0).
**Action:** run these from Phase B; re-pull the repo weekly and adopt the official validator as soon as
it lands.

## 5. Implications for design (ASSUMPTIONS, reasoned)
- Using the skill's **reference runtime unchanged** is the lowest-risk route to Stage 1 compliance.
- "Agent-site-to-agent-site" interop = caller loads peer's declarative network and runs it locally; the
  peer's *code* runs only via its own `bridge/` frame on its own origin. So an authority's
  deterministic rules must live in that authority's `bridge/bridge-actions.js` to be genuinely
  owned and executed by the authority's origin.
- **Hard limit: 4 partner calls per visitor message, 1 per partner network.** → Launch with **4
  authority sites** (one chat turn covers them all). More authorities need a second turn.
