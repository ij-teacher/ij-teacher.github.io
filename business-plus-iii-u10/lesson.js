"use strict";

const traits = [
  ["Ambitious", "S", "Sumalee says she is ambitious."],
  ["Hardworking", "N", "The fitness center wants a hardworking applicant. Neither speaker is described as hardworking."],
  ["Enthusiastic", "N", "Neither speaker is described as enthusiastic."],
  ["Reliable", "U", "Sumalee describes Umar as reliable."],
  ["Flexible", "U", "Sumalee describes Umar as flexible."],
  ["Speaks English and another named language", "U", "Sumalee says Umar speaks English and Malay."],
  ["Good communication skills", "S", "Sumalee says she has good communication skills."],
  ["Team player", "U", "Sumalee calls Umar a team player."],
  ["Good with people", "S", "Umar says Sumalee is good with people."]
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
  ["The company received over 100 {applications} for the job they advertised."],
  ["Is the salary fixed or is it {negotiable}?"],
  ["My last employer gave me a very good {reference}."],
  ["Isamu is {ambitious} and hopes to be CEO one day."],
  ["Lee got a {management trainer} to help him train for the interview."],
  ["I’m not sure if ambition is a(n) {strength} or a(n) {weakness}."],
  ["If a job is suitable for beginners, it is a(n) {entry-level} position."],
  ["To {shortlist} means to make a list of the most suitable {applicants}."]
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

function wordChoice(options, label, answer, explanation, fields) {
  const select = element("select");
  select.setAttribute("aria-label", label);
  for (const [value, name] of [["", "Choose…"], ...options]) {
    select.add(new Option(name, value));
  }
  const feedback = element("span", "", "field-feedback");
  feedback.id = `${fields.formId}-feedback-${fields.items.length + 1}`;
  select.setAttribute("aria-describedby", feedback.id);
  fields.items.push({
    control: select, answer, explanation, feedback,
    get value() { return select.value; },
    set value(value) { select.value = value; }
  });
  return {select, feedback};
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
  const check = element("button", "Check answers", "primary");
  const show = element("button", "Show answers", "secondary");
  const reset = element("button", "Reset", "secondary");
  const score = element("output");
  score.setAttribute("role", "status");
  check.type = "submit";
  show.type = "button";
  reset.type = "reset";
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
    const feedback = element("span", "", "field-feedback");
    const name = `${formId}-${index + 1}`;
    feedback.id = `${name}-feedback`;
    fieldset.setAttribute("aria-describedby", feedback.id);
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
    fields.items.push({
      control: fieldset, answer, explanation, feedback,
      get value() { return radios.find(radio => radio.checked)?.value || ""; },
      set value(value) { for (const radio of radios) radio.checked = radio.value === value; }
    });
    fieldset.append(legend, choices, feedback);
    item.append(fieldset);
  });
}

addListeningQuestions("qualities", traits, [
  ["S", "Sumalee"], ["U", "Umar"], ["N", "Not mentioned"]
]);
addListeningQuestions("details", listeningDetails, [
  ["T", "True"], ["F", "False"], ["N", "Not stated"]
]);

const wordOptions = wordBank.map(word => [word, word]);
document.getElementById("word-bank").append(...wordBank.map(word => element("li", word)));
exercise("keywords", vocabulary, (item, [sentence], index, fields) => {
  const line = element("div", "", "word-question");
  const feedbackItems = [];
  const parts = sentence.split(/[{}]/);
  parts.forEach((part, partIndex) => {
    if (partIndex % 2 === 0) {
      line.append(part);
      return;
    }
    const number = (partIndex + 1) / 2;
    const {select, feedback} = wordChoice(wordOptions, `Sentence ${index + 1}, blank ${number}`, part, part, fields);
    line.append(select);
    feedbackItems.push(feedback);
  });
  item.append(line, ...feedbackItems);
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
