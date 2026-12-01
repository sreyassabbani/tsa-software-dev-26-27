# Who gets which school

## The problem

“New York City students could hold several school offers while classmates waited for one. How would you give each person a place?” The redesign team describes the earlier process and its consequences in its report. Use three fictional students and two fictional schools for the interactive case. [Abdulkadiroğlu, Pathak and Roth, *The New York City High School Match*, 2005, pp. 364–365](https://pubs.aeaweb.org/doi/10.1257/000282805774670167)

## The blank page

The learner writes instructions for moving students onto seats. By hand they can move one request, hold it at a program, release it or assign a seat. A menu would give away immediate acceptance, serial dictatorship and student- or school-proposing deferred acceptance. A permanent assignment can still be a legitimate first invention.

## Grammar

Up to five students, three programs, and distinct preference and priority orders. Each row records who acts next, which remaining option they consider, how offers compete, when a seat becomes final, what a rejected person does and when the process stops. Requests cannot repeat. Input priorities can include a published tie order supplied with the sample. Every round must consume a request or finalize a seat.

| Example input | Reading |
| --- | --- |
| “Go down this student list and give each their first school with a space.” | Fixed proposer order, best available choice, final immediately. |
| “Every kid asks their top school. Fill seats with whoever ranks highest there.” | First requests and program priority. Ask what rejected students do and when offers become final. |
| “Keep whoever asked first.” | Arrival order decides contests. Specify what happens to students entering in the same round. |
| “Give each school one turn to pick its favorite student who still needs a spot.” | Schools act in order, pick by priority. Ask what happens when a student finds a school unacceptable. |
| “Everyone asks their next pick after a no. Schools hold their favorite requests until there are no more.” | Student proposals with replacement by priority, end when active applicants are exhausted. |
| “Schools ask one kid at a time. A kid can keep a new offer and turn down the old one.” | School proposals, students hold preferred offer. Ask what a school with an empty seat does next. |
| “Take the best and move on.” | Choose best student by school priority or best program by student rank. On a full sample the orders can give different owners for the first seat. |
| “Fill it in rounds.” | Could finalize a batch at each round or carry provisional offers forward. Show the incoming higher-priority request on which those readings diverge. |
| “If there’s still space, ask people who didn't list it.” | Allow only if the sample makes acceptability explicit. Ask who may accept or decline. |

Exclude blended scores across schools, real application data, siblings as bundles and appeals. The program may leave a student unmatched.

## Friend check

Replay the requests and decisions using only the confirmed steps. Each person gets at most one seat and every seat stays within capacity. A second holder, an unexplained rejection or an empty next step pauses the run at that exact point. A valid assignment can still be unstable.

## Adversary

| Era and source | What it can try and what it shows |
| --- | --- |
| **1962.** [Gale and Shapley, pp. 12–14](https://www-users.cse.umn.edu/~reiner/Classes/GaleShapleyOriginalArticle.pdf) | Find the first student who would move to a desired school and who outranks a current holder there or could fill a vacancy. Show that student, the current assignment and the priority at the desired school. In a sample, A ranks X then Y, B only lists X, X prefers B to A, and Y admits A. With A then B and final seats, A gets X while B and X would take the match. |
| **2005.** [Abdulkadiroğlu, Pathak, Roth and Sönmez, *The Boston Public School Match*](https://doi.org/10.1257/000282805774669637) | Keep other lists fixed, then replay one student's report with two choices swapped or one removed. A break shows the two lists and a more preferred school under the student's original list. Use sample priorities and test the student-proposing claim only in the fixed-priority model. |

Both sources license an analytical test. Sample assignments illustrate the test independently of historical admissions data. Try at most 64 markets in ascending size, with one-person changes in stable list order.

## Families and repair

- **Immediate acceptance.** Winners in each round keep seats permanently. Compare assignments on cases where an applicant with higher priority arrives after a seat fills. The Boston redesign team describes this form as the earlier Boston mechanism. [Boston Public School Match, 2005](https://doi.org/10.1257/000282805774669637)
- **Student- and school-proposing deferred acceptance.** Compare complete assignments and tentative replacements on a market with two stable outcomes. The two directions can produce different outcomes. Credit the formulation in the paper and describe which side made offers in this attempt. [Gale and Shapley, 1962, pp. 11–14](https://www-users.cse.umn.edu/~reiner/Classes/GaleShapleyOriginalArticle.pdf)

Taking turns, honoring priorities on the first request, and reconsidering provisional seats are plausible revisions. Global stability and incentives ask different questions. If the program survives, report the cases checked. Put the learner's send/hold trace beside the paper's procedure after a match.

## Life and by hand

Ask two friends to rank three team roles, then add the roles' eligibility or priority lists and see where they'd land. Look up how a real school application uses choices, priorities and available seats after the reveal. [NYC Public Schools, How Students Get Offers](https://www.schools.nyc.gov/enrollment/enroll-grade-by-grade/how-students-get-offers-to-doe-public-schools)

Start offline with an empty request log. Tap a student and destination, then mark what happens to the request. Save the decision steps the learner confirms as repeatable. If a sample has no competition, test a competing request before inferring how occupied seats behave.

## Risks, cost and rule 10

**4–6 days** and roughly 350–500 engine lines across validation, replay, witness search and fingerprint modules, excluding tests. Translating who proposes and when a seat becomes final is the hard part. The simulation starts with declared rankings, priorities and capacities. School policy, equity and eligibility disputes take more than a stability check.

An opening example that automatically holds or reassigns a seat teaches the flagship move. Begin before any request and make every status change learner-authored. Never name the procedure on a button, and show the two conflicting lists or runs as the only failure evidence.
