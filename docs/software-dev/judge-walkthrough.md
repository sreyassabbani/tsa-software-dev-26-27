# A TSA judge walks through Reframe

## The first ten seconds

“I think this is a little dinner-vote puzzle for students. Seven people have put Pizza, Thai, and Tacos in order, and I get to decide how the group chooses.” I understood the situation right away. The numbered choices made the cards readable without instructions. I still thought I might be typing my answer to a worksheet. I didn't expect the site to use my sentence to do the counting, or to come back with a dinner where my idea upset someone. [Phone home screen](/tmp/reframe-judge/first-full-0-viewport.png)

## The walkthrough

I used the production build from `2a92785` in Playwright Chromium at 390 × 844. I spot-checked the home page, points read-back, and objection at 1440 × 900. The screenshots are local to the review machine under `/tmp/reframe-judge/`. I treated the real-vote screen as a work in progress because a redesign was underway.

### First choices

1. I typed “whichever place gets the most first choices” on the home page. “If two places come out even, what decides between them?” felt like a real question I had forgotten to answer. I chose alphabetical order. With the question sitting above any counted votes, I wondered whether there was a tie in this dinner. Pizza actually wins outright on the first-choice count, 3 to 2 to 2. [Tie question](/tmp/reframe-judge/first-full-2-viewport.png)
2. The read-back showed my words and put a blue `+1` beside each friend's first choice. That gave me a way to check that it understood me. On the phone I started by reading the four numbered instructions. By the time I looked down, the active step had advanced. The result appeared down below the cards and the confirmation button required scrolling, so I could miss the payoff while following the instructions up top. “Replay” helped once I found it. [Read-back in motion](/tmp/reframe-judge/first-full-3-viewport.png)
3. At “Would this still work?” I had to work out that “3 ballots” meant three friends made exactly the same choices. Pizza won again, which looked uneventful until I saw “Tacos vs. Pizza” and “4–3.” I had to decode which side the four was on and how it related to Pizza's three points. After I picked “It seems unfair,” the explanation put the numbers together. Four of these seven friends would take Tacos over Pizza, even though only two put Tacos first. That was the first time I wanted to change my answer. [Objection with explanation](/tmp/reframe-judge/first-full-5.png)
4. “Change my rule” remembered my words. I replaced them with the two-point sentence and answered the alphabetical tie question again. A check turned from red to green when the revised rule picked Tacos on the same votes. The new screen dropped the votes and showed just the check, so I had to remember what had turned green and why. I tried another set. The old check stayed green and a new one failed. Both rows said “Your rule picks Tacos.” That made the point better than a perfect score would have, once I understood that the same choice was defensible in one group and unpopular in the other. [First recheck](/tmp/reframe-judge/first-full-10.png) · [Two checks together](/tmp/reframe-judge/first-full-12.png)
5. Seeing my words beside Borda's made me look back at what I had just entered. The jump from my 2 and 1 to his 3, 2, and 1 needed a sentence explaining the family resemblance. On the real vote, both my revised rule and the official count picked Rick Porcello. I chose “About the same” because that was all I could infer from the two names before the explanation appeared. [Reveal](/tmp/reframe-judge/first-full-13.png) · [Real vote](/tmp/reframe-judge/first-full-14.png)

### Two points for first, one for second

1. I started over and typed “give 2 points for first, 1 for second.” I answered the same tie question. Here the animation did the most for me. I could see a `+2` and a `+1` on a single friend's card. Thai ended up with 9 points to 6 each for Pizza and Tacos, even though Thai was first on only two cards. On desktop, I could see the instructions, marked cards, total, and winner at once. [Phone during playback](/tmp/reframe-judge/mobile-readback-3-viewport.png) · [Desktop after playback](/tmp/reframe-judge/desktop-4-viewport.png)
2. The new votes made my rule pick Tacos, 7 points to Pizza's 6. Three of the five friends preferred Pizza to Tacos and to Thai. This time I picked “It seems fair.” I could defend giving second choices some say, so a red “Fail” felt like I had answered the quiz incorrectly. I needed the screen to say whose standard was being checked. [Objection after choosing fair](/tmp/reframe-judge/points-end-5.png)
3. I tried “the place that beats every other place head to head” as a repair. The app asked what to do if nobody won all their one-on-one matchups. I answered “If nobody beats every other place, pick the one that comes first alphabetically.” It sent me to the hand editor with the generic “We couldn’t read that rule right now” message. I went back through the repair with first choices instead and passed the saved Pizza check. That was a useful reversal after seeing first choices fail on the seven-vote example. I went through the history and reached the real vote, where my rule picked Justin Verlander and the official count picked Porcello. [Repair question](/tmp/reframe-judge/points-pairs-8.png) · [Fallback](/tmp/reframe-judge/points-pairs-10.png) · [Saved check](/tmp/reframe-judge/points-end-10.png) · [Real vote](/tmp/reframe-judge/points-end-12.png)

