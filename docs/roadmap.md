# REFRAME: concept and roadmap

*REFRAME is a working name. The product is now about inventing, so the name will probably change, and naming comes last.* This page is the concept and what ships when. The [spec](software-dev/spec.md) has the engine, the screens and the features, and the [judging overview](software-dev/README.md) has the rating form.

## The problem nobody builds for

People often know enough to solve a problem and still can't solve it, because they don't see that what they know applies:
- A physics student memorizes every formula and still can't tell which one a test question needs.
- A programmer understands the standard algorithms and still doesn't recognize which one fits a new problem.
- A strong math student can't use the math on a messy real situation.
- An employee finishes training and freezes when something unexpected happens.

Educational psychology calls this **inert knowledge**: what you learned stays tied to the form you learned it in. These learners don't need more information. They need practice noticing when what they already know applies.

**Why it happens:** school hands students every tool as **the answer to a question they never got to ask.** The quadratic formula, the periodic table, the cipher in AP Computer Science Principles: each was invented by someone stuck on a real problem. Students receive the answer and skip the problem. So when the problem comes back in a different form, nothing connects.

Research on inventing before being taught ("productive failure") finds that students who first try a problem they haven't been taught understand the method they're later taught better, and carry it further (Kapur and others, *verify*). The same research warns that, left alone, students rarely invent working methods. **They need something that pushes back.**

## The idea

**Hand learners the question. Let them invent an answer. Attack it. Then introduce them to the person in history who invented the same thing.**

Every lab takes about six minutes on a phone:

1. **The problem.** A 10-second vertical clip shows a real problem with real stakes, and gives no solution.
2. **Invent.** Build your own method from a few blocks. There's no single right answer.
3. **Attack.** The adversary tries to break your method, live, and shows exactly how it broke.
4. **Repair.** Improve it, and the attack runs again.
5. **Meet your predecessor.** The app recognizes your method *by what it does* and tells you who invented the same thing and when. A short reveal puts your version next to theirs.
6. **Find it in your life.** The version that won is running in something you use. Try it for real.

This keeps the five moves from the original concept: the problem is the *Encounter*, inventing is *Represent*, a working method is *Exploit*, the attack is *Break* and repairing is *Generalize*. Nothing is staged. The break is whatever the engine actually finds in *your* method.

## A lab from start to finish: Secret Messages

**Current first session.** Make a private key and send two meetup notes. See what the friend reads and what the interceptor can infer. Revise the notes, compare the key with Mary’s chart, then choose among phone challenges. In *Dinner for one* the learner edits a story for publication. The app leaves it to them to decide whether anything in the earlier public card matters.

**Deeper telegram exercise.** The longer historical progression follows below.

1. **The problem:** "1586. Mary, Queen of Scots, is writing to the men planning to free her, in a cipher she trusts with her life."
2. **Invent:** make a cipher. Swap letters, shift them, use a keyword, scramble the order, add decoys. The app encrypts a real 300-letter message with it (the 1917 Zimmermann telegram, in English).
3. **Attack:** the app cracks it in about a second by counting letters, because your most common symbol is probably E. Al-Kindi described this method in Baghdad in the 800s. Walsingham's codebreaker used it to read Mary's letters, and she was executed in 1587.
4. **Repair:** to survive, the same letter has to come out differently each time. Most people now invent "shift each letter by a repeating pattern."
5. **Meet your predecessor:** *"You just invented the cipher Giovan Battista Bellaso published in 1553. History credits it to Blaise de Vigenère by mistake."* People called it "the indecipherable cipher." Then the app breaks that one too, the way Friedrich Kasiski published in 1863: repeated chunks give away the length of the key.
6. **Keep going:**
   - Make the key as long as the message and never reuse it, and the app gives up. Claude Shannon proved in 1949 that this cipher, the one-time pad, can't be broken.
   - The catch is sharing that key in the first place. That question leads to the idea that protects every message on your phone: Diffie–Hellman key exchange, 1976.

A judge who has never thought about cryptography reinvents three centuries of it in three minutes, gets beaten twice, and is told by name what they invented.

## The labs

