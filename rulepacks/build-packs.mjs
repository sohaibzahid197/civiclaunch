// Source of truth for the four authority rule packs. Every rule cites research/official-policy-sources.md (row id in `ref`).
// Run: node rulepacks/build-packs.mjs  → writes rulepacks/*.json
import { writeFileSync } from "node:fs";
import { validateRulePack } from "../packages/rule-engine/engine.mjs";
const V = "2026-12-05";
const ev = (org, title, url, section, confidence, limitation, extra = {}) => ({ org, title, url, section, verified: V, confidence, limitation, ...extra });

const NYCB_FSE = "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit";
const NYCB_FROZEN = "https://nyc-business.nyc.gov/nycbusiness/description/manufacturing-of-frozen-desserts--retail";
const NYC_OPEN = "https://www.nyc.gov/mayors-office/news/2026/07/mayor-mamdani-announces--open-for-small-business---over-50-refor.html";
const FDNY_CCS = "https://www.nyc.gov/site/fdny/business/all-certifications/per-commercialcookingsystem.page";
const FDNY_HOOD = "https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems";
const FDNY_FORM = "https://www.nyc.gov/assets/fdny/downloads/pdf/business/tm-r2-application-for-rangehood-plan-review.pdf";
const DOB_PA = "https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page";
const DOB_SIGN = "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page";
const DOB_BSIGN = "https://www.nyc.gov/site/buildings/property-or-business-owner/business-signs.page";
const DOB_BB = "https://www.nyc.gov/assets/buildings/bldgs_bulletins/bb_2009-004S.pdf";
const DOB_BB14 = "https://www.nyc.gov/assets/buildings/bldgs_bulletins/bb_2014-023.pdf";
const DOB_PACO_CAT = "https://www.nyc.gov/site/buildings/dob/project-categories-paco.page";
const NYC311_PA = "https://portal.311.nyc.gov/article/?kanumber=KA-02099";
const DOB_NOTES = "https://www.nyc.gov/assets/buildings/pdf/code_notes_eatinge_drinking_establishment.pdf";
const ZR_UG6 = "https://zr.planning.nyc.gov/node/22487";
const ZR_SIGN = "https://zr.planning.nyc.gov/article-iii/chapter-2";
const COY = "https://www.nyc.gov/assets/planning/download/pdf/plans-studies/city-of-yes/economic-opportunity/translation_current_use_group.pdf";
const DOH_OPEN = "https://www.nyc.gov/site/doh/business/food-operators/opening-a-restaurant.page";
const SNIP = "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it.";