### The place nobody hates

1. I typed “pick the place nobody hates, ties by alphabet.” I liked that it asked what I meant. “Count how many ballots put each place last. The fewest wins.” sounded like my meaning. The other reading threw out the place ranked last most often and counted again. Both showed “Picks Thai.” I replayed and stepped through. When the second reading went from Thai 0 and Tacos 3 to Thai 2 and Tacos 5, the shared cards still showed Pizza. I couldn't see at a glance which choices had become last or why. The final view skipped from step 1 to 3 on the left and 1 to 5 on the right. I chose reading 1 based on the words alone. [Two readings in motion](/tmp/reframe-judge/hate-step-6.png) · [Two readings finished](/tmp/reframe-judge/hate-full-3.png)
2. It chose Tacos on the objection, even though three of five preferred Pizza in each comparison. I switched to first choices and saw the saved check pass with Pizza. The reveal and the real vote then reflected that revised first-choice rule. Good for consistency. The “nobody hates” idea had disappeared from the ending, though it was the reason I came into this run. [Objection](/tmp/reframe-judge/hate-full-6.png) · [Saved check](/tmp/reframe-judge/hate-full-11.png) · [Real vote](/tmp/reframe-judge/hate-full-13.png)

### My own wording and working by hand

- I typed “Go wherever the fewest people put it last” from home. The production build I tried sent me straight to the hand editor with “We couldn’t read that rule right now. You can still enter the steps by hand.” I could see the editor but couldn't tell what was wrong with my sentence or which control expressed what I'd typed. “Put it in words instead” did recover my original text. I continued with the supplied first-choice sentence and reached the real vote. If I had one turn at the competition table, this is where I would have stopped and handed the phone back. [Fallback](/tmp/reframe-judge/own-full-2-viewport.png) · [Recovered words](/tmp/reframe-judge/own-full-3.png)
- From home I chose “Work it out by hand instead.” I built a one-point first-choice rule by entering `1` under “1st” and choosing “Earlier in the alphabet wins.” I reached the Pizza read-back, objection, pinned check, history, and real vote. I also opened the compare and remove options. “Add a place” made me think I was adding a restaurant, when the button adds another rank to score. “Every place needs a number of points.” appeared before I had typed anything, and made me wonder whether I had to fill in three boxes. It turned out one was enough. [Points editor](/tmp/reframe-judge/hand-full-3-viewport.png) · [Compare editor](/tmp/reframe-judge/hand-compare-2.png) · [Remove editor](/tmp/reframe-judge/hand-remove-2.png) · [Hand-built rule on the real vote](/tmp/reframe-judge/hand-full-9.png)

## Copy I had to decode

These are the strings that required me to infer what a vote, a control, or a result meant, grouped where the same confusion recurred. Historical names can stay when the screen explains what they mean.