| Lab | The real problem | What people tend to invent | How the app breaks it | Who invented it | Where it's running now | Release |
| --- | --- | --- | --- | --- | --- | --- |
| **Secret Messages** | keep a message unreadable | swapped letters; then a repeating shift | counting letters (Al-Kindi, 800s); repeated chunks (Kasiski, 1863) | Bellaso 1553; Shannon 1949 | every https page, your chats | State |
| **Torn QR Codes** | a scribbled-on QR code still scans. How? | "send it three times"; then check bits | flips bits until your scheme misses one | Hamming, Bell Labs, 1950; Reed and Solomon, 1960 | every QR code (Denso Wave, 1994), phone storage | State |
| **Shorter Messages** | send text with fewer signals | short codes for common letters | finds two messages your code can't tell apart | Morse and Vail, 1840s; Huffman's term paper (written instead of a final exam), 1952 | zip files, images | State |
| **Fair Elections** | pick one winner from ranked ballots | points per rank; drop last place and recount | runs your rule on the real 8,980 ballots from Burlington, Vermont's 2009 mayoral race, then searches for elections where your rule picks the wrong winner | Borda 1770, Condorcet 1785, Arrow 1951 | ranked-choice elections | State |
| **Secrets in Public** | agree on a key while everyone listens | | | Diffie and Hellman, 1976 (and GCHQ, kept secret until 1997) | every chat app | Nationals |
| **Who Gets Which School** | match students to schools | first come; best score first | finds a student and a school who'd both rather switch | Gale and Shapley 1962; NYC high school admissions since 2003; Nobel Prize 2012 | admissions | Nationals |
| **Ranking the Web** | decide which pages matter | count the links to each page | spam pages that all link to each other | Page and Brin, 1998 | search | Nationals |
| **The Deep End** | Mendeleev's table, Planck's and Bose's counting, Born's matrices | | | | | Nationals and later |

**Fair Elections uses real data.** In Burlington, the instant-runoff winner was neither the candidate with the most first choices nor the one a majority preferred over each rival (*verify against the raw ballots*). Your rule runs on those exact ballots.

## The adversary

The attacker is a character: **the adversary**, the one who breaks things. It ties every lab together, gives a learner someone to beat, and makes losing interesting instead of discouraging.

- **It's as strong as history was.** In each era, it knows only the attacks that had been published by then.
  - In 1586 it can count letters (Al-Kindi, 800s), so Bellaso's cipher beats it.
  - Move the era to 1863 and it learns Kasiski's method, and the same cipher falls.
  - History is the difficulty curve. The predecessor reveal writes itself: "Your cipher held until 1863, just like Bellaso's."
- **It's code, not a language model.** Every attack is a published algorithm we implement and can explain: counting, hill-climbing, repeated chunks, flipping every bit, searching ballots. These algorithms are stronger than a language model at this work. They also run offline, give the same result every time, and cost nothing. They're also exactly what judges pick for Coding Explanation.
- **It acts first and talks little.**
  - The attack itself does the explaining.
  - It says one short line about what it found: "Your most common symbol is Q. Probably E."
  - It never cheers, taunts or guilt-trips.
- **It can be beaten.** With a one-time pad, it says it can't break it, and nobody can. That's the climax of the lab.
- **The same character plays a different role in each lab:**
  - the codebreaker in Secret Messages;
  - the noise that flips bits in Torn QR Codes;
  - the ambiguity in Shorter Messages;
  - the strategic voter in Fair Elections.
- **A teammate draws it.** Until then it's a plain geometric mark. No AI-generated character.

This replaces the "quiet mascot" rule in [principles](principles.md) for this entry: the one character is the adversary.

## Around the labs

