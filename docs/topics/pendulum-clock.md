# A clock that keeps time

## The problem

“A clock can agree with another clock in the morning and fall behind when its room warms. How would you keep the ticks steady?” George Graham describes the heat and cold problem in his Royal Society paper. The simulation opens with two clock faces with no parts labeled for repair. [George Graham, Royal Society manuscript, 1726](https://makingscience.royalsociety.org/items/clp_3ii_20/paper-a-contrivance-to-avoid-irregularities-in-a-clocks-motion-occasioned-by-the-action-of-heat-and-cold-upon-the-pendulum-by-george-graham)

## The blank page

The learner starts with an adjustable hanging weight. They choose where it hangs, how far it swings, and what to change when the clock disagrees with a reference. For a mechanical design, they can specify how pieces that change length move the weight up or down. The menu this replaces would offer small-arc operation, a simple length adjustment, Graham's mercury pendulum and a Harrison-style gridiron.

## Grammar

Represent a design as nominal effective length, tested swing angle, up to four vertical segments with a length, material and signed contribution to effective length, plus an optional calibration instruction. For each test the model adds signed linear thermal changes and computes the period of an ideal circular pendulum from effective length and amplitude. Use precomputed dimensionless period factors for the bounded angle grid and fixed units for lengths and reference error. Treat calibration as a reproducible length move or tick multiplier applied once at a stated condition. A sealed column moving its center of mass up as it expands can be represented by an effective signed coefficient if the learner describes that motion explicitly.

| Example input | Reading |
| --- | --- |
| “Lower the weight two millimeters.” | Increase the effective hanging length by 2 mm. |
| “Make it swing half as far.” | Halve the reference release angle and read the updated tick interval. |
| “Make it shorter when it gets hot.” | Could be a person resetting the bob or a built-in reverse thermal motion. Ask for frequency or mechanism, respectively. |
| “Put a metal rod under it.” | Could extend effective length or lift the bob when it grows. Ask which end moves and show the two hot readings. |
| “Attach one piece facing up, one facing down.” | Signed segments, but ask which materials and lengths. |
| “Make the weight heavier.” | Change only bob mass. The ideal model gives the same period, with this modeling limit visible. |
| “Set it using another clock in the morning.” | Single calibration at the scenario's morning conditions. Specify what is adjusted and by how much, or give a bounded calibration procedure. |
| “Make the tick shorter by one percent.” | Apply a fixed indicated-time adjustment. Could refer to motion or display calibration. Show how the two traces differ on the follow-up if their displayed rates agree. |
| “Let the fluid rise inside the weight as it gets warm.” | Signed effective center-of-mass term. Ask for a coefficient or dimensions supported by the model. |

Exclude escapement geometry, the ship's motion, damping, air drag, friction, thermal lag, rod flex and an arbitrary path for the bob. Keep material coefficients sourced and label calibration and environmental readings as samples.

## Friend check

Trace one tick at the calibration condition and one after a condition changes. Display which pieces move the bob in which direction, effective length and elapsed reference time. Reject a nonpositive length or inconsistent attachment dimensions. If two readings share a calibration result, use another temperature or swing to test the action the learner actually meant.

## Adversary

| Era and source | What it tries and shows |
| --- | --- |
| **1673.** [Christiaan Huygens, *Horologium Oscillatorium*, part I](https://www.17centurymaths.com/contents/huygens/horologiumpart1.pdf) | Change release amplitude while nominal length and temperature stay fixed. Show two tick intervals and the clock faces after the same reference duration. Huygens describes the circular-swing problem and a different path for addressing it. |
| **1726.** [Graham, Royal Society manuscript](https://makingscience.royalsociety.org/items/clp_3ii_20/paper-a-contrivance-to-avoid-irregularities-in-a-clocks-motion-occasioned-by-the-action-of-heat-and-cold-upon-the-pendulum-by-george-graham) | Warm or cool the assembly uniformly at a fixed release angle. The witness shows the effective length change and drift relative to the reference after a labeled sample interval. |

Choose a finite grid of angle changes and temperature changes and try smaller deviations first. Run amplitude tests within the angles the built clock's declared release mechanism can sustain. Attacks report accumulated error beyond a specified tolerance. Separate angle and temperature so the learner sees which condition changed.

## Families and repair

- **Graham-style compensation.** Warming grows the supporting rod down and causes a rising center of mass that counters its effect. Match the direction of both observed contributions as well as temperature sensitivity, with staggered temperature probes. A zero-slope result alone could come from different mechanics. [Graham, 1726](https://makingscience.royalsociety.org/items/clp_3ii_20/paper-a-contrivance-to-avoid-irregularities-in-a-clocks-motion-occasioned-by-the-action-of-heat-and-cold-upon-the-pendulum-by-george-graham)
- **Harrison-style gridiron compensation.** Opposed expansion through linked segments cancels much of the net bob motion. Use direction and relative expansion in addition to the final tick trace. Show the learner's shorter mechanism as a relative when it omits parts of the historical design. Use the date of the account and attribute the published account to Short. [James Short, Royal Society letter, 1752](https://makingscience.royalsociety.org/items/l-and-p_2_319/letter-of-the-invention-of-the-compensating-pendulum-from-james-short-to-r-davell)

A length correction can fix an offset. Keeping the swing small can keep a session within tolerance. An opposing thermal motion can address drift across temperatures. A mechanical design must still meet the amplitude test. Huygens's guided path belongs in historical context after the learner's reveal because the circular model cannot simulate it.

## Life and by hand

Adjust the virtual bob, then time multiple swings of a string and light object against a stopwatch to compare repeats at two safe, small amplitudes or two lengths. The manufacturer of a floor clock gives a related bob adjustment for its rate. [Howard Miller, floor clock speed adjustment](https://support.howardmiller.com/portal/en/kb/articles/how-to-adjust-the-time-speed-of-a-floor-clock-16-6-2021)

Offline, move the bob on a blank ruler and record the next action after observing its rate. Let the learner draw or enter each segment end and material independently if they propose a new assembly. Capture the direction in which each warmed segment moves the bob before confirming the design.

## Risks, cost and rule 10

**6–9 days**, roughly 450–650 engine lines across period calculation, calibration, validation and traces, excluding tests. A signed term alone can hide physically impossible mounts. Before building the full lab, verify every supported assembly and compare its effective-length and period curves with a tabletop demonstration. Ship the labeled ideal model only if the sample witnesses survive that check. Historical clocks had effects outside the model.

An “add compensation” button or an opposed piece placed by default gives away the repair. Keep the bob and ruler initially plain. The failure screen shows the changed condition, displacements and time readings without a suggested material or layout.
