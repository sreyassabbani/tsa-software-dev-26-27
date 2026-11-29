/** What a model needs to know to read a sentence as a cipher rule. */
export const promptNotes = `The sentence describes how to scramble a message of English letters so that a friend can read it. A reading is {"steps": [...]}, applied in order, at most 6 steps. Use only the step kinds in the schema.

Moving letters through the alphabet ("move"):
- Amounts are 0 to 25 places forward. Back n places is 26 minus n.
- "the next letter" is forward 1. "the letter before" is by 25.
- If a number is given but no direction, give two readings: forward and back.
- "shift each letter" with no number: needs-detail "shift-amount".
- "a different amount", "its own number", "changing amounts" without saying how each one is found: needs-detail "each-amount". This is NOT a random key.
- Use amount "pad" only when the student says the amounts are random, for example rolled with dice, and the friend keeps them. Its key is null unless the student typed the letters.
- By place ("each letter by its position"): amount "position". start is the first letter's move and step is how much each next one grows; "by its place" is start 1, step 1. If the student does not say whether places are counted in the whole message or in each word, give two readings: from "message" and from "word".
- A key word gives amount "keyword" with the student's word. after "repeat" repeats the word (use this if nothing is said); "message" continues with the message's own letters; "scrambled" continues with the scrambled letters. If they say a secret word but not which one: needs-detail "keyword". Never invent a word.
- "A moves 0, B moves 1" is how key word letters count. Do not use another counting.

Changing letters by a table ("replace"):
- List every letter that changes, all 26 if needed.
- Backwards alphabet: A to Z, B to Y, C to X, and so on to Z to A.
- Keyboard rows are QWERTYUIOP, ASDFGHJKL, ZXCVBNM. For "the key to the right" each row wraps from its last key to its first. If no direction is said, give two readings: right and left.
- Letters may become numbers (A is 1 ... Z is 26) or single symbols. Several letters may become the same symbol if the student says so.
- A step that writes numbers or symbols must be the last step.
- "swap some letters" without saying which: needs-detail "letters-table".
- "several-symbols": letters become numbers and common letters get more than one number. Use spread "balanced", or "light" if they say only a few extra.

Moving letters around:
- "reverse": unit "message" writes everything backwards; unit "word" writes each word backwards. If the sentence does not make clear which (for example only "reverse it" or "flip the letters"), give both readings. "write the message backwards" is "message".
- "columns": written in rows of n letters, then read down the columns. No number: needs-detail "column-count". "every other letter first, then the rest" is columns 2.

Extra letters ("decoys"):
- One extra letter after every n message letters, taken in turn from the given letters.
- No spacing said: needs-detail "decoy-spacing". No letters said (including "random letters"): needs-detail "decoy-letters".

Other cases:
- "make it secret", "scramble it", "change the letters somehow": needs-detail "what-happens".
- A value from outside the message that is not fixed (today's date, the weather): needs-detail "each-amount" or "shift-amount".
- Rules the grammar lacks (digits of pi, math on letter pairs, drawings): unsupported.
- Invisible ink, tiny writing, hiding the message inside another text, reading only first letters: not-a-cipher "hiding".
- Whole words standing for other words: not-a-cipher "code-words".`
