"use strict";

const colors = [
  {label: "紅色", pinyin: "hóng sè", ink: "#ff697e"},
  {label: "藍色", pinyin: "lán sè", ink: "#83a8ff"},
  {label: "綠色", pinyin: "lǜ sè", ink: "#50da9f"},
  {label: "黃色", pinyin: "huáng sè", ink: "#ffdc62"},
  {label: "橘色", pinyin: "jú sè", ink: "#ff9c63"},
  {label: "紫色", pinyin: "zǐ sè", ink: "#cca0ff"}
];
const roundLength = 30_000;
const levels = {
  basic: {count: 4, textOnly: false},
  advanced: {count: 4, textOnly: true},
  "advanced-six": {count: 6, textOnly: true}
};
const bestKey = () => `mandarin-ink-color-best-10pt-${difficulty}`;
const get = id => document.getElementById(id);
const stage = get("stage");
const word = get("word");
const feedback = get("feedback");
const startButton = get("start");
const difficultyButtons = [...document.querySelectorAll("button[data-difficulty]")];
const choices = get("choices");
const choiceControls = colors.map((_, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice";
  button.setAttribute("aria-keyshortcuts", String(index + 1));
  const swatch = document.createElement("span");
  swatch.className = "swatch";
  swatch.setAttribute("aria-hidden", "true");
  const text = document.createElement("div");
  const name = document.createElement("strong");
  const pronunciation = document.createElement("small");
  pronunciation.lang = "zh-Latn";
  text.append(name, pronunciation);
  const shortcut = document.createElement("kbd");
  shortcut.textContent = index + 1;
  shortcut.setAttribute("aria-hidden", "true");
  button.append(swatch, text, shortcut);
  button.addEventListener("click", () => answer(index));
  choices.append(button);
  return {button, name, pronunciation};
});

let difficulty = "basic";
let phase = "ready";
let score = 0;
let correctCount = 0;
let attempts = 0;
let streak = 0;
let best = 0;
let deadline = 0;
let shownAt = 0;
let ticker;
let nextTimer;
let deck = [];
let prompt = null;
let offeredColors = [];
function loadBest() {
  try {
    const saved = Number(localStorage.getItem(bestKey()));
    return Number.isSafeInteger(saved) && saved >= 0 ? saved : 0;
  } catch {
    return 0;
  }
}
best = loadBest();


function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

function makeDeck() {
  return shuffle(colors.flatMap((_, text) =>
    colors.flatMap((_, ink) => text === ink ? [] : [{text, ink}])
  ));
}

function optionsFor({text, ink}) {
  const remaining = colors.map((_, index) => index).filter(index => index !== text && index !== ink);
  return shuffle([text, ink, ...shuffle(remaining).slice(0, levels[difficulty].count - 2)]);
}

function showChoices(options) {
  offeredColors = options;
  choices.dataset.count = options.length;
  get("last-shortcut").textContent = options.length;
  choiceControls.forEach(({button, name, pronunciation}, index) => {
    button.hidden = index >= options.length;
    if (button.hidden) return;
    const {label, pinyin, ink} = colors[options[index]];
    name.textContent = label;
    pronunciation.textContent = pinyin;
    button.setAttribute("aria-label", label);
    button.style.setProperty("--swatch", ink);
  });
}

function showPrompt({text, ink}) {
  word.textContent = colors[text].label;
  word.style.color = colors[ink].ink;
  word.setAttribute("aria-label", `文字：${colors[text].label}。字體顏色：${colors[ink].label}。`);
}

function updateStats() {
  get("score").textContent = score;
  get("streak").textContent = streak;
  get("record").textContent = best;
}

function updateTime(ms) {
  const seconds = String(Math.ceil(ms / 1000));
  if (get("seconds").textContent !== seconds) get("seconds").textContent = seconds;
  get("meter").style.transform = `scaleX(${ms / roundLength})`;
}

function setChoices(enabled) {
  for (const {button} of choiceControls) {
    button.disabled = !enabled;
    delete button.dataset.feedback;
  }
}

