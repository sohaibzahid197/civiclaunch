// Generated from rulepacks/zoning.json — do not edit.
export default {
  "authority": {
    "id": "DCP",
    "name": "Zoning desk",
    "full_name": "Zoning rules from the NYC Zoning Resolution (Department of City Planning)",
    "jurisdiction": "New York City"
  },
  "version": "1.0.0",
  "verified": "2026-12-05",
  "rules": [
    {
      "id": "DCP.USE_PERMITTED",
      "ref": "Z1",
      "title": "Confirm a café (eating or drinking establishment) is a permitted use in your zoning district",
      "condition": {
        "always": true
      },
      "confidence": "Med",
      "summary": "Eating or drinking establishments are listed in Use Group VI of the Zoning Resolution and are allowed in commercial district columns of the use table. Whether your specific district allows it must be read from the table.",
      "applies_because": "Every café location must be in a district whose use table permits Use Group VI eating or drinking establishments.",
      "documents": [
        "Your zoning district and any commercial overlay (shown on the city's zoning map)"
      ],
      "next_action": "Look up your lot's zoning district and check the Use Group VI row of the use table for that district.",
      "evidence": [
        {
          "org": "NYC Department of City Planning",
          "title": "Zoning Resolution — Use Group VI",
          "url": "https://zr.planning.nyc.gov/node/22487",
          "section": "ZR 32-10 series (use allowances)",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Use-table symbols per district not parsed; residence-district treatment UNKNOWN."
        }
      ]
    },
    {
      "id": "DCP.ENTERTAINMENT",
      "ref": "Z2",
      "title": "Entertainment without dancing changes how the use is classified",
      "condition": {
        "fact": "has_entertainment",
        "op": "eq",
        "value": "yes"
      },
      "confidence": "Med",
      "summary": "City of Yes (2024) moved the old Use Group 6C eating or drinking establishment with entertainment (no dancing, capacity 200 or fewer) into the new Use Group VI.",
      "applies_because": "You plan entertainment, so the capacity-200 limit of the translated use group is relevant.",
      "next_action": "Confirm your planned entertainment and capacity fit the translated Use Group VI category.",
      "evidence": [
        {
          "org": "NYC Department of City Planning",
          "title": "City of Yes — use group translation table",
          "url": "https://www.nyc.gov/assets/planning/download/pdf/plans-studies/city-of-yes/economic-opportunity/translation_current_use_group.pdf",
          "section": "Translation table",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        }
      ]
    },
    {
      "id": "DCP.SIGN_ZONING",
      "ref": "Z3",
      "title": "Your sign must meet your district's sign regulations, even if no DOB permit is needed",
      "condition": {
        "fact": "sign_area_sqft",
        "op": "gte",
        "value": 0.01
      },
      "confidence": "Med",
      "affects": [
        "DOB.SIGN_PERMIT"
      ],
      "summary": "Accessory business signs must comply with the district's sign regulations (ZR 32-60 series). Caps vary by district.",
      "applies_because": "You plan a business sign.",
      "not_applicable_because": "You did not plan a sign.",
      "next_action": "Check the sign size and illumination limits for your district before designing the sign.",
      "evidence": [
        {
          "org": "NYC Department of City Planning",
          "title": "Zoning Resolution Article III Chapter 2 — sign regulations",
          "url": "https://zr.planning.nyc.gov/article-iii/chapter-2",
          "section": "ZR 32-60 series",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Exact sub-sections UNKNOWN; caps vary by district."
        },
        {
          "org": "NYC Department of Buildings",
          "title": "Sign permit",
          "url": "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page",
          "section": "Zoning applies to all signs",
          "verified": "2026-12-05",
          "confidence": "Med-High",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        }
      ]
    }
  ]
};
