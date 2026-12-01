# Fastest route through towns

## The problem

“A researcher at RAND wants to get from one city to another as fast as possible. The roads take different amounts of time. How would you choose a route?” Use a sample map with a start and a destination. [Richard Bellman, *On a Routing Problem*, 1958, p. 87](https://www.cs.yale.edu/homes/lans/readings/routing/bellman-routing-1958.pdf)

## The blank page

Describe what a friend should mark, expand and stop exploring, or work an example on the map. A menu would give away fewest hops, cheapest next leg, exhaustive search, Bellman's repeated updates and Dijkstra's shortest-path method.

## Grammar

Use up to six towns on a directed map with positive integer travel times. A rule chooses which open path or town to inspect, which neighbors to record, when to replace a record, and when to stop. It may keep one route or a bounded list of candidates. A comparison can use last-leg time, summed time, number of legs or a stable learner-chosen order. Complete paths never repeat a town. Repeated-update rules use at most five full passes, with a declared within-pass update mode.

| Example input | Reading |
| --- | --- |
| “Pick the road with the lowest minutes every time.” | Take the smallest outgoing edge, ask what to do when there is no unused road. |
| “Try all the one-road trips before two-road trips.” | By hop count, shortest so far in number of edges. Ask when to stop. |
| “Write down all ways there and add them up.” | Enumerate simple routes, then minimize total time with an explicit tie rule. |
| “Stop as soon as I see the destination.” | Stop when first added to the list or when selected for expansion. Show a case where the initial route to it is worse. |
| “Always take the shortest one.” | Could mean smallest next edge or smallest total from the start. Show the first branch where those lead different ways. |
| “Cross that town out when you find it.” | On first discovery, or when its candidate route is selected. Show a town first found with a bad label. |
| “Only change the number on a town if I can get there quicker.” | Replace a tentative time only on strict improvement. Ask which town or edge to inspect next. |
| “Sweep the map until the numbers stop changing.” | Full edge passes, stop on an unchanged pass or the bound. Ask whether a pass sees changes made within it. |
| “Take the best time so far and mark that town done.” | Minimize the current full time, finalize on selection. Ask how to handle ties and unreachable towns. |

Exclude negative times, live traffic, geographic shortcuts and multi-stop tours. “Head east” needs bearings, which the sample lacks. Keep it as an unsupported idea.

## Friend check

Trace town, previous town, time so far and the next selection until a route or an explicit “no route” is returned. Validate that edges join and sum their times independently. Clarify equal next choices and premature exhaustion. On a sample with S→A at 1, A→T at 10, S→B at 3 and B→T at 1, cheapest outgoing follows the 11-minute route and a full-time search finds the 4-minute one.

## Adversary

| Era and source | What it tries and shows |
| --- | --- |
| **1958.** [Bellman, pp. 87–88](https://www.cs.yale.edu/homes/lans/readings/routing/bellman-routing-1958.pdf) | Compare against repeated path-cost updates on complete positive-time maps, as in Bellman's stated setup. Show the two routes and the sum along each. A fewest-legs rule can pick one expensive direct link over two cheap links. |
| **1959.** [Dijkstra, problem 2](https://www.cs.yale.edu/homes/lans/readings/routing/dijkstra-routing-1959.pdf) | Include sparse positive maps. Rerun on a small branching network and compare correctness first, then work against the published settle-by-time reference. Show expansion counts on the same input. Mark an excess over a stated budget separately from a wrong route. |

Search a fixed bank of at most 64 maps with ascending town count and a documented tie order. Reachability and path sums make the witness auditable. The work budget is a labeled challenge constraint, not a claim about historical hardware.

## Families and repair

- **Bellman-style successive updates.** Each pass can improve town times and extends the reach of previous routes. Test pass-by-pass time labels, including a case whose answer cannot arrive in one synchronous pass. [Bellman, 1958, pp. 87–88](https://www.cs.yale.edu/homes/lans/readings/routing/bellman-routing-1958.pdf)
- **Dijkstra's method.** Trace finalization in nondecreasing total travel time and show a provisional time falling before finalization. Use tied times as equivalent and distinguish exhaustive enumeration by the work trace. [Dijkstra, 1959, problem 2](https://www.cs.yale.edu/homes/lans/readings/routing/dijkstra-routing-1959.pdf)

Checking all paths can fix a local choice. The cost witness gives the learner a reason to find a way to stop sooner. Reveal which trace resembles the published procedure. Keep named comparisons out of earlier views.

## Life and by hand

On the same small map, change one road's travel time and ask whether the same route still wins. The same problem of minimizing the summed cost of links appears in network routing. [IETF, OSPF Version 2, §16.1](https://datatracker.ietf.org/doc/html/rfc2328#section-16.1)

Mark chosen towns and write travel times in blank fields. If the trace fits several rules, ask the learner to choose the next move on a map where they diverge. Ask for a raw ordering decision when multiple programs still fit.

## Risks, cost and rule 10

**4–6 days**, roughly 350–500 engine lines across validation, interpreter, reference solvers and case search, excluding tests. Clarify the unit of “nearest” before execution. The map is static and the travel times are supplied. A real route planner handles additional constraints.

The map must show times on edges without routing suggestions. An automatic “lowest total” sort or a filled “time from start” table would do the essential work. Compute a trace only after the learner's actions or interpreted instructions supply the computation.
