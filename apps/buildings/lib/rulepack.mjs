// Generated from rulepacks/buildings.json — do not edit.
export default {
  "authority": {
    "id": "DOB",
    "name": "Buildings desk",
    "full_name": "Building, occupancy and sign rules from NYC Department of Buildings sources",
    "jurisdiction": "New York City"
  },
  "version": "1.0.0",
  "verified": "2026-12-05",
  "rules": [
    {
      "id": "DOB.CO_EATING_DRINKING",
      "ref": "B1/H5/F2",
      "title": "Get a Certificate of Occupancy (or Schedule A / Letter of No Objection) that allows eating and drinking use",
      "condition": {
        "fact": "co_allows_eating_drinking",
        "op": "ne",
        "value": "yes"
      },
      "confidence": "High",
      "blocking": true,
      "summary": "The Health Department states no place may be used until a Certificate of Occupancy is issued, and FDNY's rangehood application must include DOB documentation approving commercial cooking use.",
      "applies_because": "You have not confirmed that the space's CO already allows eating and drinking use. Health and Fire both rely on this document.",
      "not_applicable_because": "You confirmed the existing CO already allows eating and drinking use. Keep a copy: Fire and Health ask for it.",
      "documents": [
        "Certificate of Occupancy, Schedule A or Letter of No Objection showing eating/drinking use"
      ],
      "next_action": "Obtain the current CO for the space; if it does not cover eating and drinking, a DOB filing is needed before Fire and Health steps.",
      "evidence": [
        {
          "org": "NYC Department of Health and Mental Hygiene (via NYC Business)",
          "title": "Food Service Establishment Permit",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit",
          "section": "Requirements",
          "verified": "2026-12-05",
          "confidence": "High",
          "limitation": "",
          "quote": "No place may be used until a Certificate of Occupancy is issued by the NYC Commissioner of Buildings"
        },
        {
          "org": "FDNY (via NYC Business)",
          "title": "Rangehood fire suppression systems",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/rangehood-fire-suppression-systems",
          "section": "Apply",
          "verified": "2026-12-05",
          "confidence": "Med-High",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        }
      ]
    },
    {
      "id": "DOB.CHANGE_OF_USE_FILING",
      "ref": "B1",
      "title": "Which DOB filing a change of use or alteration needs",
      "condition": {
        "always": true
      },
      "confidence": "UNKNOWN",
      "summary": "A change of use needs a DOB alteration filing, but the exact filing type and trigger (Construction Code 28-118) were not verified from an official page.",
      "next_action": "Ask a registered design professional or DOB which filing your renovation needs.",
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Code notes — eating and drinking establishments",
          "url": "https://www.nyc.gov/assets/buildings/pdf/code_notes_eatinge_drinking_establishment.pdf",
          "section": "Whole document",
          "verified": "2026-12-05",
          "confidence": "Low",
          "limitation": "Code Notes dated 12.2015 use the pre-City of Yes use groups and do not mention AC 28-118; filing trigger UNKNOWN."
        }
      ]
    },
    {
      "id": "DOB.PACO",
      "ref": "B2",
      "title": "Place of Assembly Certificate of Operation",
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
      "confidence": "Med-High",
      "depends_on": [
        "DOB.CO_EATING_DRINKING"
      ],
      "affects": [
        "FDNY.PA_INSPECTION"
      ],
      "summary": "Spaces with indoor or roof occupancy of 75 or more, or outdoor occupancy of 200 or more, need a Place of Assembly Certificate of Operation, filed in DOB NOW: Build. Roof terraces count toward indoor occupancy.",
      "applies_because": "Your planned occupancy reaches the 75 indoor / 200 outdoor threshold.",
      "not_applicable_because": "Your planned occupancy is below 75 indoor and 200 outdoor.",
      "documents": [
        "Certificate of Occupancy for the space (assumed prerequisite; not stated on the pages checked)",
        "Posted capacity sign and certificate"
      ],
      "fees": [
        "Fee: UNKNOWN (not verified)"
      ],
      "next_action": "File for the Place of Assembly Certificate of Operation in DOB NOW: Build after the CO is in place.",
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Place of Assembly Certificate of Operation",
          "url": "https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page",
          "section": "AC 28-117",
          "verified": "2026-12-05",
          "confidence": "Med-High",
          "limitation": "Validity period differs between sources (see source conflicts)."
        },
        {
          "org": "NYC Department of Buildings",
          "title": "Project categories: Place of Assembly",
          "url": "https://www.nyc.gov/site/buildings/dob/project-categories-paco.page",
          "section": "Thresholds",
          "verified": "2026-12-05",
          "confidence": "Med-High",
          "limitation": "No fee published."
        }
      ]
    },
    {
      "id": "DOB.SIGN_PERMIT",
      "ref": "S1/S3",
      "title": "Sign permit",
      "condition": {
        "any": [
          {
            "fact": "sign_illuminated",
            "op": "eq",
            "value": "yes"
          },
          {
            "fact": "sign_area_sqft",
            "op": "gte",
            "value": 6
          }
        ]
      },
      "confidence": "Med-High",
      "depends_on": [
        "DCP.SIGN_ZONING"
      ],
      "summary": "A DOB sign permit is required unless the sign is under 6 sq ft and not illuminated (exceptions in Construction Code 28-105.4.5). Zoning applies to all signs.",
      "applies_because": "Your sign is illuminated or 6 sq ft or larger.",
      "not_applicable_because": "Your sign is under 6 sq ft and not illuminated, so DOB lists it as permit-exempt (zoning still applies).",
      "next_action": "Have the sign permit filed with DOB before installation.",
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Sign permit",
          "url": "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page",
          "section": "Permit requirement and exceptions",
          "verified": "2026-12-05",
          "confidence": "Med-High",
          "limitation": "Official page wording obtained via search result on the official domain; full page not fetched. Re-verify before relying on it."
        }
      ]
    },
    {
      "id": "DOB.ILLUMINATED_SIGN_ANNUAL",
      "ref": "S2",
      "title": "Annual Illuminated Sign Permit for projecting illuminated signs",
      "condition": {
        "all": [
          {
            "fact": "sign_illuminated",
            "op": "eq",
            "value": "yes"
          },
          {
            "fact": "sign_projects_beyond_building_line",
            "op": "eq",
            "value": "yes"
          }
        ]
      },
      "confidence": "Med",
      "depends_on": [
        "DOB.SIGN_PERMIT"
      ],
      "summary": "An Illuminated Sign Permit may also be required for illuminated signs that extend beyond the building line; DOB says it is renewed and billed annually.",
      "applies_because": "Your sign is illuminated and projects beyond the building line.",
      "fees": [
        "Fee: UNKNOWN (not verified)"
      ],
      "next_action": "Plan for the annual illuminated sign permit in addition to the sign permit.",
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Sign permit",
          "url": "https://www.nyc.gov/site/buildings/property-or-business-owner/sign-permit.page",
          "section": "Illuminated Sign Permit",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "DOB says it \"may also be required\"; exact trigger not detailed."
        }
      ]
    },
    {
      "id": "DOB.GREASE_INTERCEPTOR",
      "ref": "B4/W3",
      "title": "Grease interceptor under the Plumbing Code",
      "condition": {
        "fact": "cooking",
        "op": "eq",
        "value": "grease_producing"
      },
      "confidence": "Med",
      "summary": "Grease interceptors must meet the NYC Plumbing Code (PC 1003) and DEP rule 15 RCNY 19-11. Older DOB bulletins on this (2009-004, 2010-028) are superseded or rescinded for current projects.",
      "applies_because": "You plan grease-producing cooking.",
      "not_applicable_because": "You do not plan grease-producing cooking.",
      "next_action": "Have a licensed plumber size and install a grease interceptor as part of the renovation.",
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Buildings Bulletin 2014-023 (rescinds 2010-028)",
          "url": "https://www.nyc.gov/assets/buildings/bldgs_bulletins/bb_2014-023.pdf",
          "section": "Grease interceptors",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Current Plumbing Code section text not re-checked."
        },
        {
          "org": "NYC Department of Buildings",
          "title": "Buildings Bulletin 2009-004S (superseded)",
          "url": "https://www.nyc.gov/assets/buildings/bldgs_bulletins/bb_2009-004S.pdf",
          "section": "History",
          "verified": "2026-12-05",
          "confidence": "Low",
          "limitation": "Superseded; shown for history only."
        }
      ]
    }
  ],
  "source_conflicts": [
    {
      "id": "DOB.PACO_VALIDITY",
      "title": "How long a Place of Assembly certificate is valid",
      "rule_ids": [
        "DOB.PACO"
      ],
      "values": [
        {
          "value": "1 year",
          "note": "Two DOB pages"
        },
        {
          "value": "Does not expire",
          "note": "NYC 311 article KA-02099"
        }
      ],
      "evidence": [
        {
          "org": "NYC Department of Buildings",
          "title": "Place of Assembly Certificate of Operation",
          "url": "https://www.nyc.gov/site/buildings/property-or-business-owner/place-of-assembly-certificate-of-operation.page",
          "section": "Validity",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "DOB pages say one year."
        },
        {
          "org": "NYC 311",
          "title": "Place of Assembly certificate",
          "url": "https://portal.311.nyc.gov/article/?kanumber=KA-02099",
          "section": "Validity",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "311 says the certificate does not expire."
        }
      ],
      "resolution": "Both agree the FDNY Place of Assembly Permit is renewed every year. Ask DOB whether the certificate itself expires."
    }
  ]
};
