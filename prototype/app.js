"use strict";

const get = (id) => document.getElementById(id);
const traceEnabled = new URLSearchParams(location.search).get("feedback") !== "tests";
const step = get("step");
let index = 0;
let attempts = [];

// Build text nodes explicitly so learner answers are always treated as text.
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function showStep(title, focus = true) {
  const heading = element("h3", title);
  heading.id = "step-title";
  heading.tabIndex = -1;
  step.replaceChildren(heading);
  get("status").textContent = "";
  if (focus) heading.focus();
}

function submitButton(form, text, submit) {
  const button = element("button", text);
  button.type = "submit";
  form.append(button);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(new FormData(form));
  });
}

function choiceForm(legend, options, button, submit) {
  const form = element("form");
  const choices = element("fieldset");
  choices.append(element("legend", legend));
  for (const { value, text } of options) {
    const label = element("label");
    label.className = "choice";
    const input = element("input");
    input.type = "radio";
    input.name = "choice";
    input.value = value;
    input.required = true;
    label.append(input, element("code", text));
    choices.append(label);
  }
  form.append(choices);
  submitButton(form, button, (data) => submit(Number(data.get("choice"))));
  step.append(form);
}

function showProgram(puzzle, markedLine) {
  const lines = puzzle.program.map((code, index) => {
    const row = element("span");
    row.className = markedLine === index + 1 ? "code-line marked" : "code-line";
    const number = element("span", index + 1);
    number.className = "line-number";
    row.append(number, document.createTextNode(code));
    return row;
  });
  get("program").replaceChildren(...lines);
}

function startPuzzle(focus = true) {
  const puzzle = puzzles[index];
  const predictionCase = puzzle.tests[1];
  get("progress").textContent = `Puzzle ${index + 1} of ${puzzles.length}`;
  get("puzzle-title").textContent = puzzle.title;
  get("goal").textContent = puzzle.goal;
  get("example-call").textContent = puzzle.tests[0].call;
  get("expected").textContent = puzzle.tests[0].expected;
  get("actual").textContent = puzzle.tests[0].before;
  showProgram(puzzle);
  showStep("Predict the output", false);
  if (focus) get("puzzle-title").focus();

  const form = element("form");
  const fields = element("fieldset");
  const label = element("label", "What will the program currently return?");
  label.htmlFor = "prediction";
  const answer = element("input");
  answer.id = "prediction";
  answer.name = "prediction";
  answer.type = "text";
  answer.autocomplete = "off";
  answer.required = true;
  fields.append(label, element("code", predictionCase.call), answer);
  form.append(fields);
  submitButton(form, "Check prediction", (data) => {
    const guess = data.get("prediction").trim();
    if (!/^[+-]?\d+$/.test(guess)) {
      get("status").textContent = "Enter a whole number, such as 0 or -2.";
      answer.focus();
      return;
    }
    findLine(puzzle, Number(guess) === predictionCase.before);
  });
  step.append(form);
}

function findLine(puzzle, predictedCorrectly) {
  showStep("Find the bug");
  const prefix = predictedCorrectly ? "Correct." : "Check your prediction.";
  step.append(element("p", `${prefix} The current program returns ${puzzle.tests[1].before} for that input.`));
  choiceForm("Which line causes the bug?", puzzle.program.map((line, index) => ({
    value: index + 1, text: `${index + 1}  ${line.trim()}`,
  })), "Choose a line", (line) => selectFix(puzzle, predictedCorrectly, line));
}

function selectFix(puzzle, predictedCorrectly, line) {
  showProgram(puzzle, puzzle.line);
  showStep("Choose a fix");
  const feedback = line === puzzle.line ? "You found the buggy line." : "The bug is on a different line.";
  step.append(element("p", `${feedback} Choose a replacement for line ${puzzle.line}.`));
  choiceForm("Replacement line", puzzle.fixes.map((fix, index) => ({
    value: index, text: fix.code.trim(),
  })), "Check fix", (choice) => explainFix(puzzle, predictedCorrectly, line, choice));
}

function receiptTable(puzzle, fix) {
  const table = element("table");
  table.className = "receipt";
  const heading = table.createTHead().insertRow();
  for (const title of ["Test", "Expected", "Before", "Your fix"]) {
    const cell = element("th", title);
    cell.scope = "col";
    heading.append(cell);
  }
  const body = table.createTBody();
  puzzle.tests.forEach((test, index) => {
    const row = body.insertRow();
    for (const value of [test.call, test.expected, test.before, fix.results[index]]) {
      row.insertCell().textContent = value;
    }
  });
  return table;
}

function explainFix(puzzle, predictedCorrectly, line, choice) {
  const fix = puzzle.fixes[choice];
  const passed = puzzle.tests.filter((test, index) => test.expected === fix.results[index]).length;
  showStep("Explain the result");
  step.append(element("p", `Your fix passes ${passed} of ${puzzle.tests.length} example tests.`), receiptTable(puzzle, fix));

  const form = element("form");
  const fields = element("fieldset");
  const label = element("label", "Why did the original output differ from what was expected?");
  label.htmlFor = "explanation";
  const answer = element("textarea");
  answer.id = "explanation";
  answer.name = "explanation";
  answer.rows = 3;
  answer.required = true;
  fields.append(label, answer);
  form.append(fields);
  submitButton(form, "Finish puzzle", (data) => {
    const explanation = data.get("explanation").trim();
    if (!explanation) {
      get("status").textContent = "Write a short explanation before continuing.";
      answer.focus();
      return;
    }
    attempts.push({ predictedCorrectly, lineCorrect: line === puzzle.line, fixCorrect: passed === puzzle.tests.length });
    reviewPuzzle(puzzle, fix, passed);
  });
  step.append(form);
}

function reviewPuzzle(puzzle, fix, passed) {
  const allPassed = passed === puzzle.tests.length;
  const correct = allPassed ? fix : puzzle.fixes.find((candidate) => (
    puzzle.tests.every((test, index) => test.expected === candidate.results[index])
  ));
  showStep("Review the fix");
  step.append(element("p", allPassed ? "Your fix passed all example tests." : "This replacement passes all example tests."));
  step.append(element("code", correct.code.trim()), receiptTable(puzzle, correct));
  if (traceEnabled) {
    const trace = element("div");
    trace.className = "trace";
    trace.append(
      element("h4", "What changed"),
      element("p", "Before — " + puzzle.trace[0]),
      element("p", "After — " + puzzle.trace[1]),
    );
    step.append(trace, element("p", puzzle.explanation));
  }
  const last = index === puzzles.length - 1;
  const next = element("button", last ? "See practice summary" : "Next puzzle");
  next.type = "button";
  next.addEventListener("click", () => {
    index += 1;
    if (last) finishPractice();
    else startPuzzle();
  });
  step.append(next);
}

function finishPractice() {
  get("workspace").hidden = true;
  get("complete").hidden = false;
  get("progress").textContent = `${puzzles.length} puzzles completed`;
  const counts = (key) => attempts.filter((attempt) => attempt[key]).length;
  get("summary").textContent = `You predicted ${counts("predictedCorrectly")} outputs, located ${counts("lineCorrect")} bugs, and chose ${counts("fixCorrect")} fixes that passed all example tests, out of ${puzzles.length} puzzles.`;
  get("complete-title").focus();
}

get("restart").addEventListener("click", () => {
  index = 0;
  attempts = [];
  get("complete").hidden = true;
  get("workspace").hidden = false;
  startPuzzle();
});

startPuzzle(false);
