"use strict";

const cities = ["Busan", "London", "New York", "Paris", "Seoul", "Sydney"];
const interview = [
  "Lee-kyung Kim was born in 1989.",
  "He studied at a university in Seoul.",
  "He went to France in 2006.",
  "In France, he got the idea for his own company.",
  "He didn’t want to stay in France.",
  "He worked for a fashion company in Busan.",
  "He didn’t like his job in Busan.",
  "Lee-kyung started LKK Fashions when he was only 26 years old."
];

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

for (const city of cities) {
  const label = element("label");
  const input = element("input");
  input.type = "checkbox";
  label.append(input, city);
  document.querySelector("#cities").append(label);
}

for (const [index, statement] of interview.entries()) {
  const item = element("li");
  const field = element("fieldset");
  const choices = element("div");
  choices.className = "tf";
  for (const choice of ["True", "False"]) {
    const label = element("label");
    const input = element("input");
    input.type = "radio";
    input.name = `interview-${index}`;
    input.value = choice;
    label.append(input, choice);
    choices.append(label);
  }
  field.append(element("legend", statement), choices);
  item.append(field);
  document.querySelector("#interview").append(item);
}

const companies = ["Apple", "Hyundai", "Olam", "Asian Paints"];
const companyRows = [
  ["Product", ["Electronics"], ["Automobiles", "Cars", "Vehicles", "Motor vehicles"], ["Food", "Food products", "Food ingredients"], ["Paint", "Paints", "Coatings"]],
  ["Started", ["1976 in the USA", "1976 in California", "1976 in California USA", "1976 in Los Altos", "1976 in the United States", "1976 USA"],
    ["1967 in South Korea"], ["1989 in West Africa", "1989 in Nigeria", "1989 West Africa", "1989 in Nigeria West Africa"],
    ["1942 in India", "1942 in Bombay", "1942 in Mumbai", "1942 in Bombay India", "1942 in Mumbai India", "1942 India"]],
  ["Headquarters in …", ["California, USA", "California", "Cupertino", "Cupertino California", "California United States", "Cupertino California USA"],
    ["Seoul, South Korea", "Seoul", "Seoul Korea"], ["Singapore"], ["Mumbai, India", "Mumbai", "Bombay", "Bombay India"]],
  ["Employees", ["167,000"], ["120,000"], ["40,000"], ["16,000"]],
  ["Active in …", ["85"], ["200"], ["60"], ["14"]],
  ["Revenue (US$)", ["478 billion", "478.8 billion", "479 billion", "478834000000"],
    ["131 billion", "131000000000"], ["22 billion", "22.7 billion", "23 billion", "22700000000"],
    ["4 billion", "4.03 billion", "4030000000"]]
];
const providedCells = new Set(["0-0", "1-1", "2-2", "3-3"]);
const answerKeys = new WeakMap();

function answerInput(label, answers, numeric = false) {
  const input = element("input");
  input.type = "text";
  input.autocomplete = "off";
  input.spellcheck = false;
  input.setAttribute("aria-label", label);
  input.placeholder = "Answer";
  answerKeys.set(input, { answers, numeric });
  return input;
}

const table = document.querySelector("#company-table");
const headerRow = table.createTHead().insertRow();
for (const name of ["Company", ...companies]) {
  const header = element("th", name);
  header.scope = "col";
  headerRow.append(header);
}

const companyBody = table.createTBody();
for (const [rowIndex, [label, ...answers]] of companyRows.entries()) {
  const row = companyBody.insertRow();
  const header = element("th", label);
  header.scope = "row";
  row.append(header);
  for (const [columnIndex, accepted] of answers.entries()) {
    const cell = row.insertCell();
    if (providedCells.has(`${rowIndex}-${columnIndex}`)) {
      cell.textContent = accepted[0];
      cell.className = "given";
    } else {
      cell.append(answerInput(`${companies[columnIndex]}: ${label}`, accepted, rowIndex >= 3));
    }
  }
}