const packs = {
zoning: {
  authority: { id: "DCP", name: "Zoning desk", full_name: "Zoning rules from the NYC Zoning Resolution (Department of City Planning)", jurisdiction: "New York City" },
  version: "1.0.0", verified: V,
  rules: [
    { id: "DCP.USE_PERMITTED", ref: "Z1", title: "Confirm a café (eating or drinking establishment) is a permitted use in your zoning district",
      condition: { always: true }, confidence: "Med",
      summary: "Eating or drinking establishments are listed in Use Group VI of the Zoning Resolution and are allowed in commercial district columns of the use table. Whether your specific district allows it must be read from the table.",
      applies_because: "Every café location must be in a district whose use table permits Use Group VI eating or drinking establishments.",
      documents: ["Your zoning district and any commercial overlay (shown on the city's zoning map)"],
      next_action: "Look up your lot's zoning district and check the Use Group VI row of the use table for that district.",
      evidence: [ev("NYC Department of City Planning", "Zoning Resolution — Use Group VI", ZR_UG6, "ZR 32-10 series (use allowances)", "Med", "Use-table symbols per district not parsed; residence-district treatment UNKNOWN.")] },
    { id: "DCP.ENTERTAINMENT", ref: "Z2", title: "Entertainment without dancing changes how the use is classified",
      condition: { fact: "has_entertainment", op: "eq", value: "yes" }, confidence: "Med",
      summary: "City of Yes (2024) moved the old Use Group 6C eating or drinking establishment with entertainment (no dancing, capacity 200 or fewer) into the new Use Group VI.",
      applies_because: "You plan entertainment, so the capacity-200 limit of the translated use group is relevant.",
      next_action: "Confirm your planned entertainment and capacity fit the translated Use Group VI category.",
      evidence: [ev("NYC Department of City Planning", "City of Yes — use group translation table", COY, "Translation table", "Med", SNIP)] },
    { id: "DCP.SIGN_ZONING", ref: "Z3", title: "Your sign must meet your district's sign regulations, even if no DOB permit is needed",
      condition: { fact: "sign_area_sqft", op: "gte", value: 0.01 }, confidence: "Med", affects: ["DOB.SIGN_PERMIT"],
      summary: "Accessory business signs must comply with the district's sign regulations (ZR 32-60 series). Caps vary by district.",
      applies_because: "You plan a business sign.",
      not_applicable_because: "You did not plan a sign.",
      next_action: "Check the sign size and illumination limits for your district before designing the sign.",
      evidence: [ev("NYC Department of City Planning", "Zoning Resolution Article III Chapter 2 — sign regulations", ZR_SIGN, "ZR 32-60 series", "Med", "Exact sub-sections UNKNOWN; caps vary by district."),
                 ev("NYC Department of Buildings", "Sign permit", DOB_SIGN, "Zoning applies to all signs", "Med-High", SNIP)] },
  ],
},
buildings: {
  authority: { id: "DOB", name: "Buildings desk", full_name: "Building, occupancy and sign rules from NYC Department of Buildings sources", jurisdiction: "New York City" },
  version: "1.0.0", verified: V,
  rules: [
    { id: "DOB.CO_EATING_DRINKING", ref: "B1/H5/F2", title: "Get a Certificate of Occupancy (or Schedule A / Letter of No Objection) that allows eating and drinking use",
      condition: { fact: "co_allows_eating_drinking", op: "ne", value: "yes" }, confidence: "High", blocking: true,
      summary: "The Health Department states no place may be used until a Certificate of Occupancy is issued, and FDNY's rangehood application must include DOB documentation approving commercial cooking use.",
      applies_because: "You have not confirmed that the space's CO already allows eating and drinking use. Health and Fire both rely on this document.",
      not_applicable_because: "You confirmed the existing CO already allows eating and drinking use. Keep a copy: Fire and Health ask for it.",
      documents: ["Certificate of Occupancy, Schedule A or Letter of No Objection showing eating/drinking use"],
      next_action: "Obtain the current CO for the space; if it does not cover eating and drinking, a DOB filing is needed before Fire and Health steps.",
      evidence: [ev("NYC Department of Health and Mental Hygiene (via NYC Business)", "Food Service Establishment Permit", NYCB_FSE, "Requirements", "High", "", { quote: "No place may be used until a Certificate of Occupancy is issued by the NYC Commissioner of Buildings" }),
                 ev("FDNY (via NYC Business)", "Rangehood fire suppression systems", FDNY_HOOD, "Apply", "Med-High", SNIP)] },
    { id: "DOB.CHANGE_OF_USE_FILING", ref: "B1", title: "Which DOB filing a change of use or alteration needs",
      condition: { always: true }, confidence: "UNKNOWN",
      summary: "A change of use needs a DOB alteration filing, but the exact filing type and trigger (Construction Code 28-118) were not verified from an official page.",
      next_action: "Ask a registered design professional or DOB which filing your renovation needs.",
      evidence: [ev("NYC Department of Buildings", "Code notes — eating and drinking establishments", DOB_NOTES, "Whole document", "Low", "Code Notes dated 12.2015 use the pre-City of Yes use groups and do not mention AC 28-118; filing trigger UNKNOWN.")] },
    { id: "DOB.PACO", ref: "B2", title: "Place of Assembly Certificate of Operation",
      condition: { any: [{ fact: "indoor_occupancy", op: "gte", value: 75 }, { fact: "outdoor_occupancy", op: "gte", value: 200 }] },
      confidence: "Med-High", depends_on: ["DOB.CO_EATING_DRINKING"], affects: ["FDNY.PA_INSPECTION"],
      summary: "Spaces with indoor or roof occupancy of 75 or more, or outdoor occupancy of 200 or more, need a Place of Assembly Certificate of Operation, filed in DOB NOW: Build. Roof terraces count toward indoor occupancy.",
      applies_because: "Your planned occupancy reaches the 75 indoor / 200 outdoor threshold.",
      not_applicable_because: "Your planned occupancy is below 75 indoor and 200 outdoor.",
      documents: ["Certificate of Occupancy for the space (assumed prerequisite; not stated on the pages checked)", "Posted capacity sign and certificate"], fees: ["Fee: UNKNOWN (not verified)"],
      next_action: "File for the Place of Assembly Certificate of Operation in DOB NOW: Build after the CO is in place.",
      evidence: [ev("NYC Department of Buildings", "Place of Assembly Certificate of Operation", DOB_PA, "AC 28-117", "Med-High", "Validity period differs between sources (see source conflicts).")
                 , ev("NYC Department of Buildings", "Project categories: Place of Assembly", DOB_PACO_CAT, "Thresholds", "Med-High", "No fee published.")] },
    { id: "DOB.SIGN_PERMIT", ref: "S1/S3", title: "Sign permit",
      condition: { any: [{ fact: "sign_illuminated", op: "eq", value: "yes" }, { fact: "sign_area_sqft", op: "gte", value: 6 }] },
      confidence: "Med-High", depends_on: ["DCP.SIGN_ZONING"],
      summary: "A DOB sign permit is required unless the sign is under 6 sq ft and not illuminated (exceptions in Construction Code 28-105.4.5). Zoning applies to all signs.",
      applies_because: "Your sign is illuminated or 6 sq ft or larger.",
      not_applicable_because: "Your sign is under 6 sq ft and not illuminated, so DOB lists it as permit-exempt (zoning still applies).",
      next_action: "Have the sign permit filed with DOB before installation.",
      evidence: [ev("NYC Department of Buildings", "Sign permit", DOB_SIGN, "Permit requirement and exceptions", "Med-High", SNIP)] },
    { id: "DOB.ILLUMINATED_SIGN_ANNUAL", ref: "S2", title: "Annual Illuminated Sign Permit for projecting illuminated signs",
      condition: { all: [{ fact: "sign_illuminated", op: "eq", value: "yes" }, { fact: "sign_projects_beyond_building_line", op: "eq", value: "yes" }] },
      confidence: "Med", depends_on: ["DOB.SIGN_PERMIT"],
      summary: "An Illuminated Sign Permit may also be required for illuminated signs that extend beyond the building line; DOB says it is renewed and billed annually.",
      applies_because: "Your sign is illuminated and projects beyond the building line.",
      fees: ["Fee: UNKNOWN (not verified)"],
      next_action: "Plan for the annual illuminated sign permit in addition to the sign permit.",
      evidence: [ev("NYC Department of Buildings", "Sign permit", DOB_SIGN, "Illuminated Sign Permit", "Med", "DOB says it \"may also be required\"; exact trigger not detailed.")] },
    { id: "DOB.GREASE_INTERCEPTOR", ref: "B4/W3", title: "Grease interceptor under the Plumbing Code",
      condition: { fact: "cooking", op: "eq", value: "grease_producing" }, confidence: "Med",
      summary: "Grease interceptors must meet the NYC Plumbing Code (PC 1003) and DEP rule 15 RCNY 19-11. Older DOB bulletins on this (2009-004, 2010-028) are superseded or rescinded for current projects.",
      applies_because: "You plan grease-producing cooking.",
      not_applicable_because: "You do not plan grease-producing cooking.",
      next_action: "Have a licensed plumber size and install a grease interceptor as part of the renovation.",
      evidence: [ev("NYC Department of Buildings", "Buildings Bulletin 2014-023 (rescinds 2010-028)", DOB_BB14, "Grease interceptors", "Med", "Current Plumbing Code section text not re-checked."),
                 ev("NYC Department of Buildings", "Buildings Bulletin 2009-004S (superseded)", DOB_BB, "History", "Low", "Superseded; shown for history only.")] },
  ],
  source_conflicts: [
    { id: "DOB.PACO_VALIDITY", title: "How long a Place of Assembly certificate is valid", rule_ids: ["DOB.PACO"],
      values: [ { value: "1 year", note: "Two DOB pages" }, { value: "Does not expire", note: "NYC 311 article KA-02099" } ],
      evidence: [ev("NYC Department of Buildings", "Place of Assembly Certificate of Operation", DOB_PA, "Validity", "Med", "DOB pages say one year."), ev("NYC 311", "Place of Assembly certificate", NYC311_PA, "Validity", "Med", "311 says the certificate does not expire.")],
      resolution: "Both agree the FDNY Place of Assembly Permit is renewed every year. Ask DOB whether the certificate itself expires." },
  ],
},
fire: {
  authority: { id: "FDNY", name: "Fire safety desk", full_name: "Fire safety rules from FDNY sources", jurisdiction: "New York City" },
  version: "1.0.0", verified: V,
  rules: [
    { id: "FDNY.HOOD_PLAN", ref: "F2", title: "Rangehood plan review — must include DOB approval of cooking use",
      condition: { fact: "cooking", op: "eq", value: "grease_producing" }, confidence: "Med-High",
      depends_on: ["DOB.CO_EATING_DRINKING"],
      summary: "The rangehood plan application must include DOB documentation approving commercial cooking use of the space: CO, Schedule A or Letter of No Objection.",
      applies_because: "A new hood system needs plan review, and FDNY requires Buildings' cooking-use approval in the application.",
      documents: ["DOB CO / Schedule A / Letter of No Objection allowing commercial cooking", "Rangehood plan (form TM-R2)"],
      fees: ["$375 for a new application (TM-R2: $210 application + $165 document processing)", "$525 Complex Technical Analysis fee, if required"],
      next_action: "Submit the rangehood plan with the DOB cooking-use document attached.",
      evidence: [ev("FDNY (via NYC Business)", "Rangehood fire suppression systems", FDNY_HOOD, "Apply", "Med-High", SNIP),
                 ev("FDNY", "TM-R2 Application for Rangehood Plan Review", FDNY_FORM, "Form (dated 02/23/21)", "Med", "Form lists $210 + $165 processing = $375.")] },
    { id: "FDNY.PROJECT_AUTH", ref: "F3", title: "Project Authorization before installing the hood suppression system",
      condition: { fact: "cooking", op: "eq", value: "grease_producing" }, confidence: "Med", depends_on: ["FDNY.HOOD_PLAN"],
      summary: "After rangehood plan approval, a Project Authorization must be requested before work. A licensed Master Fire Suppression Piping Contractor installs and tests with an FDNY inspector.",
      applies_because: "You will install a hood suppression system.",
      next_action: "Request Project Authorization after plan approval, then schedule install and test with a licensed contractor.",
      evidence: [ev("FDNY (via NYC Business)", "Rangehood fire suppression systems", FDNY_HOOD, "After approval", "Med", SNIP)] },
    { id: "FDNY.COOKING_PERMIT", ref: "F1", title: "Commercial cooking system permit",
      condition: { fact: "cooking", op: "eq", value: "grease_producing" }, confidence: "High",
      summary: "A permit is required to maintain or operate commercial cooking systems whose appliances produce grease vapors, smoke or odors needing local exhaust (fryers, char broilers, griddles, ranges, ovens). Annual inspection.",
      applies_because: "You plan grease-producing cooking that needs a hood.",
      not_applicable_because: "You do not plan cooking that needs local exhaust. Espresso machines or ventless ovens may not trigger this; confirm per appliance.",
      fees: ["$70 per year (acceptance-test fees may be added)"],
      next_action: "Apply for the commercial cooking system permit once the hood system is installed and tested.",
      evidence: [ev("FDNY", "Commercial Cooking Systems Permit", FDNY_CCS, "Permit; Fire Code 904 and 609", "High", "")] },
    { id: "FDNY.PA_INSPECTION", ref: "F4", title: "FDNY inspects a Place of Assembly within its first year",
      condition: { any: [{ fact: "indoor_occupancy", op: "gte", value: 75 }, { fact: "outdoor_occupancy", op: "gte", value: 200 }] },
      confidence: "Med", depends_on: ["DOB.PACO"],
      summary: "FDNY inspects within the first year and issues an annual Place of Assembly Permit, renewed after annual inspections.",
      applies_because: "Your occupancy makes the café a Place of Assembly.",
      not_applicable_because: "Your occupancy is below the Place of Assembly thresholds.",
      next_action: "Keep the capacity sign and certificate posted and be ready for an FDNY inspection in year one.",
      evidence: [ev("NYC Department of Buildings", "Place of Assembly Certificate of Operation", DOB_PA, "FDNY permit", "Med", "DOB page: FDNY issues a Place of Assembly Permit within one year."), ev("NYC 311", "Place of Assembly certificate", NYC311_PA, "FDNY inspection", "Med", "311: FDNY must inspect before the first year ends.")] },
  ],
  source_conflicts: [
  ],
},
health: {
  authority: { id: "DOHMH", name: "Food safety desk", full_name: "Food service rules from NYC Department of Health and Mental Hygiene sources", jurisdiction: "New York City" },
  version: "1.0.0", verified: V,
  rules: [
    { id: "DOHMH.FSE_PERMIT", ref: "H1/H3/H5", title: "Food Service Establishment permit",
      condition: { always: true }, confidence: "High", depends_on: ["DOB.CO_EATING_DRINKING", "NYS.SALES_TAX"],
      summary: "Required for any place where food is given or sold, eaten on site or taken away. You may open 22 days after applying without a pre-permit inspection; an unannounced inspection follows opening. No place may be used until a CO is issued.",
      applies_because: "A café sells food and drink.",
      documents: ["Food Protection Certificate (or course registration)", "NYS Certificate of Authority to Collect Sales Tax", "Workers' comp and disability insurance certificates naming DOHMH"],
      fees: ["$280 per year"],
      next_action: "Apply for the Food Service Establishment permit once the CO and sales-tax certificate are in hand; plan for opening 22 days after applying.",
      evidence: [ev("NYC Department of Health and Mental Hygiene (via NYC Business)", "Food Service Establishment Permit", NYCB_FSE, "Description, Requirements, Pre-permit inspection", "High", "")] },
    { id: "DOHMH.FOOD_PROTECTION", ref: "H2", title: "Certified food protection supervisor on site at all times",
      condition: { always: true }, confidence: "High", depends_on: [],
      summary: "A supervisor holding a Food Protection Certificate must be on site at all times; the certificate or course registration is submitted with the application.",
      applies_because: "Every Food Service Establishment needs one.",
      next_action: "Enrol a supervisor in the Food Protection course early: the permit application needs the certificate or registration.",
      evidence: [ev("NYC Department of Health and Mental Hygiene (via NYC Business)", "Food Service Establishment Permit", NYCB_FSE, "Requirements", "High", "")] },
    { id: "NYS.SALES_TAX", ref: "H4", title: "New York State Certificate of Authority to Collect Sales Tax",
      condition: { always: true }, confidence: "High",
      summary: "The health permit application must include a NYS Certificate of Authority with an address matching the establishment.",
      applies_because: "The Health Department requires it with the permit application.",
      next_action: "Register with NYS for sales tax before applying for the health permit.",
      evidence: [ev("NYC Department of Health and Mental Hygiene (via NYC Business)", "Food Service Establishment Permit", NYCB_FSE, "Requirements", "High", "A New York State requirement listed by the city.")] },
    { id: "DOHMH.FROZEN_DESSERT", ref: "H1", title: "Second permit to make frozen desserts",
      condition: { fact: "frozen_desserts", op: "eq", value: "yes" }, confidence: "High",
      summary: "Making frozen desserts needs a second permit, on top of the food permit, and adds $25. The city counts shakes, slushies and frozen yogurt. In July 2026 the city proposed ending this second permit, but its permit pages still require it.",
      applies_because: "You plan to make frozen desserts.",
      not_applicable_because: "You do not plan to make frozen desserts.",
      fees: ["+$25 ($12.50 if the food permit has less than six months left)"],
      next_action: "For a new café, look for \"Food Service Establishment (general): Also Manufactures Frozen Desserts\" in the online application, and ask whether a separate form is also needed: the city pages differ on that.",
      evidence: [ev("NYC Department of Health and Mental Hygiene (via NYC Business)", "Food Service Establishment Permit", NYCB_FSE, "How to Apply, Permit fees", "High", "Asks for a separate application form and payment.", { verified: "2026-12-27" }),
        ev("NYC Department of Health and Mental Hygiene (via NYC Business)", "Manufacturing of Frozen Desserts (Retail)", NYCB_FROZEN, "Who can apply online, Fees", "High", "Lets a new for-profit café apply with one combined option. Does not mention soft-serve machines.", { verified: "2026-12-27" }),
        ev("City of New York, Office of the Mayor", "OPEN for Small Business: over 50 reforms", NYC_OPEN, "Reforms for food businesses", "High", "Announced July 20, 2026 as work with the State. No page found says the permit has ended.", { verified: "2026-12-27" })] },
    { id: "DOHMH.PLAN_REVIEW", ref: "H6", title: "Health plan review before construction",
      condition: { always: true }, confidence: "UNKNOWN",
      summary: "No official NYC Health Department plan-review trigger before construction was verified. The NYC permit appears inspection-based.",
      next_action: "Ask the Health Department whether your layout should be reviewed before you build.",
      evidence: [ev("NYC Department of Health and Mental Hygiene", "Opening a restaurant", DOH_OPEN, "Overview", "Med", "Search-snippet; no plan-review rule found.")] },
  ],
},
};

for (const [name, pack] of Object.entries(packs)) {
  validateRulePack(pack);
  writeFileSync(new URL(`./${name}.json`, import.meta.url), JSON.stringify(pack, null, 2) + "\n");
  console.log(`OK ${name}: ${pack.rules.length} rules`);
}
