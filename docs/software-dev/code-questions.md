# Code questions: the cold-pick drill

Coding Explanation is worth 30 points, the largest line on the form, and judges pick the code. This page lists the files they're most likely to pick, what each does in plain words, and questions to practice. It's a study guide, not a script: every presenter should be able to say these things in their own words with the file open. Written 2026-11-30 from the code on `main`. If a file changes, update its entry.

## How to run the drill

1. Someone outside the team opens a random file from the list below (or any file in `engine/` or `labs/fair-elections/`) and points at about 30 lines.
2. The presenter gets 60 seconds: what is this for, what goes in and comes out, and one design choice and why.
3. The scorer uses the rating form's words. 9–10 means "explains the purpose and construction" without notes. Pass is 8 for every presenter.
4. Log it below. Any file someone scores under 8 on goes to the top of next week's drill.

| Date | Presenter | File | Score | What they missed |
| --- | --- | --- | --- | --- |
| | | | | |

## The one-sentence architecture

**A model translates; our engine checks, draws, runs and attacks.** A sentence goes to the translator, which may only reply with data in a small rule language. `createVotingRule` checks that data. The checked rule is described in plain steps (`describe.ts`), run on the ballots (`evaluate.ts`), attacked (`arsenal.ts`), and kept as checks (`checks.ts`). Nothing the model writes is shown on screen.

## The likely picks

### `labs/fair-elections/rule.ts`: the rule language