- **Challenges:** mixed problems with no lab named. Which of your inventions fits: a check bit, a keyword shift, a points rule, or none? This is practice in *choosing*, the skill the physics student in the opening never got.
- **Toolkit:** everything you've invented, who invented it first, and how it breaks.
- **Cinematic beats:** three short full-screen moments per lab, all starring the adversary (see [where video goes](#who-its-for-and-why-a-phone)).
- **Judge vs. judge:** two people at the table attack each other's ciphers.
- **Class mode:** a class runs a real ranked vote through everyone's rules, or holds a cipher war. Real decisions, not invented ones.

## Who it's for, and why a phone

**Who:**
- **A high school student with 5 to 10 minutes,** on the bus or at lunch, curious how things work, and not necessarily a "math person."
- **A teacher** who wants a 10-minute class opener: students invent in pairs, and class mode shows whose cipher lasted longest.
- **Any adult**, which covers our judges. Everyone has scanned a QR code, voted, or sent an encrypted message.

**Platform:** an installable web app. It's phone-first and vertical, opens full screen from the home screen, and works offline after it's installed. The same build runs on an iPad or a laptop at the judging table, and there's no app store wait.

**Video, after thinking it through:** three cinematic beats, full screen and vertical. None of them teaches.
- **Why not teach with video:** Derek Muller's research for his PhD found that clear explainer videos left students *more confident* but no better at the physics. Videos that confronted students' own wrong ideas taught more. Watching is how knowledge becomes inert. Each beat sets up a problem, dramatizes a break, or rewards an invention.
- **Open, up to 10 seconds, before inventing:** the problem and its stakes, with no solution.
- **Crux, up to 8 seconds, the moment the adversary breaks you:** your own message collapsing into a letter count, your missed bit lighting up.
  - This is the pizzazz, mid-solve. It's a cinematic beat that confronts *your* idea, which is exactly the kind of video Muller found teaches.
- **Reveal, up to 75 seconds, after inventing:** the inventor's real story, with *your* invention beside theirs, including where yours differs.
- **The beats are built as code, not video files.**
  - Scenes are animated from the learner's actual invention and synced to narration we record ourselves. That keeps them small, offline, personal and explainable.
  - The time limits are enforced in code, so a beat can't grow into a lecture.
  - Archival images only, and no AI-generated faces or voices of real people.

## AI in the product

- **The attacker never uses AI** (see [the adversary](#the-adversary)).
- **One optional online feature might:** a learner types an invention in their own words, such as "replace each letter with the one to its right on the keyboard."
  - A language model translates it into the same building blocks the workbench uses.
  - The engine checks that it really works (encrypt, then decrypt, gets the message back), and the learner confirms it before the adversary attacks it.
  - The model proposes, the engine verifies, and the person confirms.
- **Model and cost:** Claude Opus 5.5, at $4 per million tokens in and $20 out. A translation is roughly 2,000 tokens in and 1,000 out, so about 3 cents (*an estimate*). A whole demo costs well under a dollar, so there's no need to save credits by using a weaker model.
- **Judging is always live with us at the table** (see the [judging overview](software-dev/README.md)), so we choose when this runs.
- **The demo can't depend on it.** The venue has no Wi-Fi. We bring our own network, but the rules require a backup plan for when it drops, so the block workbench is the default and works offline.
- **The submitted code should run without our key.** Judges won't run it (they check that it's complete and quiz us on it), but without a key the feature switches off and says why.

**Our view:** the AI translator is worth adding only after the four State labs work. It makes the invention truly free-form, but the blocks already deliver the "I invented it" moment.

## Is this just Brilliant?

What we found (checked 2026-11-25):

| Product | What it is | Its numbers, and how solid they are |
| --- | --- | --- |
| Brilliant | interactive math, science and CS lessons | "over 10 million learners", from company-aligned profiles; that's registrations, not active users. Raised over $90M, including a $50M Series C in 2022. Revenue isn't public. |
| Kinnu | knowledge cards with spaced review | 500K+ downloads on Google Play, a floor the store itself verifies. Third-party usage estimates are modeled guesses. |
| Imprint | visual summary lessons | no verifiable download numbers; Trustpilot reviewers allege billing problems (unverified) |
| CrypTool | free cryptography learning software | widely used in universities; 10,000+ registered users on its challenge site. An analysis tool for people who already know the methods. |
| CS Unplugged | free classroom activities | includes "card flip magic," a parity trick for error detection; paper activities with no attacker |

**What none of them do:**
- Make you invent *before* you're taught.
- Attack *your* invention with real data.
- Tell you which historical invention you just reproduced.

Brilliant shows you its own representation and grades your answers. Here there's no answer key, only an attacker.

## How we'll know it works

This can only be tested once the first lab exists:
- **The engine scores every invention,** so every playtest produces data automatically: how many attacks before a method survives, and whether the learner reuses an earlier invention in a Challenge.
- **The comparison that matters:** invent first, versus watch the reveal first, then solve the same new problem.
- **What we'll claim:** a better understanding of each idea, and better choosing among ideas the learner has practiced. Not "better at every problem."

## Release plan

- **Done (2026-11-25): the foundation.**
  - The app scaffold.
  - The engine primitives every lab shares: seeded randomness, counting, search, recognition, the era-locked adversary, timelines with enforced time limits, and the lab flow.
  - The interface primitives, and a component gallery at `/dev`.
  - Details in the [spec](software-dev/spec.md#architecture).
- **Next:** Secret Messages, the first lab, built on that foundation: the engine half first, then offline install, then the lab on screen, and the home screen last (order and reasons in the [spec](software-dev/spec.md#next-build-secret-messages-in-this-order)).
- **Georgia State (freeze Feb 12):** four labs (Secret Messages, Torn QR Codes, Shorter Messages, Fair Elections) with their cinematic beats, the Toolkit, Challenges, and judge vs. judge.
- **Nationals (mid-May):** Secrets in Public, Who Gets Which School, Ranking the Web, the Deep End, class mode and a teacher view.

## Status

- **Proposed 2026-11-25, not yet recorded by the team.** Record the decision here.
- **Open:** the name.
