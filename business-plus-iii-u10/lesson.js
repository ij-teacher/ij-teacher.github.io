"use strict";

const traits = [
  ["Ambitious"],
  ["Hardworking"],
  ["Enthusiastic"],
  ["Reliable"],
  ["Flexible"],
  ["Speaks English and another named language"],
  ["Good communication skills"],
  ["Team player"],
  ["Good with people"]
];

const listeningDetails = [
  ["Fit-for-Fun is looking for a whole new team for its fitness center.", "F", "It is looking for full-time front desk staff to join its team."],
  ["All applicants for the Fit-for-Fun job will be interviewed.", "F", "Only shortlisted candidates will be contacted for an interview."],
  ["Sumalee has missed the closing date for applications.", "F", "The closing date is tomorrow."],
  ["The salary for the marketing trainee is negotiable.", "F", "The marketing job offers a fixed salary. The fitness center salary is negotiable."],
  ["The marketing job is suitable for career beginners.", "T", "The ad describes it as an entry-level position."],
  ["The training program lasts for three months.", "N", "No duration is given for the marketing training program."],
  ["Umar is interested in a job in Kuala Lumpur.", "T", "He reads a Kuala Lumpur job ad and plans to request a reference."],
  ["The construction company is looking for experienced staff.", "F", "It is looking for junior office staff straight from college."],
  ["Umar works for a travel agency every summer.", "N", "He mentions working for an agency during a summer vacation. The conversation does not say he does it every year."]
];

const vocabulary = [
  ["The company received over 100 {} for the job they advertised."],
  ["Is the salary fixed or is it {}?"],
  ["My last employer gave me a very good {}."],
  ["Isamu is {} and hopes to be CEO one day."],
  ["Lee got a {} to help him train for the interview."],
  ["I’m not sure if ambition is a(n) {} or a(n) {}."],
  ["If a job is suitable for beginners, it is a(n) {} position."],
  ["To {} means to make a list of the most suitable {}."]
];

const wordBank = [
  "applicants", "applications", "entry-level", "management trainer", "ambitious",
  "negotiable", "reference", "strength", "shortlist", "weakness"
];

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function exercise(formId, rows, buildRow) {
  const form = document.getElementById(formId);
  const list = element("ol", "", "exercise");
  const fields = {formId, items: []};
  rows.forEach((row, index) => {
    const item = element("li");
    buildRow(item, row, index, fields);
    list.append(item);
  });

  const controls = element("div", "", "actions");
  const reset = element("button", "Reset", "secondary");
  reset.type = "reset";
  if (!fields.items.length) {
    controls.append(reset);
    form.append(list, controls);
    return;
  }
  const check = element("button", "Check answers", "primary");
  const show = element("button", "Show answers", "secondary");
  const score = element("output");
  score.setAttribute("role", "status");
  check.type = "submit";
  show.type = "button";
  controls.append(check, show, reset, score);
  form.append(list, controls);

  function clear(field) {
    field.feedback.textContent = "";
    delete field.control.dataset.status;
    field.control.removeAttribute("aria-invalid");
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    let correct = 0;
    for (const field of fields.items) {
      const matches = field.value === field.answer;
      correct += Number(matches);
      field.control.dataset.status = matches ? "correct" : "review";
      field.control.setAttribute("aria-invalid", String(!matches));
      field.feedback.textContent = matches ? "Correct." : field.value ? "Try again." : "Choose an answer.";
    }
    score.textContent = `${correct} of ${fields.items.length} correct.`;
  });

  show.addEventListener("click", () => {
    for (const field of fields.items) {
      clear(field);
      field.value = field.answer;
      field.feedback.textContent = field.explanation;
    }
    score.textContent = "Answers shown.";
  });

  form.addEventListener("reset", () => {
    fields.items.forEach(clear);
    score.textContent = "";
  });
  for (const field of fields.items) {
    field.control.addEventListener("change", () => {
      clear(field);
      score.textContent = "";
    });
  }
}