const comprehension = [
  ["The Apple I was Apple’s first ___.", ["product"]],
  ["Apple’s ___ are in California.", ["headquarters"]],
  ["The Hyundai Motor Company is one of the world’s ___ automobile producers.", ["largest"]],
  ["The Hyundai Motor Company first sold cars in ___ in 1986.", ["the United States", "United States", "USA", "US", "the USA", "the US"]],
  ["Olam Group Limited has over 20,000 ___ worldwide.", ["customers"]],
  ["Today, Olam deals with more than 50 different products from many different ___.", ["countries"]],
  ["___ started the Asian Paints company.", ["Four friends", "4 friends"]],
  ["By 1967, Asian Paints was India’s ___ paint company.", ["leading"]]
];
const countries = [
  ["John lived in Korea for ten years, so he speaks perfect ___.", ["Korean"]],
  ["Lee-kyung worked in ___ for a long time, so his French is really good.", ["France"]],
  ["Cintya lived in Sweden for a few months, so she speaks a bit of ___.", ["Swedish"]],
  ["Noon went on vacation to ___ last year, but she doesn’t speak any German.", ["Germany"]],
  ["Hiroshi comes from ___, and he teaches Japanese.", ["Japan"]],
  ["Tony’s wife is from Spain, and they speak ___ together.", ["Spanish"]],
  ["Mike visited some clients in ___, but he couldn’t speak to them in Italian.", ["Italy"]],
  ["Liu worked in Britain for six months, and there she learned ___.", ["English"]]
];
const keywords = [
  ["Lee-kyung ___ fashion because he wanted to be a ___.", ["studied"], ["fashion designer"]],
  ["Lee-kyung’s fashion show was a great ___.", ["success"]],
  ["Lee-kyung got a lot of ___ when he worked for the film company.", ["experience"]],
  ["Today, Lee-kyung ___ in men’s fashion.", ["specializes", "specialises"]],
  ["Lee-kyung hopes to ___ another award.", ["win"]],
  ["Hyundai’s ___ are in Seoul.", ["headquarters"]],
  ["The company’s ___ is about US$2 billion a year.", ["revenue"]],
  ["It’s a big company and it has 5,000 ___.", ["employees"]]
];

for (const [formId, questions] of Object.entries({ comprehension, countries, keywords })) {
  const list = document.querySelector(`#${formId} ol`);
  for (const [index, [sentence, ...blanks]] of questions.entries()) {
    const item = element("li");
    for (const [partIndex, part] of sentence.split("___").entries()) {
      if (partIndex > 0) {
        const blank = blanks[partIndex - 1];
        const position = blanks.length > 1 ? `, blank ${partIndex}` : "";
        item.append(answerInput(`Question ${index + 1}${position}: ${sentence}`, blank));
      }
      item.append(part);
    }
    list.append(item);
  }
}

const nationalities = [
  "Indian — India", "German — Germany", "Austrian — Austria", "Italian — Italy",
  "Korean — South Korea", "Japanese — Japan", "British — Britain", "French — France",
  "Swedish — Sweden", "Spanish — Spain"
];
const matches = [["Honda", 5], ["L’Oréal", 7], ["Samsung", 4], ["BMW", 1], ["Ikea", 8],
  ["Zara", 9], ["Red Bull", 2], ["Ferrari", 3], ["Tesco", 6], ["The Tata Group", 0]];
for (const [index, [name, correct]] of matches.entries()) {
  const item = element("li");
  const label = element("label", name);
  if (index === 0) {
    item.append(name, element("strong", ` · ${nationalities[correct]}`));
  } else {
    const select = element("select");
    select.append(new Option("Choose a match", ""));
    nationalities.forEach((nationality) => select.append(new Option(nationality, nationality)));
    answerKeys.set(select, { answers: [nationalities[correct]] });
    label.append(select);
    item.append(label);
  }
  document.querySelector("#matching ol").append(item);
}

