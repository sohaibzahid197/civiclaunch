# Known Limitations
- One city (NYC), one business type (small café), 4 authorities; waste/sanitation deferred (weak evidence).
- Many NYC rules come from official pages read via search results, not full fetches; marked in each rule's limitation and must be re-verified (scheduled Dec 15 and Jan 4).
- Zoning: use-table per district is not parsed; CivicLaunch tells the owner to confirm, never asserts a district allows the use.
- Two rules are UNKNOWN (DOB change-of-use filing type; DOHMH pre-construction plan review). Fees for Place of Assembly and illuminated signs UNKNOWN.
- Local testing: Fire/Health share host names with other sites on different ports; the reference runtime's key cookie is per host, so test with a low-limit key locally. Production uses separate HTTPS hosts.
- The reference runtime sets no timeout on partner files; CivicLaunch's keyless path adds its own 20 s timeout.
- Consent cards on the keyless path are CivicLaunch's own UI (spec allows alternative consent interfaces); the chat path uses the runtime's cards.
