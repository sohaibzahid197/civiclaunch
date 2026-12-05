# Data Requirements
**ProposalFacts** (only data sent to authorities): borough, zoning_district|unknown, commercial_overlay|unknown, premises {type, floor_area_sqft, existing_co_use|unknown}, occupancy {indoor, outdoor}, cooking {type: none|reheat_only|grease_producing}, renovation {scope: none|cosmetic|alteration|change_of_use}, signage {area_sqft, illuminated}, seating_count. No names, emails, phone numbers, street addresses.
**RulePack** (per authority, JSON, schema-validated): authority, version, rules[] {id, title, condition (JSON-logic subset), outcome, requires_facts[], depends_on[] (cross-authority rule ids), documents[], evidence[] {org, title, url, section, verified, confidence, limitation, quote ≤ 25 words}}.
**AuthorityResult**: authority, rulepack_version, evaluated_at, findings[] {rule_id, status, explanation, evidence[], missing_facts[], depends_on[], next_action}.
Sources: research/official-policy-sources.md (NYC, verified 2026-12-05). UNKNOWNs stay UNKNOWN.
