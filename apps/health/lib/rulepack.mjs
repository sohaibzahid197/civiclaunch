// Generated from rulepacks/health.json — do not edit.
export default {
  "authority": {
    "id": "DOHMH",
    "name": "Food safety desk",
    "full_name": "Food service rules from NYC Department of Health and Mental Hygiene sources",
    "jurisdiction": "New York City"
  },
  "version": "1.0.0",
  "verified": "2026-12-05",
  "rules": [
    {
      "id": "DOHMH.FSE_PERMIT",
      "ref": "H1/H3/H5",
      "title": "Food Service Establishment permit",
      "condition": {
        "always": true
      },
      "confidence": "High",
      "depends_on": [
        "DOB.CO_EATING_DRINKING",
        "NYS.SALES_TAX"
      ],
      "summary": "Required for any place where food is given or sold, eaten on site or taken away. You may open 22 days after applying without a pre-permit inspection; an unannounced inspection follows opening. No place may be used until a CO is issued.",
      "applies_because": "A café sells food and drink.",
      "documents": [
        "Food Protection Certificate (or course registration)",
        "NYS Certificate of Authority to Collect Sales Tax",
        "Workers' comp and disability insurance certificates naming DOHMH"
      ],
      "fees": [
        "$280 per year"
      ],
      "next_action": "Apply for the Food Service Establishment permit once the CO and sales-tax certificate are in hand; plan for opening 22 days after applying.",
      "evidence": [
        {
          "org": "NYC Department of Health and Mental Hygiene (via NYC Business)",
          "title": "Food Service Establishment Permit",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit",
          "section": "Description, Requirements, Pre-permit inspection",
          "verified": "2026-12-05",
          "confidence": "High",
          "limitation": ""
        }
      ]
    },
    {
      "id": "DOHMH.FOOD_PROTECTION",
      "ref": "H2",
      "title": "Certified food protection supervisor on site at all times",
      "condition": {
        "always": true
      },
      "confidence": "High",
      "depends_on": [],
      "summary": "A supervisor holding a Food Protection Certificate must be on site at all times; the certificate or course registration is submitted with the application.",
      "applies_because": "Every Food Service Establishment needs one.",
      "next_action": "Enrol a supervisor in the Food Protection course early: the permit application needs the certificate or registration.",
      "evidence": [
        {
          "org": "NYC Department of Health and Mental Hygiene (via NYC Business)",
          "title": "Food Service Establishment Permit",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit",
          "section": "Requirements",
          "verified": "2026-12-05",
          "confidence": "High",
          "limitation": ""
        }
      ]
    },
    {
      "id": "NYS.SALES_TAX",
      "ref": "H4",
      "title": "New York State Certificate of Authority to Collect Sales Tax",
      "condition": {
        "always": true
      },
      "confidence": "High",
      "summary": "The health permit application must include a NYS Certificate of Authority with an address matching the establishment.",
      "applies_because": "The Health Department requires it with the permit application.",
      "next_action": "Register with NYS for sales tax before applying for the health permit.",
      "evidence": [
        {
          "org": "NYC Department of Health and Mental Hygiene (via NYC Business)",
          "title": "Food Service Establishment Permit",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit",
          "section": "Requirements",
          "verified": "2026-12-05",
          "confidence": "High",
          "limitation": "A New York State requirement listed by the city."
        }
      ]
    },
    {
      "id": "DOHMH.FROZEN_DESSERT",
      "ref": "H1",
      "title": "Second permit to make frozen desserts",
      "condition": {
        "fact": "frozen_desserts",
        "op": "eq",
        "value": "yes"
      },
      "confidence": "High",
      "summary": "Making frozen desserts needs a second permit, on top of the food permit, and adds $25. The city counts shakes, slushies and frozen yogurt. In July 2026 the city proposed ending this second permit, but its permit pages still require it.",
      "applies_because": "You plan to make frozen desserts.",
      "not_applicable_because": "You do not plan to make frozen desserts.",
      "fees": [
        "+$25 ($12.50 if the food permit has less than six months left)"
      ],
      "next_action": "For a new café, look for \"Food Service Establishment (general): Also Manufactures Frozen Desserts\" in the online application, and ask whether a separate form is also needed: the city pages differ on that.",
      "evidence": [
        {
          "org": "NYC Department of Health and Mental Hygiene (via NYC Business)",
          "title": "Food Service Establishment Permit",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/food-service-establishment-permit",
          "section": "How to Apply, Permit fees",
          "verified": "2026-12-27",
          "confidence": "High",
          "limitation": "Asks for a separate application form and payment."
        },
        {
          "org": "NYC Department of Health and Mental Hygiene (via NYC Business)",
          "title": "Manufacturing of Frozen Desserts (Retail)",
          "url": "https://nyc-business.nyc.gov/nycbusiness/description/manufacturing-of-frozen-desserts--retail",
          "section": "Who can apply online, Fees",
          "verified": "2026-12-27",
          "confidence": "High",
          "limitation": "Lets a new for-profit café apply with one combined option. Does not mention soft-serve machines."
        },
        {
          "org": "City of New York, Office of the Mayor",
          "title": "OPEN for Small Business: over 50 reforms",
          "url": "https://www.nyc.gov/mayors-office/news/2026/07/mayor-mamdani-announces--open-for-small-business---over-50-refor.html",
          "section": "Reforms for food businesses",
          "verified": "2026-12-27",
          "confidence": "High",
          "limitation": "Announced July 20, 2026 as work with the State. No page found says the permit has ended."
        }
      ]
    },
    {
      "id": "DOHMH.PLAN_REVIEW",
      "ref": "H6",
      "title": "Health plan review before construction",
      "condition": {
        "always": true
      },
      "confidence": "UNKNOWN",
      "summary": "No official NYC Health Department plan-review trigger before construction was verified. The NYC permit appears inspection-based.",
      "next_action": "Ask the Health Department whether your layout should be reviewed before you build.",
      "evidence": [
        {
          "org": "NYC Department of Health and Mental Hygiene",
          "title": "Opening a restaurant",
          "url": "https://www.nyc.gov/site/doh/business/food-operators/opening-a-restaurant.page",
          "section": "Overview",
          "verified": "2026-12-05",
          "confidence": "Med",
          "limitation": "Search-snippet; no plan-review rule found."
        }
      ]
    }
  ]
};
