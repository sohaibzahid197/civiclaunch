# NYC official policy sources for a café (last verified: 2026-12-05)

How to read this file:
- "Fetched" means the page text was retrieved directly.
- "Search-snippet" means the official URL and wording came from search results on the official domain, and the full page was not fetched.
- Anything not confirmed is marked UNKNOWN.

## 1. Zoning (NYC Department of City Planning)

| # | Rule | Source / URL | Section | Conditions | Thresholds / fees | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| Z1 | Eating or drinking establishments (NAICS 7224, 7225) are listed in Use Group VI and allowed across commercial district columns | DCP, Zoning Resolution, https://zr.planning.nyc.gov/node/22487 | ZR Use Group VI general use allowances (ZR 32-10 series) | Lot must be in a district where the use table shows permitted | Not established per district from what was read | Med | The search snippet did not map table symbols to districts. The agent must parse the table. Residence districts: UNKNOWN. |
| Z2 | City of Yes (2024) moved old UG 6C eating/drinking (entertainment without dancing, capacity 200 or fewer) into new UG VI | DCP, https://www.nyc.gov/assets/planning/download/pdf/plans-studies/city-of-yes/economic-opportunity/translation_current_use_group.pdf | Translation table | Applies if the establishment has entertainment | 200 persons | Med | Search-snippet. |
| Z3 | Accessory business signs must meet the district's sign regulations even when no DOB permit is needed | DCP ZR Article III Ch. 2, https://zr.planning.nyc.gov/article-iii/chapter-2, plus the DOB sign page (S1) | ZR 32-60 series | All signs | Example: illuminated non-flashing signs capped at 3 times street frontage, never more than 50 sq ft on interior or through lots, in some C districts | Med | Caps vary by district. Exact sub-section numbers are UNKNOWN. |

## 2. Food / health (NYC DOHMH)

| # | Rule | Source / URL | Section | Conditions | Thresholds / fees | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| H1 | A Food Service Establishment permit is required for any place where food is given or sold, eaten on site or taken away | DOHMH via NYC Business, https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit | Description / Requirements | Always | $280 per year. Add $25 if making frozen desserts (a separate frozen-dessert permit is also needed). | High (fetched) | |
| H2 | Supervisor must hold a Food Protection Certificate and be on site at all times. Certificate or course registration must be submitted with the application. | Same | Requirements | Always | | High | |
| H3 | May open 22 days after applying without a pre-permit inspection. A pre-operational inspection can be requested at 212-676-1600. An unannounced inspection follows opening. | Same | Pre-permit inspection | Always | 22 days | High | |
| H4 | Must submit a NYS Certificate of Authority to Collect Sales Tax, with an address matching the establishment, plus workers' comp/disability insurance certificates naming DOHMH as holder | Same | Requirements | Always | | High | NYS agency dependency. |
| H5 | "No place may be used until a Certificate of Occupancy is issued by the NYC Commissioner of Buildings" | Same | | Always | | High | |
| H6 | DOHMH plan review before construction | UNKNOWN | | | | UNKNOWN | No official DOHMH construction plan-review trigger was verified. Unlike SF, NYC's health permit appears inspection-based. Do not invent this rule. |
| H7 | Opening-a-restaurant overview | DOHMH, https://www.nyc.gov/site/doh/business/food-operators/opening-a-restaurant.page | | | | Med | Search-snippet. |

## 3. Fire (FDNY)

| # | Rule | Source / URL | Section | Conditions | Thresholds / fees | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| F1 | Permit to maintain or operate commercial cooking systems whose appliances produce grease vapors, steam, fumes, smoke or odors needing local exhaust (fryers, char broilers, griddles, ranges, ovens, etc.) | FDNY, https://www.nyc.gov/site/fdny/business/all-certifications/per-commercialcookingsystem.page | Commercial Cooking Systems Permit. References Fire Code 904 and 609. | Hood with grease-producing cooking | $70 per year. Annual inspection. Acceptance-test fees may be added. | High (fetched) | A café using only espresso machines or ovens without exhaust may not trigger this. Verify per equipment. |
| F2 | Rangehood plan application must include DOB documentation of approval for commercial cooking use of the space: CO, Schedule A, or Letter of No Objection. In force since 8/2/21. | FDNY via NYC Business, https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems. Form: https://www.nyc.gov/assets/fdny/downloads/pdf/business/tm-r2-application-for-rangehood-plan-review.pdf | Apply | New, upgraded or amended hood systems | Fee conflict: $210 (form dated 02/23/21) vs $375 (current page). Treat as Med. | Med-High (search-snippet) | |
| F3 | After rangehood plan approval, a Project Authorization must be requested before work. A licensed Master Fire Suppression Piping Contractor installs and tests with an FDNY inspector. Hood cleaning only by FDNY-approved companies (Certificates of Fitness F-64/W-64/P-64). | FDNY pages above | | Hood installed | | Med | |
| F4 | FDNY must inspect a Place of Assembly within its first year | DOB PA page (B2) | | Occupancy of 75 or more | | Med | |

## 4. Building (NYC DOB)

