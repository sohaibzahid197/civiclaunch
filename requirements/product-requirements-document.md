# CivicLaunch — Product Requirements Document (v0.1, 2026-12-05)

**Tagline:** One business idea. Multiple authorities. One clear path to opening.
**Scope (v1):** New York City · small café (limited food service) · 4 authority agent sites + 1 planner site.
**Not:** a government service, legal advice, or a permit issuer. Never states that anything is "approved".

## Problem
Opening a NYC café touches City Planning (zoning), Buildings (DOB: CO, alterations, signs, Place of Assembly), FDNY (cooking-hood permits, inspections) and Health (DOHMH food service permit). Rules live on separate sites, and they depend on each other (e.g. FDNY hood application needs DOB approval of cooking use; DOHMH requires a valid Certificate of Occupancy). Owners learn the order by failing inspections.

## Solution
Each authority publishes its own open agentic website: its own manifest, network, cited rule pack and a deterministic `evaluate_cafe_proposal` read shared through its bridge. The CivicLaunch planner site gathers the owner's non-identifying facts, asks each authority (consent card per origin), merges results in code, and renders a launch-readiness dashboard: per-authority findings, dependency map, cross-authority conflicts, evidence explorer, ordered action plan. The LLM (visitor's key) explains; it never decides.

## Stakeholders
Small business owner (primary) · each authority (publisher of rules; in demo, "Unofficial demonstration site built from public NYC sources") · CivicLaunch planner · judges · other agent sites (callers of authority networks).

## Goals / success metrics
G1 Stage-1 pass (official checks green on all 5 sites). G2 Full journey works with no AI key. G3 100% of findings carry a source URL + section + verified date. G4 ≥3 real, source-stated cross-authority dependencies shown. G5 Journey < 3 minutes for a first-time user. G6 Lighthouse a11y ≥ 95.

## Out of scope (v1)
Other cities/business types, real submissions to agencies, accounts/login, payments, sanitation (DSNY) agent unless evidence improves (stretch), signage as separate site (folded into DOB, which issues sign permits in NYC).
