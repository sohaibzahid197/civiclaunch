// Generated from rulepacks/fire.json — do not edit.
export default {
  "authority": {
    "id": "FDNY",
    "name": "Fire safety desk",
    "full_name": "Fire safety rules from FDNY sources",
    "jurisdiction": "New York City"
  },
  "version": "1.0.0",
  "verified": "2026-12-05",
  "rules": [
    {
      "id": "FDNY.HOOD_PLAN",
      "ref": "F2",
      "title": "Rangehood plan review — must include DOB approval of cooking use",
      "condition": {
        "fact": "cooking",
        "op": "eq",
        "value": "grease_producing"
      },
      "confidence": "Med-High",
      "depends_on": [
        "DOB.CO_EATING_DRINKING"
      ],
      "summary": "Since 8/2/21 the rangehood plan application must include DOB documentation approving commercial cooking use of the space: CO, Schedule A or Letter of No Objection.",
      "applies_because": "A new hood system needs plan review, and FDNY requires Buildings' cooking-use approval in the application.",
      "documents": [
        "DOB CO / Schedule A / Letter of No Objection allowing commercial cooking",
        "Rangehood plan (form TM-R2)"
      ],
      "fees": [
        "Plan review fee: $375 or $210 — official sources disagree (see source conflicts)"
      ],
      "next_action": "Submit the rangehood plan with the DOB cooking-use document attached.",
      "evidence": [
        {
          "org": "FDNY (via NYC Business)",
          "title": "Rangehood fire suppression systems",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems",
          "section": "Apply",
          "verified": "2026-12-05",
          "confidence": "Med-High",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        },
        {
          "org": "FDNY",
          "title": "TM-R2 Application for Rangehood Plan Review",
          "url": "https://www.nyc.gov/assets/fdny/downloads/pdf/business/tm-r2-application-for-rangehood-plan-review.pdf",
          "section": "Form (dated 02/23/21)",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Form fee differs from current page."
        }
      ]
    },
    {
      "id": "FDNY.PROJECT_AUTH",
      "ref": "F3",
      "title": "Project Authorization before installing the hood suppression system",
      "condition": {
        "fact": "cooking",
        "op": "eq",
        "value": "grease_producing"
      },
      "confidence": "Med",
      "depends_on": [
        "FDNY.HOOD_PLAN"
      ],
      "summary": "After rangehood plan approval, a Project Authorization must be requested before work. A licensed Master Fire Suppression Piping Contractor installs and tests with an FDNY inspector.",
      "applies_because": "You will install a hood suppression system.",
      "next_action": "Request Project Authorization after plan approval, then schedule install and test with a licensed contractor.",
      "evidence": [
        {
          "org": "FDNY (via NYC Business)",
          "title": "Rangehood fire suppression systems",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems",
          "section": "After approval",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        }
      ]
    },
    {
      "id": "FDNY.COOKING_PERMIT",
      "ref": "F1",
      "title": "Commercial cooking system permit",
      "condition": {
        "fact": "cooking",
        "op": "eq",
        "value": "grease_producing"
      },
      "confidence": "High",
      "summary": "A permit is required to maintain or operate commercial cooking systems whose appliances produce grease vapors, smoke or odors needing local exhaust (fryers, char broilers, griddles, ranges, ovens). Annual inspection.",
      "applies_because": "You plan grease-producing cooking that needs a hood.",
      "not_applicable_because": "You do not plan cooking that needs local exhaust. Espresso machines or ventless ovens may not trigger this; confirm per appliance.",
      "fees": [
        "$70 per year (acceptance-test fees may be added)"
      ],
      "next_action": "Apply for the commercial cooking system permit once the hood system is installed and tested.",
      "evidence": [
        {
          "org": "FDNY",
          "title": "Commercial Cooking Systems Permit",
          "url": "https://www.nyc.gov/site/fdny/business/all-certifications/per-commercialcookingsystem.page",
          "section": "Permit; Fire Code 904 and 609",
          "verified": "2026-12-05",
          "confidence": "High",
          "limitation": ""
        }
      ]
    },
    {
      "id": "FDNY.PA_INSPECTION",
      "ref": "F4",
      "title": "FDNY inspects a Place of Assembly within its first year",
      "condition": {
        "any": [
          {
            "fact": "indoor_occupancy",
            "op": "gte",
            "value": 75
          },
          {
            "fact": "outdoor_occupancy",
            "op": "gte",
            "value": 200
          }
        ]
      },
      "confidence": "Med",
      "depends_on": [
        "DOB.PACO"
      ],
      "summary": "Where a Place of Assembly certificate applies, FDNY inspects within the first year.",
      "applies_because": "Your occupancy makes the café a Place of Assembly.",
      "not_applicable_because": "Your occupancy is below the Place of Assembly thresholds.",
      "next_action": "Keep the capacity sign and certificate posted and be ready for an FDNY inspection in year one.",
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Place of Assembly Certificate of Operation",
          "url": "https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page",
          "section": "FDNY inspection",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Stated on the DOB page, not an FDNY page."
        }
      ]
    }
  ],
  "source_conflicts": [
    {
      "id": "FDNY.HOOD_PLAN_FEE",
      "title": "Rangehood plan review fee",
      "rule_ids": [
        "FDNY.HOOD_PLAN"
      ],
      "values": [
        {
          "value": "$375",
          "note": "Current NYC Business page"
        },
        {
          "value": "$210",
          "note": "TM-R2 form dated 02/23/21"
        }
      ],
      "evidence": [
        {
          "org": "FDNY (via NYC Business)",
          "title": "Rangehood fire suppression systems",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems",
          "section": "Fees",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        },
        {
          "org": "FDNY",
          "title": "TM-R2 form",
          "url": "https://www.nyc.gov/assets/fdny/downloads/pdf/business/tm-r2-application-for-rangehood-plan-review.pdf",
          "section": "Fee line",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Older form."
        }
      ],
      "resolution": "The newer page is more likely current; confirm with FDNY before paying."
    }
  ]
};