| # | Rule | Source / URL | Section | Conditions | Thresholds / fees | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| B1 | A Certificate of Occupancy (or Schedule A / Letter of No Objection) must allow eating/drinking use. No use without a CO. | DOHMH H5, FDNY F2 | | Always. A change of use needs DOB alteration filing. | | Med | The exact alteration type and change-of-use filing trigger (Construction Code 28-118) is UNKNOWN. Not fetched. |
| B2 | Place of Assembly Certificate of Operation (PACO), filed in DOB NOW: Build. Not issued without a valid CO/TCO. Capacity sign and certificate must be posted. | DOB, https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page | AC 28-117 | Indoor or roof occupancy of 75 or more, or outdoor occupancy of 200 or more. Restaurants are covered. | 75 / 200 persons. Fee UNKNOWN. | Med-High | Validity conflict: 1 year vs non-expiring (311 page). |
| B3 | DOB code notes for eating and drinking establishments | https://www.nyc.gov/assets/buildings/pdf/code_notes_eatinge_drinking_establishment.pdf | | | UNKNOWN | Low | PDF retrieved but not text-extracted. Needs parsing. |
| B4 | Grease interceptor installation follows Plumbing Code PC 1003.3, tied to 15 RCNY 19-11 | DOB Buildings Bulletin 2009-004S, https://www.nyc.gov/assets/buildings/bldgs_bulletins/bb_2009-004S.pdf | | Grease-producing fixtures | Sizing tables in the rule | Med | Search-snippet. |

## 5. Signage (DOB, with zoning)

| # | Rule | Source / URL | Section | Conditions | Thresholds / fees | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| S1 | A sign permit is required unless the sign is under 6 sq ft and not illuminated. Exceptions are listed in Construction Code 28-105.4.5. Zoning still applies to all signs. | DOB, https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page | | Illuminated, or 6 sq ft or more | 6 sq ft | Med-High | Search-snippet. |
| S2 | Annual Illuminated Sign Permit for signs that are illuminated and extend beyond the building line | DOB, https://www.nyc.gov/site/buildings/property-or-business-owner/business-signs.page | | Projecting illuminated sign | Fee UNKNOWN | Med | |
| S3 | Signs nailed or screwed into the building, or illuminated, must be DOB-approved | NYC Business restaurant page, https://nyc-business.nyc.gov/nycbusiness/resources-by-industry/restaurant | | | | Med | |

## 6. Waste (DSNY / DEP)

| # | Rule | Source / URL | Section | Conditions | Thresholds / fees | Confidence | Limitations |
|---|---|---|---|---|---|---|---|
| W1 | Covered businesses must separate back-of-house organics (food scraps, food-soiled paper, plant waste) under Local Law 146 of 2013. Amended rules took effect 2024-06-20. | DSNY, https://nyc.gov/commercialorganics. Rule PDF: https://www.nyc.gov/assets/dsny/downloads/about/adopted-rules/final-adopted-commercial-organics-rule-amend.pdf | | Covered food service establishments | Coverage thresholds for small cafés UNKNOWN | Med | Must read the rule PDF to tell whether a small café is covered. |
| W2 | Commercial Waste Zones: 20 zones, up to 3 carters each. Rollout complete by 2027-12-31. Bronx zones live 2025-11-30. Café must contract with a zone-awarded carter where implemented. | DSNY, https://www.nyc.gov/site/dsny/businesses/cwz/how-to-comply.page | | Depends on zone status | | Med | Zone-by-zone status changes over time. |
| W3 | Businesses disposing of grease, fats or oil (restaurants etc.) should have a grease interceptor, installed by a licensed plumber and emptied before rated capacity is exceeded | DEP, https://home4.nyc.gov/site/dep/water/disposing-of-grease-as-a-business.page. Rule: 15 RCNY 19-11. | | Grease-producing operations. Exempt: employee-only pantries. | | Med | Rule text (amlegal) not fetched. |
| W4 | No discharge of food waste to sewer. Food waste liquefiers are regulated. | DEP, https://rules.cityofnewyork.us/rule/food-waste-liquefiers/ | | | | Low | Not read. |

## Cross-department dependencies stated in sources
1. **DOB to FDNY (High/Med-High):** The FDNY rangehood application must contain DOB documentation approving commercial cooking use (CO, Schedule A or LNO). Required since 8/2/21. (F2)
2. **DOB to DOHMH (High):** "No place may be used until a Certificate of Occupancy is issued." (H5)
3. **DOB CO to DOB PACO to FDNY (Med-High):** PACO is not issued without a CO/TCO. FDNY inspects within the first year. (B2, F4)
4. **FDNY plan approval to Project Authorization to install (Med):** (F3)
5. **Zoning to Signage (Med-High):** Signs must comply with zoning even when permit-exempt. (S1, Z3)
6. **DEP rule to DOB plumbing code (Med):** 15 RCNY 19-11 is tied to PC 1003.3 via BB 2009-004. (B4, W3)
7. **NYS to DOHMH (High):** A Sales Tax Certificate of Authority is a prerequisite for the health permit. (H4)
8. **NOT verified:** "Zoning clearance before business license" and "health plan review before building permit." Both are UNKNOWN for NYC. The second is true in San Francisco per sf.gov, but it is not used here.
