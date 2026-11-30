# Reframe State handoff

The shared checkpoint includes the meetup, recap, mixed cases, festival follow-up and printable learning record. The learning goal is to help students notice when an idea applies in a new situation. A student's first decision and reason give us evidence about that attempt. A separate learner study would be needed to measure improvement over time.

## Lab track · `workbench-polish`

Start on the parallel branch from the shared checkpoint. This track owns the Fair Elections, Torn QR and Shorter Messages lab screens and their corresponding lab data and tests.

1. **Fair Elections.** Check the explanation and source label for the reconstructed Burlington data. Prepare one short demonstration that starts from a learner's own counting rule and ends with a small, understandable counterexample. Record how to reproduce it.
2. **Torn QR and Shorter Messages.** Complete one by-hand run per lab. Check that learners can see the exact bit change or the two messages that collide. Check that they can revise and try again. Keep historical names in the reveal and source any historical claims in the lab data.
3. **Review controls and copy on a phone-sized viewport.** Verify keyboard access, reload recovery and the sample data labels. Add focused regression tests for fixes and record the rehearsed inputs and outcomes in a lab-track note.

| Own this track | Coordinate before editing |
| --- | --- |
| `app/labs/fair-elections/`, `app/labs/torn-qr/`, `app/labs/shorter-messages/`, and their matching `labs/` directories | Shared UI, route registration, device storage, the offline journey, roadmap and judging scripts |

A lab-track PR is ready when the three rehearsed paths work, the evidence is legible on phone and desktop, and `bun run ci` passes. Open a PR to `main` so the website track can run the integrated offline demo before merging.

## Website track · `main`

This track owns the homepage, meetup-to-practice flow, festival follow-up, learning record, shared UI, persistence, serving and integrated release checks.

1. Run the exact demo sequence from a clean device and rehearse it on the judging hardware.
2. Check phone installation, airplane-mode cold launch and timing on the oldest demo phone. Record the device and timing results in the demo checklist.
3. Use the learning-record export and classroom view to compare first and follow-up responses within a single record during a rehearsal. Record what learners notice, and use it to guide a future round of learner testing.

Land focused changes on the owning branch. Pull updates from `main` into `workbench-polish` before its PR is reviewed. The owning track coordinates any change that touches the other track's paths.

## Resume from this checkpoint

Run `bun run serve` for a single-machine or judging LAN preview. Start on the homepage and carry one first answer all the way through the learning record. `bun run ci` checks the build and engine. `bun run check:offline` exercises the production learner path, including reload and printing.

See the [roadmap](../roadmap.md), [demo checklist](demo.md), and [remaining work](../../TODO.md).
