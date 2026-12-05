# Agent Network Architecture
| Site (origin) | Network | Front agent | Tools | Bridge-shared reads |
|---|---|---|---|---|
| civiclaunch | `civiclaunch_planner` | `launch_planner` | `website_get_proposal`, `website_get_plan`, `website_draft_clarification`(irreversible, simulated), 4 authority URLs | `get_plan_schema` (*) |
| zoning | `nyc_zoning_cafe_desk` | `zoning_desk` | `website_evaluate_cafe_proposal`, `website_get_policy_sources` | same, `callerOrigins:["*"]` |
| buildings | `nyc_buildings_cafe_desk` | `buildings_desk` | same | same |
| fire | `nyc_fire_cafe_desk` | `fire_desk` | same | same |
| health | `nyc_health_cafe_desk` | `health_desk` | same | same |

Planner `allowed_peers` = the 4 authority origins, `peer_policy.mode: "closed"`, `link_labels` e.g. "Fire Safety desk (unofficial demo)". Authorities call no peers. One planner message ⇒ ≤4 hand-offs (runtime limit) — exactly fits.
Every authority page carries: "Unofficial demonstration built from public NYC sources. Not affiliated with the City of New York." No NYC logos.