function ready() {
  phase = "ready";
  score = correctCount = attempts = streak = 0;
  stage.dataset.state = "ready";
  get("stage-label").textContent = "範例";
  get("round-label").textContent = "";
  feedback.textContent = "「紅色」是用藍色顯示的，所以選藍色。";
  get("result").hidden = true;
  word.hidden = false;
  showPrompt({text: 0, ink: 1});
  showChoices(colors.slice(0, levels[difficulty].count).map((_, index) => index));
  setChoices(false);
  startButton.disabled = false;
  startButton.textContent = "30秒挑戰";
  updateTime(roundLength);
  updateStats();
}

function nextQuestion() {
  if (performance.now() >= deadline) {
    finish();
    return;
  }
  if (!deck.length) {
    deck = makeDeck();
    const next = deck.at(-1);
    if (next.text === prompt?.text && next.ink === prompt?.ink) {
      [deck[0], deck[deck.length - 1]] = [next, deck[0]];
    }
  }
  prompt = deck.pop();
  showPrompt(prompt);
  showChoices(optionsFor(prompt));
  stage.dataset.state = "playing";
  get("round-label").textContent = `第 ${attempts + 1} 題`;
  feedback.textContent = levels[difficulty].textOnly ? "選出字體顏色的名稱。" : "選出這個字顯示的顏色。";
  setChoices(true);
  shownAt = performance.now();
  phase = "question";
}

function start() {
  score = correctCount = attempts = streak = 0;
  deck = [];
  prompt = null;
  get("result").hidden = true;
  word.hidden = false;
  get("stage-label").textContent = "挑戰中";
  startButton.textContent = "挑戰進行中";
  startButton.disabled = true;
  difficultyButtons.forEach(button => { button.disabled = true; });
  updateStats();
  updateTime(roundLength);
  deadline = performance.now() + roundLength;
  ticker = setInterval(tick, 100);
  nextQuestion();
}

function tick() {
  const left = Math.max(0, deadline - performance.now());
  updateTime(left);
  if (!left) finish();
}

function pointsFor(ms) {
  return 10 + Math.max(0, Math.round(10 * (1 - ms / 2500)));
}

function answer(index) {
  if (phase !== "question") return;
  const now = performance.now();
  if (now >= deadline) {
    finish();
    return;
  }

  phase = "feedback";
  attempts++;
  const correctIndex = offeredColors.indexOf(prompt.ink);
  if (index === correctIndex) {
    const points = pointsFor(now - shownAt);
    score += points;
    correctCount++;
    streak++;
    stage.dataset.state = "correct";
    choiceControls[index].button.dataset.feedback = "correct";
    feedback.textContent = `答對了！＋${points} 分`;
    nextTimer = setTimeout(nextQuestion, 350);
  } else {
    streak = 0;
    stage.dataset.state = "wrong";
    choiceControls[index].button.dataset.feedback = "wrong";
    choiceControls[correctIndex].button.dataset.feedback = "correct";
    feedback.textContent = `字體顏色是${colors[prompt.ink].label}。`;
    nextTimer = setTimeout(nextQuestion, 700);
  }
  updateStats();
}

function finish() {
  clearInterval(ticker);
  clearTimeout(nextTimer);
  phase = "done";
  updateTime(0);
  if (score > best) {
    best = score;
    try { localStorage.setItem(bestKey(), String(best)); } catch {}
  }
  updateStats();
  stage.dataset.state = "done";
  get("stage-label").textContent = "成績";
  get("round-label").textContent = "";
  word.hidden = true;
  get("result").hidden = false;
  get("result-title").textContent = "挑戰結束";
  get("result-score").textContent = `${score} 分`;
  feedback.textContent = `答對 ${correctCount} 題，共作答 ${attempts} 題。`;
  setChoices(false);
  difficultyButtons.forEach(button => { button.disabled = false; });
  startButton.disabled = false;
  startButton.textContent = "30秒挑戰";
}

for (const button of difficultyButtons) {
  button.addEventListener("click", () => {
    if (difficulty === button.dataset.difficulty) return;
    difficulty = button.dataset.difficulty;
    choices.dataset.difficulty = levels[difficulty].textOnly ? "advanced" : "basic";
    difficultyButtons.forEach(choice => choice.setAttribute("aria-pressed", String(choice === button)));
    best = loadBest();
    ready();
  });
}
startButton.addEventListener("click", start);
document.addEventListener("keydown", event => {
  if (phase !== "question" || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
  const index = Number(event.key) - 1;
  if (/^[1-9]$/.test(event.key) && index < offeredColors.length) {
    event.preventDefault();
    answer(index);
  }
});
ready();
