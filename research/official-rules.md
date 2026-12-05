# Open Agentic Web Challenge — Official Facts (verified 2026-12-05)

Sources fetched directly with curl on 2026-12-05: overview https://cognizant-agenticweb.devpost.com/, rules https://cognizant-agenticweb.devpost.com/rules, resources https://cognizant-agenticweb.devpost.com/resources, updates https://cognizant-agenticweb.devpost.com/updates, Q&A update https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary.

## Dates
| Fact | Value | PKT (UTC+5) | Source |
|---|---|---|---|
| Submission period | Wed Nov 11, 2026 8:00 pm PT – **Mon Jan 11, 2027 8:00 am PT** | closes **Mon Jan 11, 2027 21:00 PKT** | https://cognizant-agenticweb.devpost.com/rules §1 |
| Deadline (overview) | "January 11, 2027 at 16:00 UTC" / "Jan 11, 2027 @ 8:00am PST" | 21:00 PKT Jan 11 | https://cognizant-agenticweb.devpost.com/ |
| Judging period | Jan 11, 2027 10:00 am PT – Jan 18, 2027 5:00 pm PT | Jan 11 23:00 PKT – Jan 19 06:00 PKT | https://cognizant-agenticweb.devpost.com/rules §1 |
| Winners announced | on or around Tue Jan 19, 2027 8:00 am PT (Q&A: expected "at Davos") | Jan 19 21:00 PKT | https://cognizant-agenticweb.devpost.com/rules §1, https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary |
| Edits | Submission editable until deadline; no changes after Submission Period | — | https://cognizant-agenticweb.devpost.com/rules §5, https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary #24 |

## How long the site must stay live
- Rules: Project must be available free and without restriction for testing "until the Judging Period ends" (Jan 18, 2027 5pm PT). Source: https://cognizant-agenticweb.devpost.com/rules §4 Testing.
- Q&A #9: "Until one week after judging ends: 18 January, 5pm Pacific." (self-contradictory wording; the date given equals judging end). Judges may ask winners to keep it up longer. Source: https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary.
- **Safe plan:** keep live through at least Jan 25, 2027 and ideally indefinitely ("Sites that keep running after the challenge are a strong signal of real value").

