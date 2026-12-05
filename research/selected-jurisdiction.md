# Selected jurisdiction: New York City

## Why
1. **Fetchable sources:** Every one of the six domains has official pages that returned HTTP 200 to automated fetch: nyc.gov (DOHMH, FDNY, DOB, DSNY, DEP), nyc-business.nyc.gov, and zr.planning.nyc.gov.
2. **Machine-readable zoning:** The Zoning Resolution is published per section, with print/pdf endpoints.
3. **Explicit cross-agency dependencies in official text:**
   - FDNY requires DOB approval documentation for rangehoods.
   - DOHMH requires a DOB Certificate of Occupancy.
   - DOB will not issue a Place of Assembly certificate without a CO.
4. **Concrete numeric thresholds:** 75 persons (Place of Assembly), $280 (health permit), $70 (cooking permit), 6 sq ft non-illuminated sign exemption, 22-day opening rule.
5. **One NYC Business portal** links all agencies.

## Scope limits for the demo
- One storefront café in a C1/C2 commercial overlay or C-district ground floor. Leave out residence-district-only lots.
- Indoor occupancy under 75, or exactly at the threshold to demo the Place of Assembly branch. No alcohol: SLA is a state agency and out of scope. No sidewalk café: that is DCWP Dining Out NYC, out of scope.
- NYC only. State overlays are mentioned but not modelled: NYS sales-tax Certificate of Authority, 19 NYCRR 1229 grease.
- Landmarks (LPC) review of signs and storefronts is out of scope. Note it as UNKNOWN per site.
- Fees and thresholds reflect the pages as verified 2026-12-05. Agents should cite the URL rather than treat the values as permanent.