function normalize(value, numeric) {
  const clean = value.toLowerCase().normalize("NFKC").replace(/[,.'’]/g, "").trim().replace(/\s+/g, " ");
  if (!numeric) return clean;
  // Preserve a decimal point in revenue while accepting commas, units, and USD markers.
  return value.toLowerCase()
    .replace(/,/g, "")
    .replace(/\b(?:us dollars?|dollars?|employees?|countries|markets|about|approximately|over|more than)\b/g, "")
    .replace(/(?:us\$|usd|\$)/g, "")
    .replace(/\s+/g, "")
    .replace(/(?:billion|bn|b)$/, "b")
    .replace(/\+$/, "");
}

for (const form of document.querySelectorAll("form")) {
  const fields = [...form.querySelectorAll("input, select")];
  const check = element("button", "Check answers");
  const show = element("button", "Show answers");
  const reset = element("button", "Reset");
  const feedback = element("output");
  check.type = "submit";
  show.type = "button";
  reset.type = "reset";
  check.className = "button check";
  show.className = reset.className = "button secondary";
  feedback.className = "feedback";
  feedback.setAttribute("role", "status");
  form.querySelector(".controls").append(check, show, reset, feedback);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let score = 0;
    for (const field of fields) {
      const { answers, numeric } = answerKeys.get(field);
      const actual = normalize(field.value, numeric);
      const correct = answers.some((answer) => normalize(answer, numeric) === actual);
      score += Number(correct);
      field.dataset.state = correct ? "correct" : "review";
      field.setAttribute("aria-invalid", String(!correct));
    }
    feedback.textContent = `${score} of ${fields.length} correct.`;
  });
  if (form.id === "countries") {
    const dialog = element("dialog");
    dialog.className = "card";
    dialog.style.cssText = "margin:auto;width:min(90vw,22rem);padding:1.25rem";
    dialog.innerHTML = `<form autocomplete="off">
      <label for="countries-code">Teacher code</label>
      <input id="countries-code" type="password" required autocomplete="off" autocapitalize="none"
        style="width:100%;padding:.5rem;margin:.5rem 0;border:1px solid #9caf9f;border-radius:.4rem">
      <output role="status"></output>
      <div class="controls"><button class="button check">Show answers</button>
      <button class="button secondary" type="button">Cancel</button></div></form>`;
    document.body.append(dialog);
    const input = dialog.querySelector("input");
    const status = dialog.querySelector("output");
    const submit = dialog.querySelector(".check");
    let saved;
    function hideKey() {
      if (!saved) return;
      fields.forEach((field, i) => {
        field.value = saved[i];
        field.readOnly = false;
        delete field.dataset.state;
      });
      saved = null;
      show.textContent = "Show answers";
      feedback.textContent = "";
      check.disabled = false;
    }
    show.onclick = () => {
      if (saved) return hideKey();
      input.value = status.textContent = "";
      dialog.showModal();
    };
    dialog.querySelector(".secondary").onclick = () => dialog.close();
    dialog.onclose = () => { input.value = ""; };
    dialog.querySelector("form").onsubmit = async event => {
      event.preventDefault();
      submit.disabled = true;
      const code = new TextEncoder().encode(input.value);
      input.value = "";
      try {
        await unlockTeacherKey(code);
        if (!dialog.open) return;
        dialog.close();
        saved = fields.map(field => field.value);
        fields.forEach(field => { field.readOnly = true; });
        revealAnswers();
        show.textContent = "Hide answers";
        check.disabled = true;
      } catch {
        status.textContent = "Incorrect code. Please try again.";
        input.focus();
      } finally {
        submit.disabled = false;
      }
    };
    form.addEventListener("reset", hideKey);
    window.addEventListener("pagehide", hideKey);
  } else {
    show.addEventListener("click", revealAnswers);
  }
  function revealAnswers() {
    for (const field of fields) {
      field.value = answerKeys.get(field).answers[0];
      field.dataset.state = "correct";
      field.removeAttribute("aria-invalid");
    }
    feedback.textContent = "Answer key shown.";
  }
  form.addEventListener("reset", () => {
    for (const field of fields) {
      delete field.dataset.state;
      field.removeAttribute("aria-invalid");
    }
    feedback.textContent = "";
  });
  form.addEventListener("input", ({ target }) => {
    delete target.dataset.state;
    target.removeAttribute("aria-invalid");
    feedback.textContent = "";
  });
}

