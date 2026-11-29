# How Software Development is judged

Everything here comes from the [2027 & 2028 guide and rating form](../rules/hs-software-development-guide-2027-2028.pdf) (pp. 325–329) unless it's marked *verify*. The theme's exact wording is in [SOFTWARE_DEV_PROMPT.md](../../SOFTWARE_DEV_PROMPT.md). We choose the skill and the audience.

## The rating form (160 points)

Each line is scored 1–10 and multiplied. A 9–10 needs the form's "exemplary" wording.

| Line | × | Pts | Exemplary means | What we do about it |
| --- | --- | --- | --- | --- |
| Creativity | 2 | 20 | "exudes creativity and originality" around the theme | A mechanism judges haven't seen. Not a quiz app with a theme. |
| Software Coding Practices | 2 | 20 | requirements, design, implementation and testing | Keep artifacts as we go: requirements from real learners, the spec, reviewed PRs, tests and a test report. |
| Complexity | 2 | 20 | "complex, resulting in a highly functional product" | Algorithms we wrote, shown running live. |
| Technical Skill | 1 | 10 | "software flow is constant and logical" | No hitches in two consecutive runs. |
| Code Documentation | 2 | 20 | commenting, structure, formatting, readability | Every file, not only the showcase modules. A root README with a code tour. |
| Resources and AI Reflection | 1 | 10 | critically evaluates how AI shaped decisions, with ethics | A 4-page PDF. Log every AI use from day one. |
| Organization and Knowledge | 1 | 10 | all presenters understand the project and answer thoughtfully | Everyone can explain the design, what the tests establish, and what remains open about learning. |
| Articulation | 1 | 10 | "clear, concise, easy-to-follow" | All four required headings fit in 6:30. |
| Team Participation | 1 | 10 | equal roles in answering | Each presenter answers at least one question. |
| **Coding Explanation** | **3** | **30** | explains the purpose and construction of the code *the judges choose* | The biggest line. Judges pick from all the code we submitted. |

**Where the points are:**
- **90 points depend on code being ours, readable and explainable** (Complexity, Coding Practices, Code Documentation, Coding Explanation). If the core of the product is an API call, there's nothing to explain.
- **Agent-written code raises the Coding Explanation risk**, because judges have more code to pick from. Keep a small core the team owns line by line, and run the cold-pick drill in [presentation.md](presentation.md) every week.
- **Nothing scores looks.** Polish shows up only through Technical Skill, Articulation and first impressions. The hours go into the engine, the tests, and being able to explain them.
- **No line scores benefit directly**, but the Evaluation list names "overall benefit of the work" and "how well the problem identified is solved" (p. 326). Learning evidence earns points through Creativity and Organization and Knowledge, and it keeps the question period from collapsing.

## Hard rules

- **Format:** 7 minutes of presentation plus 3 of questions, at most 3 presenters, timed with a stopwatch. Two or more judges, and at least one question about our code (p. 325).
- **Two rounds, both live:** every team presents in the preliminary round, and the 12 semifinalists present again under the same procedure (pp. 325–326, 329). Judges evaluate independently and may ask questions. We can choose the order of our prepared demonstrations and should be ready to stop and explain a result.
- **Required contents:** design process, end-user applications, a demonstration, and information on the design (p. 326 G).
- **Hardware:** we bring it all. The laptop runs on battery only, and the setup fits in 2'×2'×2'; the coordinator has a measuring tape (pp. 326, 329).
- **No Wi-Fi from the venue.** A hotspot is allowed with an alternate plan (p. 326 D). Rehearse the scored run on the installed offline build. [Demo setup](demo.md#network-and-fallback)
- **Go/no-go:** "Computer hardware is present" is the only check (p. 327).
- **National mid-May submission:** submit a repo URL or a PDF of the code and the Resources and AI Reflection PDF (4 pages max) by 11:59pm ET on the designated date (pp. 325–326). The guide asks for accessible, executable raw code and lets judges choose what to ask about from the submission. Verify separately what State and the school will collect.
- **Penalties:** a rule violation costs 20% (32 points) or disqualifies the entry (pp. 328–329). TSA attire is required (p. 325).
- **GenAI is permitted**, under the General Rules section we haven't read yet (p. 326).

## Georgia and logistics (not in the guide; verify in myGATSA)

- **Georgia State freeze:** Feb 12, 2027, 9:00 PM. State is Mar 17–20, 2027, in Athens. Nationals is June 23–27, 2027, in Orlando.
- **Paperwork:** Plan of Work Log and the advisor-signed Student Copyright Checklist.
- **Unconfirmed:** setup "typically 5 minutes", the specific dress-code items, the upload format for State, and whether a LAN-only travel router counts as a "hotspot". Ask the coordinator.

## The judges

They could be parents, math teachers, or PhDs in fields unrelated to ours. Assume a tired non-expert sitting at the table who will use a device if handed one. That means:
- The first interaction works within 10 seconds with no instructions.
- Breadth counts only when it's coherent and visible: many features on one engine, not a menu of unrelated mini-games.
- Keep a 3-minute version for when events run late.

## What we don't know yet

- We haven't watched a single past Nationals Software Development finalist. Watch 3–5 before locking the demo.
- We haven't read the General Rules on GenAI or the reflection form.
