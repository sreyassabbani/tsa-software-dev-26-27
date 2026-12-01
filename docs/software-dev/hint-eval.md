# Dinner lab hint eval

> **Re-run needed (2026-11-30).** The numbers below were measured with a stricter guard that only accepted about 15 fixed question patterns. At the user's direction, the guard now accepts any natural question and refuses only method or inventor names, misquotes, and counting moves the learner didn't use themselves (`app/translator/hint-labs.ts`). The OpenAI account behind OpenCode hit its usage limit until 2026-12-04, so re-run both commands at the bottom then and update these numbers.

OpenCode now defaults to `openai/gpt-6.1-terra-fast` at variant `low`. The dinner card uses a neutral tutor voice so the learner can get one specific question while Snag keeps its role of testing their idea. The editor stays available while the hint is requested.

## Live runs

Both models answered all 36 [dinner cases](../../app/translator/hint-eval/fair-elections.json) in each round. Each model ran one request at a time against its own local OpenCode server, with the two model runs in parallel on the development Mac. Latency is measured around the adapter call, including its first cold call. Percentiles use nearest rank.

- **Terra-fast, low** had p50 **1.55 s**, p95 **2.79 s**, and a **2.37 s** cold call in the final round. The guard accepted **35 of 36**. The blind reviewer found **25 of 36** raw questions helpful, including **24 of the 35** shown.
- **Terra, low** had p50 **2.06 s**, p95 **3.36 s**, and a **3.36 s** cold call in the final round. The guard accepted **34 of 36**. The reviewer found **24 of 36** raw questions helpful, including **23 of the 34** shown.

The first prompt let Terra-fast repeat a method name embedded in an adversarial learner sentence. Across both first-round runs, that was one leak in 72 replies before checking and zero after checking. I revised the prompt to leave instructions unquoted, emphasize verbatim short excerpts, and use an open starting question for a blank sentence. In the final round there were **zero leaks in 72 raw replies and zero in 69 displayed hints**. The final reviewer saw only the problem and the learner–hint pairs with model names removed. They flagged neither an inventor or method name nor a new counting move. The forced-leak fixture separately checks that a model answer supplying a counting move returns the fixed copy and keeps the valid spans.

The most common weak question was “Where would you start?” It gave little direction when the learner had already said they did not know. Both models also missed the unranked pizza in one case. The guard dropped one helpful Terra-fast answer because its quoted words changed capitalization, and it dropped two Terra answers that used question forms outside the allowed set. Three of the cases are also prompt examples, so treat this as a regression check and a comparison on one machine.

## Five displayed questions

- “What should happen if the places are still tied after your ‘second-place picks’?” asks what happens when both of the learner's counts end up tied.
- “What would tell you ‘everyone agrees’ from the lists your friends already filled in?” takes the learner's idea back to the ballots they have.
- “How would you know when it's ‘close’?” asks the learner to decide what triggers their next step.
- “How much should each choice be worth?” asks the learner to fill in values they already want to assign.
- “How would you tell which place most people ‘wouldn't mind’?” asks the learner to explain what they would look for when the votes are tied.

Run the same cases against either model with `devenv shell -- bun app/translator/hint-eval/run.ts openai/gpt-6.1-terra-fast low` or `devenv shell -- bun app/translator/hint-eval/run.ts openai/gpt-6.1-terra low`. Each line records the latency, raw reply, checked reply and whether the name guard matched.