const links = [...document.querySelectorAll(".outline a")];
const sections = links.map((link) => document.querySelector(link.hash));
function updateOutline() {
  const current = sections.filter((section) => section.getBoundingClientRect().top <= 75).at(-1) || sections[0];
  for (const link of links) {
    if (link.hash === `#${current.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateOutline, { passive: true });
updateOutline();

// Keep this separate from the self-grading forms above.
function addTrack37Key() {
  const card = element("div");
  card.className = "card";
  card.id = "track-37-key";
  card.innerHTML = `
    <h3>Track 37 · Answer key for A and B</h3>
    <form autocomplete="off">
      <div class="controls">
        <label for="track37-code">Teacher code</label>
        <input id="track37-code" type="password" size="10" required autocomplete="off"
          autocapitalize="none" style="padding:.55rem;border:1px solid #9caf9f;border-radius:.5rem">
        <button class="button check" type="submit">Show answers</button>
      </div>
      <output class="feedback" role="status"></output>
    </form>
    <div hidden>
      <div class="controls"><button class="button secondary" type="button">Hide answers</button></div>
      <div aria-live="polite"></div>
    </div>`;
  document.querySelector("#track-37-transcript").closest(".card").before(card);
  const form = card.querySelector("form");
  const input = form.querySelector("input");
  const status = form.querySelector("output");
  const panel = form.nextElementSibling;
  const content = panel.lastElementChild;
  const hide = panel.querySelector("button");
  function lock() {
    panel.hidden = true;
    content.replaceChildren();
    form.hidden = false;
    input.value = "";
    status.textContent = "";
  }
  hide.onclick = () => { lock(); input.focus(); };
  window.addEventListener("pagehide", lock);
  form.onsubmit = async (event) => {
    event.preventDefault();
    if (!window.crypto?.subtle) {
      status.textContent = "Open this lesson over HTTPS to use the answer key.";
      return;
    }
    const submit = form.querySelector("button");
    submit.disabled = true;
    const code = new TextEncoder().encode(input.value);
    input.value = "";
    try {
      const [citiesHeard, ...responses] = await unlockTeacherKey(code);
      const list = element("ol");
      responses.forEach(response => list.append(element("li", response)));
      content.append(element("h4", "A. Cities heard"), element("p", citiesHeard),
        element("h4", "B. True or false?"), list);
      form.hidden = true;
      panel.hidden = false;
      hide.focus();
    } catch {
      status.textContent = "Incorrect code. Please try again.";
      input.focus();
    } finally {
      submit.disabled = false;
    }
  };
}
addTrack37Key();

async function unlockTeacherKey(code) {
    const bytes = Uint8Array.from(atob("LBtQ+ScDcqS+O+LQUJy4hmRLsKKRIM/1yNfToExyoIvu3Z6Zp2iT4Bza0ar94ON8DrH7CDw6sPVRjfQaCLm5C6o5vnASHWUnQnbztl19zqG3Sx2yjUHw+gGwlkFSb9fb9j9xvbW6tMF6T5klu2WAFPQG5EKTrCeUJGDJ4gtOQltB208wf3NeiqZWwzl5uUsWfoZBYZ4gNVF/WYm1rTsv7ktOTEL1/pMDte0tSv4VYwilMSuuONU08jg2ynqvOs/7q+9uDe7P+W5k84PQHmjGRFqkGyBormad3uujL9H6eSyuYHYA/IJ7Y1Fb0X/Q/CvhlMsCeIWPAbWBUJqOyinr+Lc18T+SD2l1zemrLWuMaEc4aaxZ6ChCEff90c1dIwesEj/TeXPUfvo2eoMrrGIB8KOhxcKt2LIkYctbO3N7VgQblkgfECwNcdyNwkk5"), c => c.charCodeAt(0));
      const material = await crypto.subtle.importKey("raw", code, "PBKDF2", false, ["deriveKey"]);
      const key = await crypto.subtle.deriveKey({
        name: "PBKDF2", salt: bytes.slice(0, 16), iterations: 200000, hash: "SHA-256"
      }, material, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.slice(16, 28) }, key, bytes.slice(28));
  return JSON.parse(new TextDecoder().decode(data));
}

function enableWordBank() {
  const bank = document.querySelector(".word-bank");
  const exercise = document.querySelector("#keywords");
  let selected, drag, target;
  function select(button) {
    selected?.setAttribute("aria-pressed", "false");
    selected = button;
    selected?.setAttribute("aria-pressed", "true");
  }
  function fill(input) {
    if (!selected || !input) return;
    input.value = selected.textContent;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    select(null);
  }
  function blankAt(event) {
    return document.elementFromPoint(event.clientX, event.clientY)?.closest("#keywords input");
  }
  function cancel() {
    drag?.ghost?.remove();
    target?.classList.remove("drop-target");
    drag = target = null;
  }
  for (const item of bank.children) {
    const button = element("button", item.textContent);
    button.type = "button";
    button.setAttribute("aria-pressed", "false");
    item.replaceChildren(button);
    button.onclick = event => {
      if (!event.detail) select(selected === button ? null : button);
    };
    button.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0 || drag) return;
      button.setPointerCapture(event.pointerId);
      drag = { id:event.pointerId, x:event.clientX, y:event.clientY, repeat:selected === button };
      select(button);
    };
    button.onpointermove = event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.ghost) {
        if (Math.hypot(event.clientX-drag.x, event.clientY-drag.y) < 5) return;
        drag.ghost = element("span", button.textContent);
        drag.ghost.className = "word-ghost";
        document.body.append(drag.ghost);
      }
      Object.assign(drag.ghost.style, {left:event.clientX+"px",top:event.clientY+"px"});
      target?.classList.remove("drop-target");
      target = blankAt(event);
      target?.classList.add("drop-target");
    };
    button.onpointerup = event => {
      if (drag?.id !== event.pointerId) return;
      if (drag.ghost) fill(blankAt(event));
      else if (drag.repeat) select(null);
      cancel();
    };
    button.onlostpointercapture = button.onpointercancel = cancel;
  }
  exercise.addEventListener("click", event => {
    if (event.target.matches("input")) fill(event.target);
    else if (event.target.closest("button")) select(null);
  });
  exercise.addEventListener("keydown", event => {
    if (selected && event.key === "Enter" && event.target.matches("input")) {
      event.preventDefault();
      fill(event.target);
    }
  });
  // Reserve the bank's space so pinning it never moves the sentences.
  const slot = bank.parentElement;
  function pinBank() {
    const rect = slot.getBoundingClientRect();
    const pinned = rect.top <= 0 && exercise.getBoundingClientRect().bottom > 0;
    bank.style.width = rect.width + "px";
    bank.style.left = rect.left + "px";
    bank.classList.toggle("pinned", pinned);
    const height = bank.offsetHeight;
    slot.style.height = height + "px";
    exercise.style.setProperty("--bank-height", height + 12 + "px");
  }
  const observer = new ResizeObserver(pinBank);
  observer.observe(slot);
  observer.observe(bank);
  window.addEventListener("scroll", pinBank, { passive: true });
  window.addEventListener("resize", pinBank);
  window.addEventListener("pageshow", pinBank);
  pinBank();
}
enableWordBank();