| Screen | Exact text | Plainer version |
| --- | --- | --- |
| Home | “Describe your solution and see it put to the test.” | “Write one sentence about how to pick dinner. Watch it count the votes, then try it on a different group.” |
| Home | “Sample: seven made-up friends · choices in order” | “Example votes. 1 is each friend’s favorite.” |
| Read-back | “On each ballot, the 1st choice gets 1 point.” | “Give 1 point to each friend’s favorite.” |
| Read-back | “On each ballot, the 1st choice gets 2 points and the 2nd gets 1.” | “For each friend, give their favorite 2 points and their next choice 1.” |
| Read-back | “Add up all the ballots. The most points wins.” | “Add each restaurant’s points. The restaurant with the most wins.” |
| Read-back | “When places come out even, the name earlier in the alphabet is placed ahead.” | “If two places tie, put the one that comes first in the alphabet ahead.” |
| Missing detail | “If two places come out even, what decides between them?” | “If two places tie for the win, how should we choose?” |
| Missing detail | “What happens if nobody wins all of their one-on-one matchups?” | “What if every restaurant loses to at least one other restaurant? How should we pick dinner then?” |
| Missing detail | “Read it again” | “Add this to my rule” |
| Two readings | “Reading 1” / “Reading 2” and “Use reading 1” / “Use reading 2” | “Count last choices once” and “Cross off one place at a time.” Use those same verbs on the selection buttons. |
| Two readings | “Rules differ here” | “One stops after counting. The other crosses out a place and counts again.” |
| Two readings | “Count how many ballots put each place last. The fewest wins.” | “Pick the place the fewest friends put at the bottom of their lists.” |
| Two readings | “Each round, remove the place that is last on the most ballots.” | “Cross out the place most friends put at the bottom. Count again using the places left.” |
| Two readings | “A ballot that leaves places off puts each of them last.” | “If a friend skips a place, count it as a last choice.” Show this when someone actually skips a place. |
| Objection | “Sample ballots” and “3 ballots” / “2 ballots” | “A different group of friends” and “3 friends chose this order” / “2 friends chose this order.” |
| Objection | “Tacos vs. Pizza” with “4–3” | “4 friends prefer Tacos. 3 prefer Pizza.” Apply the same wording to the other pairs. |
| Objection | “Is that fair?” | “Your rule picks Pizza. Four of seven friends prefer Tacos to Pizza. Would you keep your rule?” Use the result and numbers from the votes on screen. |
| Objection | “Most friends prefer Tacos in each comparison. Your count gives dinner to Pizza.” | “Tacos would beat Pizza 4–3 and Thai 5–2 if the friends chose between two places at a time. Your rule picks Pizza.” |
| Objection | “Most friends prefer Pizza in each comparison. Your count gives dinner to Tacos.” | “Pizza would beat Tacos 3–2 and Thai 3–2 if the friends chose between two places at a time. Your rule picks Tacos.” |
| Checks | “Pinned checks” and “0 of 1 passed” / “1 of 1 passed” / “1 of 2 passed” | “Votes you’ve already tried.” Label the count “Your rule matched what most friends wanted on 1 of these 2 votes.” Use the actual numbers. |
| Checks | “Most friends prefer Tacos to each other place” / “Most friends prefer Pizza to each other place” | “Most friends put Tacos above Pizza. Most also put Tacos above Thai.” Substitute the correct restaurants for each example. |
| Checks | “Pass” / “Fail” | “Picks the same place” / “Picks a different place.” Put the group's preference next to the rule's pick. |
| Checks | “See the history” | “See who tried a rule like yours” |
| Hand entry | “Each friend ranked the places in order of preference.” | “Each friend listed the places from favorite to least favorite.” |
| Hand entry | “Start with one part:” | “Choose what to do with the votes first.” |
| Hand entry | “Points for places” / “Points for each place” | “Give points for where a restaurant appears on each list.” Label the fields “Points for 1st choice,” “Points for 2nd choice,” and so on. |
| Hand entry | “Add a place” / “Remove a place” | “Score the next rank” / “Stop scoring the last rank.” Show the rank, such as “Add points for 2nd choice,” when it is known. |
| Hand entry | “Every place needs a number of points.” | “Enter points for each rank you’ve added. Any rank you leave out gets 0.” |
| Hand entry | “Compare candidates on ballots” | “Compare two restaurants at a time” |
| Hand entry | “Every two candidates are compared: whoever more ballots rank higher wins that matchup.” | “For each pair of restaurants, count how many friends put each one higher. The one more friends put higher wins that pair.” |
| Hand entry | “Most matchups won” / “All of their matchups won” | “Wins the most comparisons” / “Beats every other restaurant” |
| Hand entry | “Remove a candidate and count again” | “Cross out a restaurant and count again” |
| Hand entry | “Who leaves in each round?” | “Which restaurant do we cross out each time?” |
| Hand entry | “Name ranked 1st on the fewest ballots” / “Name ranked last on the most ballots” / “Name with the fewest points” | “Place that the fewest friends put first” / “Place that the most friends put last” / “Place with the fewest points” |
| Hand entry | “Lower-ranked of the two with fewest firsts” | “Take the two places with the fewest first choices. Cross out the one fewer friends prefer.” |
| Hand entry | “When do the rounds stop?” / “Over half the 1st places” / “Only one is left” | “When do we stop crossing out places?” / “When one place gets more than half of the first choices” / “When one restaurant is left” |
| Hand entry | “Fewer last places, then A–Z” | “Pick the one fewer friends put last. If that still ties, go alphabetically.” |
| Hand entry | “Random draw (same each time)” | “Draw once to break the tie. Replaying these votes keeps that draw.” |
| Hand entry | “Part of the rule is missing.” | Name the field that needs an answer, for example “Choose what should happen if two restaurants tie.” |
| Fallback | “We couldn’t read that rule right now. You can still enter the steps by hand.” | “We couldn’t turn this sentence into steps. Edit your sentence or enter the rule one step at a time.” Keep both choices and the sentence on screen. |
| Reveal | “Your points work like the Borda count on these ballots.” | “You gave more points to higher choices. In 1770, Borda did that too, with 3, 2, and 1 points.” |
| Reveal | “Counting just first choices is called plurality voting. Borda also gave the lower places weight.” | “Counting only first choices is called plurality voting. Borda gave points to second and third choices too.” |
| Reveal | “… multiplying the first votes by 3, the second votes by 2, & the third by 1 …” | Keep the quote and add a caption, “Borda gave 3 points for first, 2 for second, and 1 for third.” |
| Real vote | “In 2016, baseball writers ranked pitchers for the American League Cy Young Award.” | “In 2016, baseball writers voted for the American League’s best pitcher. Each writer listed their picks in order.” |
| Real vote | “Did your rule do better or worse here?” | “Which winner would you defend to the pitchers, and which votes would you point to?” Show those votes before asking. |
| Real vote | “BBWAA: 2016 American League Cy Young Award ballots” | “The baseball writers’ published votes for the 2016 award.” |