function addListeningQuestions(formId, rows, options) {
  exercise(formId, rows, (item, [text, answer, explanation], index, fields) => {
    const fieldset = element("fieldset", "", "choice-group");
    const legend = element("legend", text);
    const choices = element("div", "", "square-choices");
    const name = `${formId}-${index + 1}`;
    const radios = options.map(([value, label]) => {
      const option = element("label", "", "square-choice");
      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = name;
      radio.value = value;
      option.append(radio, element("span", label));
      choices.append(option);
      return radio;
    });
    fieldset.append(legend, choices);
    item.append(fieldset);
    if (answer === undefined) return;

    const feedback = element("span", "", "field-feedback");
    feedback.id = `${name}-feedback`;
    fieldset.setAttribute("aria-describedby", feedback.id);
    fieldset.append(feedback);
    fields.items.push({
      control: fieldset, answer, explanation, feedback,
      get value() { return radios.find(radio => radio.checked)?.value || ""; },
      set value(value) { for (const radio of radios) radio.checked = radio.value === value; }
    });
  });
}

addListeningQuestions("qualities", traits, [
  ["S", "Sumalee"], ["U", "Umar"], ["N", "Not mentioned"]
]);
addListeningQuestions("details", listeningDetails, [
  ["T", "True"], ["F", "False"], ["N", "Not stated"]
]);

const bank = document.getElementById("word-bank");
const keywords = document.getElementById("keywords");
const wordButtons = [];
const blanks = [];
let selectedWord = "";
let drag = null;

function selectWord(word) {
  selectedWord = word;
  for (const button of wordButtons) {
    button.setAttribute("aria-pressed", String(button.textContent === word));
  }
}

function fillBlank(blank, word) {
  blank.textContent = word || "Blank";
  blank.setAttribute("aria-label", word ? `${blank.dataset.label}, ${word}` : `${blank.dataset.label}, empty`);
  blank.classList.toggle("filled", Boolean(word));
}

function endDrag(event) {
  if (!drag || drag.pointerId !== event.pointerId) return;
  const {button, ghost} = drag;
  drag = null;
  ghost?.remove();
  if (event.type !== "pointerup") return;
  const target = document.elementFromPoint(event.clientX, event.clientY);
  if (!ghost) {
    const word = button.textContent;
    if (button.contains(target)) selectWord(selectedWord === word ? "" : word);
    return;
  }
  const blank = target?.closest(".word-blank");
  if (blank && keywords.contains(blank)) {
    fillBlank(blank, button.textContent);
    selectWord("");
  }
}

for (const word of wordBank) {
  const item = element("li");
  const button = element("button", word, "word-chip");
  button.type = "button";
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", event => {
    if (event.detail === 0) selectWord(selectedWord === word ? "" : word);
  });
  button.addEventListener("pointerdown", event => {
    if (event.button !== 0 || drag) return;
    drag = {button, pointerId: event.pointerId, x: event.clientX, y: event.clientY, ghost: null};
    button.setPointerCapture(event.pointerId);
  });
  button.addEventListener("pointermove", event => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
    if (!drag.ghost) {
      drag.ghost = element("span", word, "word-ghost");
      drag.ghost.setAttribute("aria-hidden", "true");
      document.body.append(drag.ghost);
    }
    drag.ghost.style.left = `${event.clientX}px`;
    drag.ghost.style.top = `${event.clientY}px`;
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    button.addEventListener(event, endDrag);
  }
  wordButtons.push(button);
  item.append(button);
  bank.append(item);
}

exercise("keywords", vocabulary, (item, [sentence], index) => {
  const line = element("div", "", "word-question");
  sentence.split("{}").forEach((part, partIndex) => {
    if (partIndex) {
      const blank = element("button", "", "word-blank");
      blank.type = "button";
      blank.dataset.label = `Sentence ${index + 1}, blank ${partIndex}`;
      fillBlank(blank, "");
      blank.addEventListener("click", () => {
        if (!selectedWord) return;
        fillBlank(blank, selectedWord);
        selectWord("");
      });
      blanks.push(blank);
      line.append(blank);
    }
    line.append(part);
  });
  item.append(line);
});

keywords.addEventListener("reset", () => {
  for (const blank of blanks) fillBlank(blank, "");
  selectWord("");
});

const sections = [...document.querySelectorAll(".outline a")];
function markCurrentSection() {
  const active = sections.findLast(link => document.querySelector(link.hash).getBoundingClientRect().top <= 96);
  for (const link of sections) {
    if (link === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", markCurrentSection, {passive: true});
markCurrentSection();

document.getElementById("download-drafts").addEventListener("click", () => {
  const resume = document.getElementById("resume").value.trim();
  const letter = document.getElementById("letter").value.trim();
  const file = new Blob([`Résumé\n\n${resume}\n\nCover letter\n\n${letter}\n`], {type: "text/plain;charset=utf-8"});
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "extrexport-application.txt";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});
