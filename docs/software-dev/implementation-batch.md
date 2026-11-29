# Invention and interface implementation batch

Started 2026-11-29. Scope is TSA Software Development only.

## Responsibilities

| Workstream | Difficulty | Assignment | Owned files |
| --- | --- | --- | --- |
| Validated rule grammar, interpreter, undo checks, bounded inference from examples | Hard | One Sol agent | New `labs/secret-messages/rules/` modules and tests |
| Draft validation, save, reload and resume | Medium | One Luna agent | `app/lib/progress*`, meetup, QR/compression/elections lab controllers |
| Shared typography, spacing and controls | Small | Big Pickle, continuing Beam's partial edits after its free quota failed | Existing CSS and generic button primitives |
| App integration, offline journeys, review and GitHub delivery | Integration | Parent | Telegram workbench, home, scripts and documentation |

Agents use disjoint file ownership and do not commit or push. The parent reviews and integrates their changes before pushing a coherent batch. No additional Sol or Luna agents are assigned.

## Invariants

- Engine modules remain pure, deterministic, bounded and independently tested.
- A hand-worked example is evidence for possible rules, not proof of the learner's intent. Ambiguous examples remain ambiguous.
- Unsupported rules remain explicit; they never silently become a different supported rule.
- No new method presets, historical names before reveal, or answer-giving repair suggestions.
- Restoring a draft must not overwrite it during hydration, replay an attack automatically, or invent a saved verdict.
- Existing device progress, completion, reset and undo remain compatible.
- Typography changes preserve the current theme and responsive layouts; controls keep 44px targets.

## Release gates

1. Review the engine API and tests; integrate only the supported subset.
2. Verify reload recovery of unfinished inventions and legacy/malformed saves.
3. Compare rendered phone and desktop layouts and correct visual regressions.
4. Run lint, type checks, tests, production build and the offline journey.
5. Commit and push the reviewed batch to the existing feature branch; update its PR if available.

## Later work

The network translator, full Telegram screen replacement, captured-instructions era, QR/election grammars and source-quote reveals remain later stages of `docs/invent-in-your-words.md`. This first batch does not claim they are implemented. Real iPhone/iPad installation and demo-hardware timing still require those physical devices.

## Integrated result

- Sol delivered validating grammar, interpreter, inverse and collision checks, descriptions, inference from up to four examples, and 44 new invariant tests. Supported steps are fixed shifts, progressive shifts, reversal and partial/complete letter tables, composed in bounded programs.
- The initial Telegram by-hand panel accepts one example and displays the engine's readings. Only reversible fixed-shift readings currently apply to the existing draft/attack pipeline; the other supported grammar stays explicitly preview-only in this first UI slice.
- Luna delivered save/reload recovery for meetup editor state and the three other lab drafts, safe hydration, constructor-checked verdict reconstruction, and reset/undo compatibility. Parent review fixed JSON-null decoding and preservation of empty check-bit coverage, with regression tests.
- Beam's partial typography work was completed by the user-authorized Big Pickle agent after Beam hit its free limit. Shared type/control tokens now cover the existing surfaces. Parent phone review corrected the clipped sample selector and wrapped eyebrow.
- The production offline journey verifies authored by-hand application, draft reloads, unknown meetup outcomes, sharing-choice recovery, QR/compression/election recovery, responsive layouts and reset/undo. It makes no external network requests.

**Later, 2026-11-29:** the Telegram rules above were folded into the engine in `labs/secret-messages/rule*.ts`, which has one grammar, interpreter and inference. The by-hand panel was replaced by the blank invent screen.
