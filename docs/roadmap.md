# REFRAME: concept and roadmap

*REFRAME is a working name. The product is now about inventing, so the name will probably change, and naming comes last.* This page is the concept and what ships when. The [spec](software-dev/spec.md) has the engine, the screens and the features, and the [judging overview](software-dev/README.md) has the rating form.

## The problem nobody builds for

People often know enough to solve a problem and still can't solve it, because they don't see that what they know applies:
- A physics student memorizes every formula and still can't tell which one a test question needs.
- A programmer understands the standard algorithms and still doesn't recognize which one fits a new problem.
- A strong math student can't use the math on a messy real situation.
- An employee finishes training and freezes when something unexpected happens.

Educational psychology calls this **inert knowledge**. A learner may be able to use a method when it is named and still miss when it applies. Practice grouped by topic can make this distinction hard to see. The heading already does some of the choosing for the learner. [Rohrer and Taylor, mixed practice experiments](https://link.springer.com/article/10.1007/s11251-007-9015-8)

**Learning the method.** In a lab, the learner proposes an answer to a problem and sees a concrete case their answer cannot handle. A short explanation names what happened and helps them revise. Kapur's math studies give us a reason to put a problem before instruction. Our design hypothesis is that a counterexample generated from the learner's own attempt gives that explanation a clear job. [Kapur, problem solving before instruction](https://onlinelibrary.wiley.com/doi/full/10.1111/cogs.12107)

**Recognizing when it applies.** In Challenges, the learner sees a new decision before seeing any tool names. A similar-looking case can call for a different decision. Comparing those cases gives the learner a reason to explain which fact mattered. A working lab, a correct menu pick, and a good explanation on an unfamiliar case are different kinds of evidence. We have yet to establish that REFRAME improves independent use. [Schwartz and Bransford, contrasting cases](https://aaalab.stanford.edu/assets/papers/earlier/A_time_for_telling.pdf)

## The idea

**Hand learners the question. Let them invent an answer. Attack it. Then introduce them to the person in history who invented the same thing.**

Every lab takes about six minutes on a phone:

1. **The problem.** A 10-second vertical clip shows a real problem with real stakes, and gives no solution.
2. **Invent.** Describe your method in your own words, or work a few letters by hand. Nothing on screen offers or names a method. The app shows how a friend following your instructions literally would carry them out, and if they could be read two ways it shows both, so you make them precise. There's no single right answer.
3. **Attack.** The adversary tries to break your method, live, and shows exactly how it broke.
4. **Repair.** Improve it, and the attack runs again.
5. **Meet your predecessor.** The app recognizes your method *by what it does* and tells you who invented the same thing and when. A short reveal puts your version next to theirs.
6. **Find it in your life.** The version that won is running in something you use. Try it for real.

### Inventing from a blank page is the product

The premise above says knowledge goes inert when the heading does the choosing. A menu of methods is a list of headings. The first build offered "Use a fresh pad" and "Join the rarest letters" as buttons, and a learner could reach every "You just invented…" screen without having an idea. So the lab starts from a blank page:

- **Your words are the program.** A cipher is instructions a friend follows with a pencil. Writing them precisely is programming in English, and an ambiguity is the first bug.
- **The friend reads literally.** A fast language model lists every reasonable reading of your sentence. The engine runs each one, and if they disagree you see both results and choose.
- **A fast reader, a careful checker.** The model only turns words into a small program in the engine's grammar. The engine runs it, checks the friend can undo it, attacks it and recognizes it. The model never writes what you read, never names a method and never grades.
- **No network, no problem.** Scramble a few words by hand and the engine works out your rule from the example.

The design, its edge cases and the build order are in [Invent in your own words](invent-in-your-words.md).

This keeps the five moves from the original concept: the problem is the *Encounter*, inventing is *Represent*, a working method is *Exploit*, the attack is *Break* and repairing is *Generalize*. Nothing is staged. The break is whatever the engine actually finds in *your* method.

## A lab from start to finish: Secret Messages

**Current first session.** Start at the homepage, make a private key, and send two meetup notes. See what the friend reads and what the interceptor can infer. Revise the notes and compare the key with Mary’s chart. The archive leads into recap practice, where the learner makes and explains two publishing decisions before seeing either outcome. Both drafts are identical. Only the symbol on an earlier public post changes. The final comparison shows what a viewer could work out in each edition and connects that evidence back to the meetup. Decisions stay on the device and can be reviewed from home.

**Deeper telegram exercise.** The longer historical progression follows below.

1. **The problem:** "1586. Mary, Queen of Scots, is writing to the men planning to free her, in a cipher she trusts with her life."
2. **Invent:** describe a cipher in your own words, such as "move every letter one forward," or scramble the first words by hand. The app encrypts a real 300-letter message with it (the 1917 Zimmermann telegram, in English).
3. **Attack:** the app cracks it in about a second by counting letters, because your most common symbol is probably E. Al-Kindi described this method in Baghdad in the 800s. Walsingham's codebreaker used it to read Mary's letters, and she was executed in 1587.
4. **Repair:** the evidence shows E became the same symbol every time. The learner rewrites their rule. Many people then describe some version of "shift each letter by a different amount, following a word," but the app never suggests it.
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
| **Fair Elections** | pick one winner from ranked ballots | points per rank; drop last place and recount | compares rules on a reconstructed three-finalist profile from Burlington, then searches small elections for a rule that conflicts with a stated criterion | Borda 1770, Condorcet 1785, Arrow 1951 | ranked-choice elections | State |
| **Secrets in Public** | agree on a key while everyone listens | | | Diffie and Hellman, 1976 (and GCHQ, kept secret until 1997) | every chat app | Nationals |
| **Who Gets Which School** | match students to schools | first come; best score first | finds a student and a school who'd both rather switch | Gale and Shapley 1962; NYC high school admissions since 2003; Nobel Prize 2012 | admissions | Nationals |
| **Ranking the Web** | decide which pages matter | count the links to each page | spam pages that all link to each other | Page and Brin, 1998 | search | Nationals |
| **The Deep End** | Mendeleev's table, Planck's and Bose's counting, Born's matrices | | | | | Nationals and later |

**Fair Elections uses a reconstructed profile.** The implementation stores grouped rankings for three Burlington finalists. The 8,980 figure describes the original race. A live search can demonstrate a voting rule's tradeoff on a generated election while we verify the reconstruction and its provenance. [Profile source](https://github.com/sreyassabbani/tsa-sd-26-27/blob/9989b61f34b33428a9415520c999f89a91863c60/labs/fair-elections/burlington.ts)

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
- **From 1883 it has your instructions.** Kerckhoffs's principle: a cipher has to survive the enemy knowing how it works. From that era the adversary holds your friend's instruction card and only the key stays secret, so a rule whose only secret is the rule falls at once.
- **The same character plays a different role in each lab:**
  - the codebreaker in Secret Messages;
  - the noise that flips bits in Torn QR Codes;
  - the ambiguity in Shorter Messages;
  - the strategic voter in Fair Elections.
- **A teammate draws it.** Until then it's a plain geometric mark. No AI-generated character.

This replaces the "quiet mascot" rule in [principles](principles.md) for this entry: the one character is the adversary.

## Around the labs

- **Challenges:** mixed problems that ask for a decision and a reason before naming a lab or method. The recap and mixed practice ask learners to describe a real action and give their reason before seeing the comparison. The mixed run interleaves the two case pairs with an ordinary schedule decision so the student cannot assume each task calls for a lab method. [Paper challenge designs](lesson-design.md#mixed-challenges-on-paper)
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
- **The translator is the main way in when online.** A learner types an invention in their own words, such as "replace each letter with the one to its right on the keyboard."
  - A fast model (Haiku-class) returns every reasonable reading as a program in the engine's grammar. It never writes text the learner sees, never names a method and never grades.
  - The engine runs each reading, merges the ones that behave the same, checks the friend can undo it (encrypt, then decrypt, gets the message back), and the learner confirms it before the adversary attacks.
  - The model proposes, the engine verifies, and the person confirms.
- **Why a small model:** the job is reading one sentence, and speed matters at a table. Target: under 2 seconds. Measured 2026-11-29: about 3 seconds through the Claude CLI with a JSON schema. An eval set of learner phrasings decides which model and whether a larger one is needed.
- **Offline, out of quota or no key:** the learner scrambles a few words by hand and the engine infers the rule. Rehearsed demo sentences are cached in the build. The submitted code runs without our key.
- **Live judging:** a judge's own sentence opens the demo. [Invent in your own words](invent-in-your-words.md#in-judging)

**Our view (revised 2026-11-29):** the block menus handed learners the answer, so inventing from a blank page comes first, not last. The translator, the by-hand path and the friend check are the core of every lab.

## What could change after an attempt

A learner who checks the same rule against three examples gives us a reason to offer a problem where those examples agree and a new one changes the answer. A learner who already tests the boundary could get a different-looking problem and decide whether the same check applies. Both can choose any lab. A suggested problem should leave the decision open and keep its connection to the previous lab out of the prompt.

This is a proposal for sequencing practice. Each observation describes one attempt, such as “checked two cases” or “revised the rule after a counterexample.” The app makes no claim about a learner's personality or preferred way of learning. A diagram can make evidence legible to anyone who needs it.

The translator could optionally return a small set of evidence suggestions alongside its proposed rules. Suggestions stay temporary. The app checks them against the attempt record and confirmed reading, discards unsupported ones, and looks for the same behavior on distinct attempts before using it to suggest another problem. The engine stays deterministic. When there is too little evidence, the learner gets the ordinary path. The first version can keep progress on the device, with a visible reset and no sign-in screen.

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

- **Inside a lab:** a repeatable test can show what the engine finds, whether a repair addresses it, and where that repair stops working.
- **Outside the lab:** the learner's first decision and reason on an unlabeled case can show whether they used the relevant clue on that occasion. A companion case can expose a lucky answer or a rule applied everywhere.
- **Current claim:** The meetup and recap pair provides practice in both moves. The first decisions and reasons show what the learner noticed on that occasion. Durable learning and the benefit of one teaching order over another remain open.

## Release plan

- **Done (2026-11-25): the foundation.**
  - The app scaffold.
  - The engine primitives every lab shares: seeded randomness, counting, search, recognition, the era-locked adversary, timelines with enforced time limits, and the lab flow.
  - The interface primitives, and a component gallery at `/dev`.
  - Details in the [spec](software-dev/spec.md#architecture).
- **Done (2026-11-29): the four State labs on screen,** offline install, the Toolkit, mixed challenges and judge vs. judge, then a responsive redesign and a copy pass.
- **First transfer milestone:** the homepage leads from the meetup to the recap pair. Learners submit both decisions before seeing feedback, can resume after the first decision, and can review their reasons beside the evidence. The production offline check exercises the whole path.
- **Mixed practice and teaching milestone:** `/mix` asks for a decision and a short reason in five situations. Learners can mark the records they used. It shows what the evidence supports only after the learner has answered all five. `/about` ties the practice to the TSA prompt and shows how a teacher can discuss the learner’s original decisions.
- **Follow-up and teaching record:** the festival task asks learners to publish a usable shortlist while keeping identities private. It records the first notice and reason, then shows what viewers and finalists could infer. The learning record gathers the learner’s own decisions and evidence marks for classroom discussion or printing.
- **Classroom milestone:** the homepage shows where the learner is in the practice sequence. Students can export completed decisions from the learning record. The classroom view opens those files locally. Teachers can compare one case across the class or read two cases within each record, including the recap and later festival shortlist.
- **Next: continue inventing in your own words,** in the order in [the design](invent-in-your-words.md#build-order).
- **Georgia State (freeze Feb 12, verify locally):** Telegram invented in the learner's own words (translator, by-hand path, friend check, 1883 era), and the presets removed from every lab. Polish Telegram and one Fair Elections counterexample for the live run. Prepare one unlabeled challenge. Keep Torn QR Codes and Shorter Messages ready for a short worked example if asked. Treat further lecture production, the Toolkit, and judge vs. judge as secondary to rehearsing the main path.
- **Nationals (mid-May):** Secrets in Public, Who Gets Which School, Ranking the Web, the Deep End, class mode and a teacher view.

## Status

The [parallel work handoff](software-dev/parallel-work.md) lists the shared checkpoint, separates lab polish from website work and gives each track its release checks.

**Judging priority.** Open with the meetup and an unlabeled recap decision to show the learning problem. Use Telegram to demonstrate how the engine tests a learner’s rule. Give Fair Elections one live rule change and the resulting counterexample. Give the remaining labs a credible working example and the option to show more if asked. The longer paper lectures are material for the learner experience. [Live presentation plan](software-dev/presentation.md)

- **Proposed 2026-11-25, not yet recorded by the team.** Record the decision here.
- **Open:** the name.