- **What it is:** the types a sentence turns into. A rule is a `Count` (how to pick a leader) plus a `TieBreak` (what happens when places come out even).
- **How it's built:** tagged unions (`kind: "points" | "fewest-last" | "one-on-one-wins" | "rounds"`), so every rule is one of a few shapes and the compiler makes every `switch` handle all of them. `beats-everyone` *must* carry an `otherwise`, because winning every matchup doesn't always happen. That's AGENTS.md rule 2: make invalid states unrepresentable.
- **The trick to mention:** `VotingRule` carries a `unique symbol` brand that exists only for the type checker. The only way to get one is through `createVotingRule`, so no unchecked rule can reach the interpreter.
- **Practice:** *Why is "draw" safe to replay?* (It's a seeded shuffle; see `tie-break.ts`.) *What happens if a sentence only says "the place that beats all the others"?*

### `labs/fair-elections/rule-create.ts`: the gatekeeper

- **What it is:** the only way a rule enters the engine, whether it came from the model or from the step editor.
- **How it's built:** it walks the untrusted JSON field by field. Anything wrong throws a private `Refusal` with a learner-facing reason and, when possible, a `detail` key such as `"tie-break"`. `createVotingRule` catches only `Refusal` and returns `{ kind: "invalid", reason, detail }`. Any other error still crashes, because that would be our bug, not bad input.
- **Why it matters on screen:** the `detail` key is what makes the app ask *"What if two places end up even?"* instead of guessing. The comment "Never filled in for the learner" is rule 10: we never choose the tie rule for them.
- **Practice:** *What stops a model from sending extra fields?* (`fields()` rejects unknown non-null keys.) *What's the largest point value allowed, and why have a limit?*

### `labs/fair-elections/evaluate.ts`: the interpreter

- **What it is:** runs any checked rule on any election and returns the winner **plus every round it counted**.
- **How it's built:** `direct()` handles the four direct counts. Points, last places and one-on-one wins are a single count. `rounds` loops: if the stop is "majority" and someone has over half the first choices, stop. Otherwise `removalRound()` picks who leaves, and the loop repeats on the smaller election. `beats-everyone` checks for a place that wins every matchup and falls back to `otherwise`.
- **Design choice:** ties never need special cases. `ranked()` starts from `tieOrder()`, a strict order, and sorts by score. The sort is stable, so equal scores keep the tie order.
- **Why rounds are kept:** the screen animates from them. That's how the `+2`/`+1` marks and crossed-out places appear on the ballot cards.
- **Practice:** *Walk through "drop the place with the fewest first choices and repeat" on the seven dinner ballots.* *Why does "fewer last places" sort the other direction?*

### `labs/fair-elections/describe.ts`: the read-back

- **What it is:** turns a checked rule back into numbered plain-English steps.
- **Why it exists:** the steps on screen are written from the rule, never from the model's text. So the learner sees what the engine actually understood, and a model can't sneak a method name or a hint onto the screen (rule 10).
- **Practice:** *If the model misread the sentence, how would the learner notice?* (The steps and the playback would be wrong, and they can tap "No, let me change it.")

### `labs/fair-elections/arsenal.ts` + `engine/adversary.ts` + `engine/search.ts`: Snag

- **What it is:** the attacker. Two techniques: a one-on-one check (is there a place that beats every other place head to head, but your rule doesn't pick it?) and a drop-a-loser check (does removing a place that lost change who wins?).
- **How it's built:** each technique runs `firstFailing(searchElections, ...)`. `searchElections` is a fixed list of small elections **sorted by number of voters**, so the first failure found is the smallest one, which a person can check by hand. `createArsenal` sorts techniques by year and `attack()` tries them oldest first until one breaks the rule.
- **Determinism:** no randomness and no clock, so the same rule always gets the same objection (rule 3). That's why a judge can replay it.
- **Names before the reveal:** `name: "a one-on-one check"`. The attacker is described without naming Condorcet, because the learner hasn't invented anything yet.
- **Practice:** *Why smallest first?* *What's the difference between `found.checked` and `exhausted`?* *Why does the dinner lab relabel A/B/C as Pizza/Tacos/Thai in alphabetical order?* (`dinner-objection.ts`: so an alphabetical tie-break still gives the same winner.)

### `labs/fair-elections/checks.ts`: tests that stay

- **What it is:** every objection the learner has seen becomes a `Check`, and `runChecks()` reruns all of them against the current rule after every change.
- **Design choice:** a check stores the *election*, not the old rule ("Keep the actual objection, not the rule that first failed it"). A spoiler check only counts while the dropped place really loses, so a rule that now picks that place isn't marked as failing.
- **How to say it to judges:** "It's a test suite the learner builds by losing arguments."

### `labs/fair-elections/readings.ts`: two meanings

- **What it is:** when a sentence could mean two rules, `behaviorKey()` runs each one on a fixed set of comparison elections and records the winners. Two readings with the same winners everywhere are treated as one. `whereTheySplit()` finds the first election where they differ.
- **Practice:** *Why compare by behavior instead of comparing the JSON?* (Two different-looking rules, like 3-2-1 points and 2-1-0 points on full ballots, pick the same winners.)

### `labs/fair-elections/families.ts`: recognizing the method

- **What it is:** decides which historical method the learner built, **by the winners it picks** on `recognitionElections`, not by its wording.
- **Design note:** the comment explains why those elections were chosen. None of them ties under any listed method, so the learner's tie rule can't hide what they built.

### `labs/fair-elections/ballot-flip.ts`: "what if one writer had swapped two names?"

- **What it is:** on the real Cy Young ballots, it finds the fewest ballot swaps that would change a rule's winner.
- **How it's built:** each swap exchanges the winner with one rival on one ballot. For point counts and last-place counts (`additive()`), each ballot moves the lead independently. So `bestDirectSwaps` sorts swaps by how much they gain and takes the biggest first, a greedy choice that's enough because the gains just add up. Every other rule falls back to trying every subset of swaps, one ballot, then two, and so on.
- **Practice:** *Why is greedy correct for points but not for rounds?*

### `app/translator/` and `engine/translation.ts`: the model's box

- **`engine/translation.ts`:** the only replies a model may give: `readings`, `needs-detail`, `named-method`, `not-a-cipher`, or `unsupported`. `readTranslatorReply` drops anything else.
- **`app/translator/fair-elections.ts`:** `validateFairElections` passes each reading through `createVotingRule`, then merges readings that behave the same.
- **`app/translator/chain.ts`:** tries each configured model in turn with a timeout. One that fails sits out for a while.
- **`app/translator/client.ts`:** rehearsed sentences are answered inside the app from `demo-cache.json`, which is why the demo works offline. Everything else goes to our server, and the reply is checked *again* on the device.
- **Practice:** *What happens if the model is offline or returns nonsense?* (The sentence is kept, and the learner can edit it or build the rule step by step.) *Can a learner's sentence make the model do something else?* (The prompt says to ignore instructions, and even if it obeyed, only data that passes `createVotingRule` is used.)

### `engine/flow.ts`: the lab state machine

- **What it is:** the order the older labs follow (opening → inventing → attacking → judged → revealing → applying), as a tagged union of states. An invalid transition returns a reason instead of being ignored (rule 2).
- **Practice:** *What happens if the UI tries to reveal before anything was attacked?*

## Questions about the whole codebase

- **"Did you write this?"** Say what's true. We designed the rules, the architecture and the tests. We used AI coding agents to write much of the code under [AGENTS.md](../../AGENTS.md), and we read and drill every core file. Then invite them to pick a file.
- **"How do you know it's correct?"** Every engine module has a test beside it (`bun test`: about 600). `scripts/check-offline.mjs` drives the whole dinner lab in a real browser with the network off. See [test-report.md](test-report.md).
- **"Why TypeScript with no framework in `engine/`?"** So the engine can be tested and explained without a browser, and so the same code runs on the phone and the server.
- **"What would you do next?"** A second flagship lab (secret messages, #47), and measuring learning, not just use.
