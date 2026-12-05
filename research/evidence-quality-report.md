# Evidence quality report: NYC (2026-12-05)

| Dept | Readiness for an agent | Why |
|---|---|---|
| Fire (FDNY) | **Strong** | Fetched permit page with a clear trigger (grease-producing appliances with exhaust), $70 fee and annual inspection. Explicit DOB dependency. Only gap is the rangehood fee conflict ($210 vs $375). |
| Food/Health (DOHMH) | **Strong** | Fetched page with $280 fee, Food Protection Certificate rule, 22-day rule and CO requirement. Gap: no verified construction plan-review trigger. |
| Building (DOB) | **Moderate** | Place of Assembly threshold (75/200) and CO requirements are solid. Change-of-use / alteration trigger text (AC 28-118) and the eating-establishment code-notes PDF were not extracted. Fees UNKNOWN. |
| Signage (DOB + ZR) | **Moderate** | 6 sq ft non-illuminated exemption and "zoning still applies" are clear. District caps need ZR 32-60 parsing per district. Fees UNKNOWN. |
| Zoning (DCP) | **Moderate** | Best machine-readable source (zr.planning.nyc.gov per-node pages). The district-by-district permitted/special-permit mapping for UG VI still has to be parsed. A real address also needs a zoning-district lookup (ZoLa / MapPLUTO), which was not verified here. |
| Waste (DSNY/DEP) | **Weak-Moderate** | Rules exist and are official. Whether a small café is covered by organics rules, CWZ status for the café's zone, and the 15 RCNY 19-11 text all need direct reading. |

## Recommended next fetches
1. ZR 32-10 use table.
2. AC 28-105.4.5 and 28-118.
3. 15 RCNY 19-11 text.
4. DSNY organics rule PDF for coverage tiers.
5. Text extraction of the DOB code-notes PDF.

## Methodological note
Many entries come from search snippets of official pages rather than full fetches. Agents should re-fetch them at runtime and cite the URL.
