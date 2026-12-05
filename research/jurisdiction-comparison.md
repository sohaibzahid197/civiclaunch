# Jurisdiction comparison: café-opening demo (verified 2026-12-05)

Method: live HTTP checks (`curl -sL`, desktop UA) plus WebSearch and WebFetch against official domains. Scores run 0 to 3 per criterion (3 = official, sectioned and fetchable). Several cities were only spot-checked at the portal level. Their scores are marked "~" and are lower-confidence estimates, not full audits.

| Criterion | NYC | San Francisco | Seattle | Portland OR | Toronto | Austin | Vancouver | Singapore | Dublin | London borough |
|---|---|---|---|---|---|---|---|---|---|---|
| Business portal restaurant guidance | 3 | 3 | ~2 | ~2 | ~2 | ~2 | ~2 | ~3 | ~1 | ~1 |
| Zoning use tables online | 3 (zr.planning.nyc.gov, HTTP 200) | 2 (amlegal, HTTP 403 to bots) | ~2 (municode 403) | ~2 | ~2 | ~2 | ~2 | ~2 | ~1 | ~1 |
| Food health permit and plan review | 3 | 3 (content), 0 (fetchable) | ~2 | ~2 | ~2 | ~2 | ~2 | ~2 | ~1 | ~2 |
| Fire: hoods / assembly | 3 (FDNY page HTTP 200) | 1 (sf-fire.org HTTP 202, empty) | ~2 | ~2 | ~1 | ~1 | ~1 | ~2 | ~1 | ~1 |
| Building TI / change of use / CO | 3 | 2 | ~2 | ~2 | ~2 | ~2 | ~2 | ~2 | ~1 | ~1 |
| Sign permits | 3 | 2 | ~2 | ~1 | ~2 | ~1 | ~1 | ~2 | ~1 | ~1 |
| Commercial waste / grease | 3 (DSNY organics + CWZ, DEP FOG) | 2 | ~2 | ~2 | 3 (grease by-law page) | ~1 | ~1 | ~2 | ~1 | ~1 |
| Machine-readable / sectioned | 3 | 1 | ~1 | ~2 | ~2 | ~1 | ~1 | ~1 | ~1 | ~1 |
| Stable URLs | 3 | 2 | ~2 | 2 | 2 | 1 (sample URL 404) | 1 (HTTP 403) | 1 (gobusiness HTTP 403) | ~2 | ~2 |
| **Total (/27)** | **27** | **~17** | ~17 | ~17 | ~18 | ~13 | ~13 | ~17 | ~10 | ~11 |

## Key evidence
- **NYC**
  - Zoning Resolution, Use Group VI: https://zr.planning.nyc.gov/node/22487 (HTTP 200, per-section nodes and print/pdf endpoints).
  - FDNY Commercial Cooking Systems Permit: https://www.nyc.gov/site/fdny/business/all-certifications/per-commercialcookingsystem.page
  - DOHMH Food Service Establishment Permit: https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit
  - DOB Place of Assembly: https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page
  - DOB Sign Permit: https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page
  - DSNY organics: https://nyc.gov/commercialorganics
  - DEP grease: https://home4.nyc.gov/site/dep/water/disposing-of-grease-as-a-business.page
- **San Francisco**
  - Content is excellent. sf.gov has a plan check guide, and the DPH plan check comes after Planning, DBI and Fire approvals.
  - Every sf.gov, sfdbi.org and sf-fire.org URL returned HTTP 202 with an empty body. WebFetch also got empty pages, which suggests a bot challenge. amlegal returned 403.
  - Result: agents cannot reliably cite or refresh SF sources automatically.
- **Others:** Seattle and Vancouver code libraries returned 403. GoBusiness Singapore returned 403. Austin and NYC DOHMH sample URLs returned 404 (NYC has replacements).