## Prizes (,000 cash total) — https://cognizant-agenticweb.devpost.com/rules §8, https://cognizant-agenticweb.devpost.com/
| Prize | Cash | Other |
|---|---|---|
| First | $5,000 | $1,500 Mozilla Otari credits, swag, social promotion |
| Second | $3,000 | $750 Otari credits, swag, social promotion |
| Third | $2,000 | $500 Otari credits, swag, social promotion |
| Employee Prize (employees of Sponsor/Partners only) | none | $250 Otari credits, swag, social promotion |
One prize max per submission. No category/track prizes exist. Winners pay own wire/FX fees and taxes; non-US residents may need W-8BEN; sponsor may withhold for tax. (https://cognizant-agenticweb.devpost.com/rules §8)

## Eligibility — https://cognizant-agenticweb.devpost.com/rules §3
- Open to individuals at age of majority, teams, organizations; overview says "All countries/territories, excluding standard exceptions" (https://cognizant-agenticweb.devpost.com/).
- Excluded: residents where US/local law prohibits participation, "including, but not limited to, Brazil, Quebec, Russia, Crimea, Cuba, Iran, and North Korea and any other country which is comprehensively sanctioned by" OFAC.
- **Pakistan: not named in the exclusion list and is not a comprehensively OFAC-sanctioned country, so Pakistan residents appear ELIGIBLE (inference from text; no explicit mention of Pakistan).** Winners must still pass identity verification/affidavit and handle FX/banking regulations themselves.
- Excluded also: sponsor/promotion entities' staff and families, judges and their teams. Partner employees -> Employee Prize only.

## Judging — https://cognizant-agenticweb.devpost.com/rules §6 (criteria also on https://cognizant-agenticweb.devpost.com/)
- Methods may include expert panels, peer review, "automated AI-driven analysis". One or more rounds.
- **Stage One:** pass/fail — is the Project a conforming open agentic website per Submission Requirements. (Q&A: "An automated script will first filter out invalid submissions.")
- **Stage Two:** "equally weighted criteria" (25% each):
  1. **Technological Implementation:** "How well is the project built, and how effectively does it use the open agentic web specification?"
  2. **Design:** "Does the project deliver a complete, coherent product experience not just a technical proof of concept?"
  3. **Potential Impact:** "Does the project make a credible, specific case for solving a real problem for a real audience and does the solution actually address it based on what's demonstrated? Does the project include any tools or services the Entrant built and shared with the community while creating the Project?"
  4. **Quality of the Idea:** "Is this a creative, non-obvious use of an open agentic website and does the team show genuine understanding of the problem space?"
- Tie-break: compare criteria in the order above, then judge vote.
- Q&A (non-binding) lists "Community contribution" as a 5th bullet; the rules fold it into Potential Impact. Rules prevail (https://cognizant-agenticweb.devpost.com/rules §11).
- Q&A guidance: judges value **usefulness** most; first look at submission text/description; automated tools may rank submissions depending on volume; judges reviewed after deadline over ~1 week; "show a problem agents solve that the plain site can't". (https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary #2-5)
- Judges listed: Babak Hodjat (Chief AI Officer, Cognizant), Ramesh Raskar (MIT, Project NANDA), Risto Miikkulainen (UT Austin). (https://cognizant-agenticweb.devpost.com/)

## Submission requirements — https://cognizant-agenticweb.devpost.com/rules §4, https://cognizant-agenticweb.devpost.com/
- Working open agentic website with standard web tech conforming to the spec at https://github.com/cognizant-ai-labs/agentic-web **as of the start of the Submission Period**.
- Public URL containing: a publicly accessible conforming `.json` agent-network file; a `runtime` file that runs the network in browser; an interface for users/agents; optional LLM/key config UI; network should interact with the website, optionally with other agentic sites and/or be callable by them.
- Q&A #10: also need an `actions.json` if agents take actions on your site. Connections to other networks must ask user consent (#15). BYOK model: site should not supply tokens (#17).
- Text description of features/functionality.
- **Video: less than 2 minutes** (judges not required to watch beyond 2 min), shows project running in a browser, entrant explaining it, public on **YouTube**, no unlicensed trademarks/music.
  - Conflict: overview says explanation "must include the Entrant explaining the Project (not AI generated)"; Q&A #7 says "A voiceover tool is fine". **Safe: record your own voice.**
- One or more screenshots.
- If using Mozilla Otari: Otari account email + 1–2 sentences on a problem faced.
- Optional: link additional tools/services shared with the community (counts under Potential Impact).
- English (or translations). Must run consistently in a current browser and match the video/description.
- **Code repo: UNVERIFIED as a required field** — rules do not explicitly require a repo link. **License: UNVERIFIED** — no specific license is mandated; overview says "Everything you build is open source" and FAQ says "Who owns my project? You do." Open-source use must comply with licenses.

## Pre-existing work — https://cognizant-agenticweb.devpost.com/rules §4 "New & Existing"
Must be newly created, or if it existed before Nov 11, 2026, "significantly updated after the start of the Hackathon Submission Period"; entrants should explain the updates. Must not be developed with financial/preferential support from the Sponsor.

## Teams / multiple entries — https://cognizant-agenticweb.devpost.com/rules §3-4, https://cognizant-agenticweb.devpost.com/resources
Teams allowed; appoint one Representative; prize paid to Representative who splits it. An individual may be on multiple teams and also enter solo. Multiple submissions allowed if "substantially different". Third-party technical help allowed if work is entrant's own. AI coding assistants allowed (Q&A #13). Synthetic/sample data acceptable (Q&A #13).

## Validator — https://cognizant-agenticweb.devpost.com/updates/47965-office-hour-nov-24-9am-pt-q-a-summary #11
- Repo skill includes a validation script: https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website/scripts
- Community validators (e.g. Agent Atlas) check compliance and external reachability.
- "An official, simpler validation tool is planned before the deadline" — **UNVERIFIED whether released yet.**

## Other
- Participants: 3,425 at fetch time (https://cognizant-agenticweb.devpost.com/).
- Support: Devpost Discussions, GitHub issues/discussions, Slack (link on https://cognizant-agenticweb.devpost.com/resources).
- Project gallery (https://cognizant-agenticweb.devpost.com/project-gallery): **not published** ("The hackathon managers haven't published this gallery yet") as of 2026-12-05.
