# The dinner lab, as a script

Every string the learner reads in the Fair Elections lab, in the order they read it. Read it top to bottom: it should sound like one person explaining one thing. If a line only makes sense to someone who knows our code, it's wrong. Draft, 2026-11-30, for review before anyone builds it.

`{braces}` are filled from what this learner actually did. Lines starting with **→** are buttons.

## How it's built

1. **A button is the learner's question. The next card opens by answering it.** "Show me where my rule is used in real life" opens on "Here's one." Never a button named after our structure ("Continue", "See the history").
2. **Every card's first sentence connects to what the learner just did,** in their terms: "the group above", "your sentence", "after the Tacos problem". Never in ours: no "rule state", "checks", "readings", "objection", "branch".
3. **One voice.** The app speaks as "I", like a person sitting next to you. Not "we", not passive.
4. **No slogan headings.** A heading is a plain question or a plain label. "Same ballots. Who wins?" is out.
5. **The session is one trail.** Each card is added below the last one and stays there. Scrolling up is going back. Finished cards shrink to a one-line summary ("You wrote: '…' → Pizza") that opens again on tap. Changing your mind never rewrites a card above; it adds a new one below, so the whole path you took stays readable. New cards slide in and the page scrolls to them smoothly; with reduced motion, they just appear.

## 1 · The problem

**Seven friends, one dinner**

Ana, Ben, Cal, Dee, Eli, Fay and Gus are going out tonight. Each of them ranked three places, favorite first. They need to agree on one, and nobody's in charge.

*[the seven ballots]* · Made-up friends. 1 is each friend's favorite.

How should they decide? Write it the way you'd explain it to them.

**→ Show me what that does** · → I'd rather work it out step by step

## 2 · Reading the sentence

*While waiting:* Turning your sentence into steps…

### 2a · One thing is missing (a tie)
Your sentence covers almost everything. One thing it doesn't say:

**What if two places end up even?**

**→ Pick whichever comes first in the alphabet** · **→ Flip a coin** · → I'll say it myself

### 2b · One thing is missing (no clear winner)
Your sentence says what happens when one place beats each of the others. Sometimes none does: more friends like Pizza over Thai, more like Thai over Tacos, and more like Tacos over Pizza.

**What should happen then?** *[text box]*

**→ Add this to my sentence**

### 2c · It could mean two things
Your sentence can be read two ways, and they don't always pick the same place.

*[both play side by side, named by what they do: "{Count last places once}" / "{Keep crossing out the least-liked place}"]*

{On these votes both pick Thai. On other votes they won't.} | {On these votes the first picks X and the second picks Y.}

**Which did you mean?** **→ {name 1}** · **→ {name 2}**

### 2d · I couldn't read it
I couldn't turn "{sentence}" into steps for counting votes.
- *Offline:* Reading a new sentence needs an internet connection, and this device is offline right now.
- *Not about the votes:* This problem only has the friends' rankings to go on, so a way to decide has to use them.
- *Too slow, or failed:* That took too long on my end. It's not your sentence.

*[the sentence, editable]*

**→ Try these words** · → Work it out step by step instead

## 3 · What your sentence does

Here's your sentence as steps, run on the seven votes.

*[numbered steps; the active one is highlighted while it plays on the ballots]*

**Your rule sends them to {Pizza}.** *[one line: why, in counts: "{Pizza} was the favorite of {3} friends, more than any other place."]*

**Is that what you meant?**

**→ Yes. Would it always be fair?** · → No, let me change it

## 4 · Another group

*Answers "Would it always be fair?"*

To find out, I tried your rule on other groups of friends with different rankings. Here's one where something interesting happens.

*[the new group's ballots, playing]* · Made-up friends.

Your rule sends this group to **{Pizza}**.

- *(A place most people prefer)* {4} of these {7} friends would rather have {Tacos} than {Pizza}. {5} of {7} would rather have {Tacos} than {Thai}.
- *(A place that can't win changes the result)* With {Thai} on the list, your rule picks {Pizza}. Take {Thai} off, and nobody's ranking of the other two changes, but your rule picks {Tacos}.

**Is {Pizza} fair for this group?** *(Or, for the second kind: **Should a place that can't win decide who does?**)*

**→ Yes, that's fair** · **→ No, it isn't**

*After they answer:*
- *No:* Then your rule has a problem it can't see on its own: it picked {Pizza} while most of this group preferred {Tacos}.
- *Yes:* Plenty of people would agree with you. Others would point to the {4} of {7} who preferred {Tacos}.

Either way, I'll keep this group. Every time you change your rule, I'll run it on them again and show you what changes.

**→ Let me change my rule** · → Keep my rule. Who came up with it first?

## 5 · Changing the rule

Your sentence is below. Change it however you like. The group above stays put, so you can see what your change does to them.

*[their sentence, editable]*

**→ Show me what this does**

*Then card 3 again, followed by:*

**The groups you've already tried**
- {The group from before}: your old rule picked {Pizza}; your new one picks {Tacos}. {4} of {7} preferred {Tacos}.

**→ Does it hold up on other groups?**

*If I find another problem:* card 4 again, opening with "It fixed that one. Here's a different group where your new rule runs into trouble."

*If I don't:* I tried every kind of trouble I know how to look for, and your rule handled all of it. **→ Who came up with this first?**

## 6 · Who came up with it first

*Answers "Who came up with this first?"*

You're not the first person to think of this.

| You wrote | {Jean-Charles de Borda}, {1770} |
| --- | --- |
| "{their final sentence}" | "{the inventor's own words}" *([translation](…))* |

{One or two plain sentences on what they share, in the learner's terms: "You gave more points to higher choices. So did Borda, in 1770."}

**→ Show me where my rule shows up in real life**

## 7 · Where it shows up in real life

*Answers "Show me where my rule shows up in real life."*

Here's one. Groups that rank their choices aren't only friends at dinner. Every year, thirty baseball writers each rank the five pitchers they think were best that season, and the votes decide the American League's Cy Young Award. These are their real ballots from 2016.

- You started by **{counting only favorites}**. On these ballots, that picks **{Justin Verlander}**. {14} writers put him first.
- After the group of friends that showed the problem, you changed it to **{giving points for second place too}**. That picks **{Justin Verlander}**.
- The writers' own rule gives points to all five places. That picks **Rick Porcello**, {137} to {132}. He got the award.

*(If both of the learner's rules agree:)* Both of your rules pick {Verlander}. If {Tim Brown} had swapped two names on his ballot, your new rule would have picked {Porcello} instead.

*[the counts, and the ballots that made the difference, open on tap]*

**Verlander was first on more lists. Porcello got more points overall. Which would you defend?**

**→ Verlander** · **→ Porcello**

*After they answer:* The writers faced the same choice the seven friends did. Their rule gives weight to every place on the ballot, like Borda's, so a pitcher many writers ranked second can beat one more writers ranked first. Neither answer is simply right. That's why people still argue about how to count votes.

**→ Try a different question** *(back to the start page)*

## Problems this draft doesn't solve yet

- **The step-by-step editor hands over methods.** Its options include "Beats every other place" and "Wins the most comparisons", each a whole method in one tap (AGENTS.md rule 10). It needs raw moves instead.
- Step 4's "I tried every kind of trouble I know how to look for" is only honest if the attacker actually tries every kind it has. Check that before shipping the line.
