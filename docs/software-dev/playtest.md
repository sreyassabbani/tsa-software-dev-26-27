# Debugging prototype playtest

## What the product does

The [prototype](../../prototype/index.html) is an offline website for intro CS learners. Each participant predicts a result for a new input, finds a buggy line, chooses a fix, and explains the discrepancy. Fixed test receipts show the result of each candidate edit. The default review also explains the cause and shows two authored program states. The browser does not execute Python.

## Run the session

1. Open [trace feedback](../../prototype/index.html?feedback=trace) or [test-results feedback](../../prototype/index.html?feedback=tests) in a browser. For a local file, append the query string to its file URL if the editor opens Markdown links in a file viewer. Both conditions use the same code, puzzles, choices, and receipt. Only the trace condition adds the before-and-after states and the explanation.
2. Recruit 10–12 intro CS learners. Assign roughly half to each condition and give them the same practice time. Use short participant IDs. Record answers and observations separately with the participant's agreement. The website keeps completion totals in memory and does not save or send written explanations.
3. Give both groups equivalent untimed baseline items before practice and five unseen items the next day. Include unfamiliar code and bug patterns outside the practice set. Let learners explain and propose valid fixes in their own words.
4. Score with a common answer key, ideally without knowing the feedback condition. Award one point when the learner correctly identifies the cause and proposes a valid fix. Record group size, median score, recurring misconceptions, and examples of sound explanations.

## Decide what to build next

Use one more correct diagnosis and fix out of five for the median trace-group learner as an initial signal, alongside sound explanations and baseline results. With a small sample, report counts and observations. Revise the feedback and repeat the test if the signal is unclear.

Before recruiting, prepare equivalent evaluation forms, review the answer key with a CS teacher, and check both versions on the competition laptop. Keep the solo flow as the default demo while measuring results.
