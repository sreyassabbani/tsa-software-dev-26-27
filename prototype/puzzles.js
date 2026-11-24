"use strict";

// Receipts are fixed examples. The browser never executes the displayed Python.
const puzzles = [
  {
    title: "Reward points",
    goal: "Award 10 points for an order with five or more items.",
    program: [
      "def points_for(items):",
      "    if items > 5:",
      "        return 10",
      "    return 0",
    ],
    line: 2,
    tests: [
      { call: "points_for(5)", expected: 10, before: 0 },
      { call: "points_for(4)", expected: 0, before: 0 },
      { call: "points_for(6)", expected: 10, before: 10 },
    ],
    fixes: [
      { code: "    if items == 5:", results: [10, 0, 0] },
      { code: "    if items >= 5:", results: [10, 0, 10] },
      { code: "    if items >= 4:", results: [10, 10, 10] },
    ],
    trace: ["At five items, the condition is false.", "At five items, the condition is true."],
    explanation: "The boundary belongs in the reward group. The original condition excludes five itself.",
  },
  {
    title: "Add through the endpoint",
    goal: "Add all the integers from 1 through n, for a positive integer n.",
    program: [
      "def sum_to(n):",
      "    total = 0",
      "    for number in range(1, n):",
      "        total += number",
      "    return total",
    ],
    line: 3,
    tests: [
      { call: "sum_to(3)", expected: 6, before: 3 },
      { call: "sum_to(4)", expected: 10, before: 6 },
      { call: "sum_to(1)", expected: 1, before: 0 },
    ],
    fixes: [
      { code: "    for number in range(n + 1):", results: [6, 10, 1] },
      { code: "    for number in range(1, n + 2):", results: [10, 15, 3] },
      { code: "    for number in range(1, n + 1):", results: [6, 10, 1] },
    ],
    trace: ["With n = 3, the last term added is 2.", "With n = 3, the last term added is 3."],
    explanation: "Python stops before the upper bound of range. Raising that bound includes n. Starting at zero also works since adding zero leaves the total unchanged.",
  },
  {
    title: "Convert to minutes",
    goal: "Return the total duration in minutes from hours and leftover minutes.",
    program: [
      "def total_minutes(hours, minutes):",
      "    hour_minutes = hours * 60",
      "    total = hour_minutes + hours",
      "    return total",
    ],
    line: 3,
    tests: [
      { call: "total_minutes(1, 20)", expected: 80, before: 61 },
      { call: "total_minutes(2, 15)", expected: 135, before: 122 },
      { call: "total_minutes(0, 45)", expected: 45, before: 0 },
    ],
    fixes: [
      { code: "    total = hour_minutes - minutes", results: [40, 105, -45] },
      { code: "    total = hours + minutes", results: [21, 17, 45] },
      { code: "    total = hour_minutes + minutes", results: [80, 135, 45] },
    ],
    trace: ["For (1, 20), hour_minutes is 60, but total adds the hours again.", "The same 60 is combined with the 20 leftover minutes."],
    explanation: "Once hours have been converted, add the leftover minutes to the converted value.",
  },
  {
    title: "Count the even numbers",
    goal: "Count how many whole numbers in the list are even.",
    program: [
      "def count_even(values):",
      "    count = 0",
      "    for value in values:",
      "        if value % 2 == 1:",
      "            count += 1",
      "    return count",
    ],
    line: 4,
    tests: [
      { call: "count_even([2, 4, 5])", expected: 2, before: 1 },
      { call: "count_even([0, 1, 3])", expected: 1, before: 2 },
      { call: "count_even([3, 5])", expected: 0, before: 2 },
    ],
    fixes: [
      { code: "        if value % 2 == 0:", results: [2, 1, 0] },
      { code: "        if value // 2 == 0:", results: [0, 2, 0] },
      { code: "        if value == 2:", results: [1, 0, 0] },
    ],
    trace: ["The value 2 has remainder 0, so its count is skipped.", "The condition accepts remainder 0 and counts 2."],
    explanation: "Even numbers leave no remainder when divided by two. A remainder of one identifies odd numbers.",
  },
  {
    title: "Keep a running total",
    goal: "Return the sum of all the prices in the list.",
    program: [
      "def basket_total(prices):",
      "    total = 0",
      "    for price in prices:",
      "        total = price",
      "    return total",
    ],
    line: 4,
    tests: [
      { call: "basket_total([3, 5])", expected: 8, before: 5 },
      { call: "basket_total([4, 2, 7])", expected: 13, before: 7 },
      { call: "basket_total([9])", expected: 9, before: 9 },
    ],
    fixes: [
      { code: "        total += 1", results: [2, 3, 1] },
      { code: "        total += price", results: [8, 13, 9] },
      { code: "        total -= price", results: [-8, -13, -9] },
    ],
    trace: ["The second price replaces 3 with 5.", "The second price adds 5 to 3, leaving 8."],
    explanation: "Assignment replaces the running total. Adding the next price preserves the earlier prices.",
  },
  {
    title: "Use the right starting value",
    goal: "Return the largest number in a nonempty list, including lists of negative numbers.",
    program: [
      "def largest(values):",
      "    best = 0",
      "    for value in values:",
      "        if value > best:",
      "            best = value",
      "    return best",
    ],
    line: 2,
    tests: [
      { call: "largest([-4, -2])", expected: -2, before: 0 },
      { call: "largest([-6, -7])", expected: -6, before: 0 },
      { call: "largest([3, 7])", expected: 7, before: 7 },
    ],
    fixes: [
      { code: "    best = abs(values[0])", results: [4, 6, 7] },
      { code: "    best = -1", results: [-1, -1, 7] },
      { code: "    best = values[0]", results: [-2, -6, 7] },
    ],
    trace: ["best starts at 0. Neither negative number can replace it.", "best starts at -4. Comparing -2 with -4 updates best to -2."],
    explanation: "A starting number should come from the list itself. Zero may be bigger than every candidate even though it was never in the list.",
  },
];