## What looked unfinished on the phone

- On the narrow read-back cards, the blue markers for Tacos wrap onto their own line. The added line pushes the next choice down and leaves me guessing what the badge goes with. The finished two-point screen at 390 px puts the result near the bottom edge and the confirmation below the fold. The same information fits together at 1440 px, although Gus sits alone on the second row there. I saw no horizontal overflow on these screens. [Phone with wrapped badges](/tmp/reframe-judge/mobile-readback-3-viewport.png) · [Phone at the end of playback](/tmp/reframe-judge/mobile-readback-4-viewport.png) · [Desktop](/tmp/reframe-judge/desktop-4-viewport.png)
- The two-reading columns put the right selection button about a card's height above the left button. At 390 px the right button is visible while the left is below the fold. With broken step numbering and no visible crossing-out on the shared cards, this looked like one side was missing content. [Two-reading viewport](/tmp/reframe-judge/hate-full-3-viewport.png) · [Full comparison](/tmp/reframe-judge/hate-full-3.png)
- “Where should we eat?” stays in the top bar on the baseball screen. It reads like the wrong page title when both winners are pitchers. The old ending also asks me to judge before showing why the counts differ. [Real-vote screen](/tmp/reframe-judge/first-full-14-viewport.png)

## Did the moment land?

Partly. I felt it with “give 2 points for first, 1 for second.” Those numbers came from what I typed, I could watch them land on Ana's two choices, and Thai winning made me rethink my instinct to count first choices. On the phone I often had to scroll or replay to catch that connection. Seeing one saved example go green and another turn red taught me something about why a rule can feel fair in one group and unfair in another. I would remember that. I would also remember that my own understandable sentence dropped me into a form. As a judge on a tight schedule, I'd call this a strong classroom idea with a real demonstration, but I'd still want to see it work when I supplied the words myself.

## Five fixes, in order

1. **Home → sentence read-back.** Make “Go wherever the fewest people put it last” yield the same count-once interpretation offered for “nobody hates,” and ask for a tie decision if needed. When the app genuinely needs help, show my sentence and let me clarify or switch to the hand editor in place. Use that exact sentence and the head-to-head follow-up above as demo checks.
2. **Phone read-back.** Keep the active instruction, the cards it changes, and the running total together. Let me see a friend's `+2` and `+1` on their original lines, then show “Thai wins with 9 points” and the confirmation within the first 844 px when playback ends. Reserve horizontal space for the marks and shorten the list above the cards during playback.
3. **“Would this still work?” objection.** Say this is a different group and label grouped votes as friends. Before “Is that fair?”, put one concrete claim directly under the rule's result, such as “Your rule picks Pizza. 4 of these 7 friends prefer Tacos to Pizza.” Let me still choose fair or unfair and see the same evidence either way.
4. **“Which did you mean?” comparison.** Put aligned choice buttons next to descriptive titles. Show the moment Pizza is crossed out and the remaining choices move up in the second interpretation. Show “Both pick Thai on these votes” explicitly. Replace the skipped numbers with the current visible action so I can follow without reconstructing what happened off screen.
5. **“How does your rule hold up?” and pinned checks.** Keep the previous and revised picks on each saved vote, with a tap to see the same votes again. For the seven-friend example, show “Before: Pizza. Now: Tacos. Tacos beats Pizza 4–3.” On the five-friend example show why picking Tacos still draws an objection. Frame each as a friend's claim to weigh so agreeing with the rule does not feel like a wrong answer.
