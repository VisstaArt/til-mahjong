// Тил Маджонг — прототип

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

// Эмодзи-иконки плиток каталога — порядок вывода плиток соответствует порядку
// CATEGORIES (см. wordbank.js, грузится раньше этого файла).
const CATEGORY_EMOJI = {
  "Фрукты": "🍎",
  "Овощи": "🥕",
  "Животные": "🐾",
  "Цвета": "🎨",
  "Числительные": "🔢",
  "Одежда и аксессуары": "👕",
  "Глаголы — действия": "🏃",
  "Направления и предлоги": "🧭",
  "Природа и погода": "🌦️",
  "Дом и мебель": "🛋️",
  "Кухня и посуда": "🍽️",
  "Ванная и гигиена": "🛁",
  "Профессии": "👷",
  "Транспорт и вождение": "🚗",
  "Спорт и игры": "⚽",
  "Эмоции и чувства": "😊",
  "Покупки и магазины": "🛍️",
  "Город и места": "🏙️",
  "Еда и напитки": "🍲",
  "Страны и национальности": "🌍",
  "Прилагательные и сравнения": "📏",
  "Части тела": "🖐️",
  "Школа и канцтовары": "✏️",
  "Календарь и время": "📅",
  "Семья и отношения": "👨‍👩‍👧",
  "Предметы и вещи": "📦",
  "Служебные слова": "🔤",
  "Птицы": "🐦",
  "Насекомые": "🐛",
  "Цветы и растения": "🌸",
  "Геометрические фигуры": "🔷",
  "Водитель": "🚦",
  "Косметика": "💄",
  "Офис": "🗂️",
  "Здоровье": "❤️‍🩹",
  "Бизнес": "💼",
};


const boardEl = document.getElementById("board");
const boardFrameEl = document.getElementById("board-frame");
const pairsLeftEl = document.getElementById("pairs-left");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const muteBtn = document.getElementById("mute-btn");
const restartBtn = document.getElementById("restart-btn");
const popupEl = document.getElementById("match-popup");
const winScreenEl = document.getElementById("win-screen");
const winStatsEl = document.getElementById("win-stats");
const playAgainBtn = document.getElementById("play-again-btn");
const voiceSelect = document.getElementById("voice-select");
const testVoiceBtn = document.getElementById("test-voice-btn");
const replayBtn = document.getElementById("replay-btn");
const layoutBackBtn = document.getElementById("layout-back-btn");
const layoutPlayBtn = document.getElementById("layout-play-btn");
const backToSetupBtn = document.getElementById("back-to-setup-btn");
const apiKeyInput = document.getElementById("api-key-input");
const wordInput = document.getElementById("word-input");
const generateWordsBtn = document.getElementById("generate-words-btn");
const generateProgressEl = document.getElementById("generate-progress");
const tileCountSlider = document.getElementById("tile-count-slider");
const tileCountLabel = document.getElementById("tile-count-label");
const deckSummaryEl = document.getElementById("deck-summary");
const shapeButtons = document.querySelectorAll(".shape-btn");
const catalogGridEl = document.getElementById("catalog-grid");
const catalogSelectedCountEl = document.getElementById("catalog-selected-count");
const catalogTotalCountEl = document.getElementById("catalog-total-count");
const catalogAvailableCountEl = document.getElementById("catalog-available-count");
const catalogMasteredCountEl = document.getElementById("catalog-mastered-count");
const openAddWordsBtn = document.getElementById("open-add-words-btn");
const catalogNextBtn = document.getElementById("catalog-next-btn");
const categoryBackBtn = document.getElementById("category-back-btn");
const categoryDoneBtn = document.getElementById("category-done-btn");
const categoryNextBtn = document.getElementById("category-next-btn");
const categoryTitleEl = document.getElementById("category-title");
const categoryWordListEl = document.getElementById("category-word-list");
const categorySelectAllBtn = document.getElementById("category-select-all-btn");
const categorySelectNoneBtn = document.getElementById("category-select-none-btn");
const addWordsBackBtn = document.getElementById("add-words-back-btn");
const selectAllBtn = document.getElementById("select-all-btn");
const selectNoneBtn = document.getElementById("select-none-btn");
const reclassifyBtn = document.getElementById("reclassify-btn");
const compressIconsBtn = document.getElementById("compress-icons-btn");
const topicInput = document.getElementById("topic-input");
const topicCountInput = document.getElementById("topic-count-input");
const suggestTopicBtn = document.getElementById("suggest-topic-btn");
const topicSuggestionsEl = document.getElementById("topic-suggestions");
const topicSuggestionsListEl = document.getElementById("topic-suggestions-list");
const approveSuggestionsBtn = document.getElementById("approve-suggestions-btn");
const cancelSuggestionsBtn = document.getElementById("cancel-suggestions-btn");

let tiles = [];
let selected = null;
let pairsLeft = 0;
let moves = 0;
let seconds = 0;
let timerHandle = null;
let muted = false;
let inputLocked = false;
let allVoices = [];
let lastSpokenWord = null;
let customWords = [];
let categoryManifest = [];
let manifestByTheme = new Map();
let currentSuggestions = [];

const VOICE_STORAGE_KEY = "mahjong-tts-voice";
const EXCLUDED_STORAGE_KEY = "mahjong-excluded-words";

function getExcludedWords() {
  try {
    return new Set(JSON.parse(localStorage.getItem(EXCLUDED_STORAGE_KEY) || "[]"));
  } catch {
    return new Set();
  }
}

function saveExcludedWords(set) {
  localStorage.setItem(EXCLUDED_STORAGE_KEY, JSON.stringify([...set]));
}

let excludedWords = getExcludedWords();

// Уровни слов A1…B2 — assets/words/levels.json (собирает tools/words/build_levels.py из
// tools/words/levels.txt). «Уровень слов» в каталоге — потолок: слова выше него в игру не
// попадают, даже если отмечены галочкой, — чтобы не выбирать руками из сотен слов.
// Свои слова (добавленные через ИИ) уровня не имеют и играют всегда.
const WORD_LEVEL_ORDER = ["A1", "A2", "B1", "B2"];
const WORD_LEVEL_LABELS = { A1: "самая база", A2: "бытовое", B1: "шире повседневного", B2: "специальное" };
const WORD_LEVEL_KEY = "mahjong-word-level";
let wordLevels = {};
let wordLevelCap = localStorage.getItem(WORD_LEVEL_KEY) || "B2";

function wordLevel(w) {
  return wordLevels[w.original || w.tr] || null;
}
function isAboveCap(level) {
  return !!level && WORD_LEVEL_ORDER.indexOf(level) > WORD_LEVEL_ORDER.indexOf(wordLevelCap);
}
function isWithinLevel(w) {
  return !isAboveCap(wordLevel(w));
}

fetch("assets/words/levels.json")
  .then((r) => (r.ok ? r.json() : {}))
  .then((data) => {
    wordLevels = data;
    if (document.body.dataset.screen === "catalog") renderCatalog();
    if (document.body.dataset.screen === "category") renderCategoryWordList();
  })
  .catch(() => {});

// Система "выученности" слов: streak = сколько раз подряд слово было собрано в пару
// БЕЗ единой ошибки (см. onTileClick) — любая ошибка с участием этого слова сбрасывает
// streak в 0. Чем выше streak, тем реже слово попадает в новую раскладку, а после
// 10 чистых повторов оно считается выученным и из обычной ротации исключается.
const PROGRESS_STORAGE_KEY = "mahjong-word-progress";

function getWordProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveWordProgress() {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(wordProgress));
}

let wordProgress = getWordProgress();

// weight — во сколько раз чаще слово из этого "ящика" попадает в новую раскладку
// относительно других ящиков; у "выученного" вес 0 — оно перестаёт появляться.
const PROGRESS_BOXES = [
  { id: "new", max: 2, label: "новое", emoji: "🔴", weight: 3 },
  { id: "learning", max: 5, label: "учится", emoji: "🟡", weight: 2 },
  { id: "almost", max: 9, label: "почти выучено", emoji: "🟢", weight: 1 },
  { id: "mastered", max: Infinity, label: "выучено", emoji: "⭐", weight: 0 },
];

function getWordStreak(tr) {
  return (wordProgress[tr] && wordProgress[tr].streak) || 0;
}

function getWordBox(tr) {
  const streak = getWordStreak(tr);
  return PROGRESS_BOXES.find((b) => streak <= b.max);
}

function bumpWordStreak(tr, correct) {
  const streak = correct ? Math.min(getWordStreak(tr) + 1, 15) : 0;
  wordProgress[tr] = { streak };
  saveWordProgress();
}

// Ручная пометка "уже знаю это слово" — сразу переводит слово в ящик "выучено"
// (см. PROGRESS_BOXES), не дожидаясь 10 чистых повторов в игре. Найти порог "mastered"
// динамически, а не хардкодить число — чтобы не разъехалось, если пороги поменяются.
function markWordKnown(tr) {
  const masteredBox = PROGRESS_BOXES.find((b) => b.id === "mastered");
  const threshold = PROGRESS_BOXES[PROGRESS_BOXES.indexOf(masteredBox) - 1].max + 1;
  wordProgress[tr] = { streak: threshold };
  saveWordProgress();
}

// Сколько слов всего дошло до статуса "выучено" (⭐) — по всем словам, что вообще
// встречались в игре или были отмечены "✓ Знаю", не только из текущей подборки.
function getMasteredCount() {
  return Object.keys(wordProgress).filter((tr) => getWordBox(tr).id === "mastered").length;
}

// Не больше стольки совсем новых слов в одной раскладке — если открыть свежую
// категорию целиком из незнакомых слов, играть было бы невозможно тяжело.
// Остальные места в раскладке добираются повторами уже отобранных слов и/или
// словами, которые попроще (учатся/почти выучены/выучены).
const MAX_NEW_WORDS_PER_GAME = 10;

// Строит колоду ровно из pairsNeeded слов, взвешенно по тому, насколько слово ещё
// не выучено (см. PROGRESS_BOXES) — так недавно ошибочные/новые слова встречаются
// в раскладке чаще, а хорошо выученные постепенно пропадают из ротации.
function buildWeightedDeck(deck, pairsNeeded) {
  const newWords = deck.filter((w) => getWordBox(w.progressKey || w.tr).id === "new");
  const shuffledNew = [...newWords];
  for (let i = shuffledNew.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledNew[i], shuffledNew[j]] = [shuffledNew[j], shuffledNew[i]];
  }
  const allowedNew = new Set(shuffledNew.slice(0, MAX_NEW_WORDS_PER_GAME).map((w) => w.tr));
  const eligible = deck.filter((w) => getWordBox(w.progressKey || w.tr).id !== "new" || allowedNew.has(w.tr));

  const pool = [];
  eligible.forEach((w) => {
    const weight = getWordBox(w.progressKey || w.tr).weight;
    for (let i = 0; i < weight; i++) pool.push(w);
  });
  if (!pool.length) pool.push(...(eligible.length ? eligible : deck)); // всё выучено — всё равно даём поиграть

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const result = [];
  for (let i = 0; i < pairsNeeded; i++) result.push(pool[i % pool.length]);
  return result;
}

function loadVoices() {
  allVoices = speechSynthesis.getVoices();
  if (!allVoices.length) return;

  const trVoices = allVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("tr"));
  const otherVoices = allVoices.filter((v) => !trVoices.includes(v));
  const ordered = [...trVoices, ...otherVoices];

  const savedName = localStorage.getItem(VOICE_STORAGE_KEY);
  voiceSelect.innerHTML = "";
  ordered.forEach((v) => {
    const opt = document.createElement("option");
    opt.value = v.name;
    opt.textContent = `${v.name} (${v.lang})${trVoices.includes(v) ? " ★" : ""}`;
    voiceSelect.appendChild(opt);
  });

  if (savedName && ordered.some((v) => v.name === savedName)) {
    voiceSelect.value = savedName;
  } else if (trVoices.length) {
    voiceSelect.value = trVoices[0].name;
  }
}
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

function getSelectedVoice() {
  const name = voiceSelect.value;
  return allVoices.find((v) => v.name === name) || null;
}

function speak(text, card = false) {
  if(card && document.body.dataset.screen === "game"){
    replayMahjongWord(text);
    return;
  }
  lastSpokenWord = text;
  if (muted || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voice = getSelectedVoice();
  u.lang = voice ? voice.lang : "tr-TR";
  if (voice) u.voice = voice;
  u.rate = 0.85;
  u.pitch = 1;
  speechSynthesis.speak(u);
}

// iPhone даёт странице говорить только после «настоящего» нажатия (click), а в играх
// со словами слова ловятся касанием (pointerdown) — без этого озвучка молчала весь
// раунд. Беззвучная фраза в момент нажатия кнопки «Играть» снимает запрет.
let speechUnlocked = false;
function unlockSpeech() {
  if (speechUnlocked || !("speechSynthesis" in window)) return;
  speechUnlocked = true;
  const u = new SpeechSynthesisUtterance(" ");
  u.volume = 0;
  speechSynthesis.speak(u);
}

voiceSelect.addEventListener("change", () => {
  localStorage.setItem(VOICE_STORAGE_KEY, voiceSelect.value);
});

testVoiceBtn.addEventListener("click", () => speak("Merhaba, nasılsın?"));

replayBtn.addEventListener("click", () => {
  if (document.body.dataset.screen==="game" && currentMatchWord) {
    replayMahjongWord(currentMatchWord, true);
  } else if (lastSpokenWord) speak(lastSpokenWord);
});

// Все слова, загруженные в этом браузере (из открытых категорий) — единый пул,
// без каких-либо слов "по умолчанию": пока категория не открыта, её слов тут нет.
function getAllAvailableWords() {
  return customWords;
}

// Колода для игры — только отмеченные чекбоксом слова. В «Занятии дня» (today.js) —
// слова темы дня, без трогания своих галочек.
let dayDeckOverride = null;
function getActiveDeck() {
  if (dayDeckOverride && dayDeckOverride.length) return dayDeckOverride;
  return getAllAvailableWords().filter((w) => !excludedWords.has(w.tr) && isWithinLevel(w));
}

const TILE_W = 64;
const TILE_H = 84;
const UNIT_X = TILE_W / 2;
const UNIT_Y = TILE_H / 2;
const LAYER_SHIFT = 7; // px смещения на слой — создаёт эффект приподнятой стопки

// У слов без наглядного образа обе стороны пары читаются целиком.
// Правило приоритетнее старых иконок, уже сохранённых в IndexedDB.
const textClues = new Set(["kaç","tane","renk","boya","karton","kara","hayvan","hava","hayat","leş","çevre","yaşamak","gerekmek",
  "nefes","din","hindistan","ingiltere","rusya","berrak","kötü","sert","birçok","bol bol","canlı","en","farklı","ölen","beceri","metin","yakında","ilişki","başvuru","kimisi","ticari marka"]);
function isTextClue(word) {
  if (typeof Iznik!=="undefined" && Iznik.hasIllustration?.(word.tr)) return false;
  return textClues.has(word.tr) || Object.prototype.hasOwnProperty.call(DIRECTION_LETTERS,word.tr) ||
    (word.theme==="Числительные" && !Object.prototype.hasOwnProperty.call(NUMBER_VALUES,word.tr)) ||
    (word.theme==="Цвета" && !Object.prototype.hasOwnProperty.call(COLOR_WORDS,word.tr));
}

function numberClue(el, word) {
  if (!Object.prototype.hasOwnProperty.call(NUMBER_VALUES,word.tr)) return false;
  const value = NUMBER_VALUES[word.tr];
  // Узкий неразрывный пробел внутри разрядов, в том числе для bin.
  const digits = value.replace(/ /g,"");
  const label = /^\d+$/.test(digits)
    ? digits.replace(/\B(?=(\d{3})+(?!\d))/g,"\u202f") : value;
  const size = /-/.test(digits) ? "ordinal" : digits.length >= 7 ? "million" :
    digits.length >= 4 ? "thousand" : digits.length === 3 ? "hundred" :
    digits.length === 2 ? "double" : "single";
  el.classList.add("iz-numeral");
  addPart(el,"span","iz-number "+size,label);
  addPart(el,"span","iz-flourish").setAttribute("aria-hidden","true");
  return true;
}

function renderIcon(container, tile) {
  container.innerHTML = "";
  container.classList.remove("svg-icon","iz-numeral");
  container.style.background = "";
  // При отсутствии картинки сам перевод оформляется как костяшка.
  const useText=()=>{
    container.style.display="none";
    container.classList.add("iz-no-art");
  };
  container.classList.remove("iz-no-art");
  container.style.display="";
  if (isTextClue(tile)) return useText();
  if (NUMBER_VALUES[tile.tr]) {
    const miniature=addPart(container,"span","tile type-image iz-preview");
    renderClueTile(miniature,tile);
    return;
  }
  if (COLOR_WORDS[tile.tr]) {
    container.style.background = COLOR_WORDS[tile.tr];
    return;
  }
  if (typeof Iznik!=="undefined" && Iznik.art(container,tile,true,useText)) return;
  const src = tile.icon;
  if (!src) return useText();
  if (src.startsWith("data:image/svg+xml") || src.endsWith(".svg")) {
    container.classList.add("svg-icon");
  }
  const img = document.createElement("img");
  img.src = src;
  img.alt = tile.tr;
  img.onerror=()=>{if(img.parentNode===container)useText()};
  container.appendChild(img);
}

function renderTileFace(el, tile) {
  el.innerHTML = "";
  el.style.background = "";
  el.classList.remove("has-icon", "svg-icon", "iz-numeral");
  const translation = () => {
    el.classList.remove("has-icon", "svg-icon");
    el.innerHTML = "";
    if (typeof Iznik!=="undefined") Iznik.label(el,tile.ru,"ru");
    else el.textContent=tile.ru;
  };
  if (isTextClue(tile)) return translation();
  if (numberClue(el,tile)) return;
  if (COLOR_WORDS[tile.tr]) {
    el.classList.add("has-icon");
    el.style.background = COLOR_WORDS[tile.tr];
    return;
  }
  if (typeof Iznik!=="undefined" && Iznik.art(el, tile)) return;
  const src = tile.icon;
  if (!src) return translation();
  el.classList.add("has-icon");
  if (src.startsWith("data:image/svg+xml") || src.endsWith(".svg")) {
    el.classList.add("svg-icon");
  }
  const img = document.createElement("img");
  if(el.classList.contains('iz-preview'))img.loading='lazy';
  img.onerror=()=>{
    if(el.children[0]!==img)return;
    translation();
    renderCategoryBadge(el,tile);
    if (typeof Iznik!=="undefined") Iznik.fit(el);
  };
  img.src = src;
  img.alt = tile.tr;
  el.appendChild(img);
}

// В каталоге и на поле отрисовываем одну и ту же лицевую сторону кости.
function renderClueTile(el,tile) {
  renderTileFace(el,tile);
  if(!el.classList.contains("iz-numeral"))renderCategoryBadge(el,tile);
}

// Значок категории в уголке плитки — помогает увидеть, что два слова из одной
// тематической группы, даже когда сами плитки — это просто текст без картинки.
function renderCategoryBadge(el, tile) {
  const emoji = CATEGORY_EMOJI[tile.theme];
  if (!emoji) return;
  const badge = document.createElement("span");
  badge.className = "tile-badge";
  badge.textContent = emoji;
  el.appendChild(badge);
}

function refreshFreeStates() {
  tiles.forEach((t) => {
    if (t.matched) return;
    t.free = isTileFree(t, tiles);
    const el = tileEl(t.id);
    if (el) el.classList.toggle("blocked", !t.free);
  });
}

// У пирамиды и черепахи бывает отдельная группа справа. В узком окне
// ставим её ниже, сохраняя игровые x/y/z, доступность и места снятых плиток.
let boardViews = [];
let currentBoardView = null;
function boardLayouts(items) {
  const points = items.map(t => ({
    x: t.x * UNIT_X + t.z * LAYER_SHIFT, y: t.y * UNIT_Y - t.z * LAYER_SHIFT
  }));
  function bounds(group) {
    const xs = group.map(p => p.x), ys = group.map(p => p.y);
    const x = Math.min(...xs), y = Math.min(...ys);
    return { x, y, w: Math.max(...xs) - x + TILE_W, h: Math.max(...ys) - y + TILE_H };
  }
  const columns = [...new Set(points.map(p => p.x))].sort((a,b) => a-b);
  const split = columns.find((x,i) => i && x-columns[i-1] > TILE_W * 1.5);
  const first = bounds(points.filter(p => split === undefined || p.x < split));
  const second = split === undefined ? null : bounds(points.filter(p => p.x >= split));
  function arrange(vertical) {
    const gap = 14;
    const w = !second ? first.w : vertical ? Math.max(first.w,second.w) : first.w+gap+second.w;
    const h = !second ? first.h : vertical ? first.h+gap+second.h : Math.max(first.h,second.h);
    const coords = points.map(p => {
      const right = second && p.x >= split;
      const box = right ? second : first;
      const dx = vertical ? (w-box.w)/2 : right ? first.w+gap : 0;
      const dy = vertical ? (right ? first.h+gap : 0) : (h-box.h)/2;
      return [p.x-box.x+dx+2, p.y-box.y+dy];
    });
    return {w, h, coords};
  }
  return second ? [arrange(false), arrange(true)] : [arrange(false)];
}

function fitBoardToViewport() {
  if (!boardViews.length) return;
  const mainEl = boardFrameEl.parentElement;
  const mainStyle = getComputedStyle(mainEl);
  const mainRect = mainEl.getBoundingClientRect();
  const padTop = parseFloat(mainStyle.paddingTop) || 0;
  const padBottom = parseFloat(mainStyle.paddingBottom) || 0;
  const padLeft = parseFloat(mainStyle.paddingLeft) || 0;
  const padRight = parseFloat(mainStyle.paddingRight) || 0;
  const maxW = mainEl.clientWidth - padLeft - padRight;
  const maxH = Math.min(mainEl.clientHeight || Infinity, window.innerHeight - mainRect.top) - padTop - padBottom - 4;
  if (maxW <= 0 || maxH <= 0) return;
  const zoom = v => Math.min(1.9, maxW / v.w, maxH / v.h);
  const view = boardViews.reduce((best,v) => zoom(v) > zoom(best) ? v : best);
  if (currentBoardView !== view) {
    currentBoardView = view;
    boardEl.style.width = view.w + "px";
    boardEl.style.height = view.h + "px";
    view.coords.forEach(([x, y], i) => {
      const el = boardEl.children[i];
      el.style.left = x + "px";
      el.style.top = y + "px";
    });
  }
  const scale = zoom(view);
  boardEl.style.transform = `scale(${scale})`;
  boardFrameEl.style.width = `${view.w * scale}px`;
  boardFrameEl.style.height = `${view.h * scale}px`;
}

window.addEventListener("resize", fitBoardToViewport);
// На части мобильных браузеров (особенно Android Chrome) innerWidth/innerHeight
// в момент самого события поворота ещё старые, а адресная строка выезжает/уезжает
// с задержкой — поэтому пересчитываем несколько раз с разной задержкой на всякий случай.
window.addEventListener("orientationchange", () => {
  [50, 200, 500, 1000].forEach((delay) => setTimeout(fitBoardToViewport, delay));
});
// Самый надёжный способ: следить за реальным изменением размера контейнера поля,
// а не гадать по событиям — сработает независимо от их точности/задержек.
if (window.ResizeObserver) {
  new ResizeObserver(() => fitBoardToViewport()).observe(boardFrameEl.parentElement);
}

// Флоу: слова → тип расклада → игра. Только один экран виден за раз (см. body[data-screen] в style.css).
function setScreen(name) {
  document.body.dataset.screen = name;
  if (name === "game") fitBoardToViewport();
  if (name !== "layout" && name !== "game") groupRound=null;
  if (name === "layout") {
    if(typeof Iznik!=="undefined") Iznik.checkOffline();
    document.getElementById('iz-round-name').textContent=groupRound?.title||"Мои слова";
    document.getElementById('iz-round-count').textContent=wordCountText(getMahjongDeck().length);
    layoutBackBtn.textContent=groupRound?"← К словам":"← К темам";
    updateDeckSummary();
    window.scrollTo?.(0,0);
  }
  if(name==="catalog" && currentCategoryTheme){
    currentCategoryTheme=null;
    renderCatalog();
  }
  if (name!=="game" && currentMatchWord) dismissMahjongCard();
}

function render() {
  boardEl.innerHTML = "";
  boardViews = boardLayouts(tiles);
  currentBoardView = null;

  tiles.forEach((tile) => {
    const el = document.createElement("div");
    el.className = `tile type-${tile.type}`;
    el.dataset.id = tile.id;
    el.title = `${tile.tr} — ${tile.ru}`;
    el.setAttribute("aria-label", tile.type==="image"?tile.ru:tile.tr);
    el.style.zIndex = tile.z * 1000 + tile.y * 10 + tile.x + 1;
    if (tile.type === "image") {
      renderClueTile(el, tile);
    } else {
      if (typeof Iznik!=="undefined") Iznik.label(el,tile.tr,"tr");
      else el.textContent = tile.tr;
      renderCategoryBadge(el, tile);
    }
    if (tile.matched) el.classList.add("matched");
    el.addEventListener("click", () => onTileClick(tile.id));
    boardEl.appendChild(el);
  });

  if (typeof Iznik!=="undefined") Iznik.fitAll(boardEl.querySelectorAll(".tile"));
  refreshFreeStates();
  fitBoardToViewport();
}

function tileEl(id) {
  return boardEl.querySelector(`[data-id="${id}"]`);
}

let mahjongProgressKeys = new Map();
function onTileClick(id) {
  if (inputLocked) return;
  const tile = tiles.find((t) => t.id === id);
  if (!tile || tile.matched || !tile.free) return;

  if (selected === null) {
    selected = tile;
    tileEl(id).classList.add("selected");
    return;
  }

  if (selected.id === id) {
    tileEl(id).classList.remove("selected");
    selected = null;
    return;
  }

  moves++;
  movesEl.textContent = moves;

  const isMatch = selected.pairId === tile.pairId && selected.type !== tile.type;

  if (isMatch) {
    inputLocked = true;
    const a = tileEl(selected.id);
    const b = tileEl(id);
    a.classList.remove("selected");
    a.classList.add("matched");
    b.classList.add("matched");
    tile.matched = true;
    selected.matched = true;

    showMatchPopup(tile);
    speak(tile.tr, true);
    refreshFreeStates();
    // Пара, собранная по подсказке, не считается самостоятельным правильным ответом —
    // иначе слово выглядело бы "выученным", хотя игрок его на самом деле не вспомнил.
    if (!selected.hinted && !tile.hinted) bumpWordStreak(mahjongProgressKeys.get(tile.tr) || tile.tr, true);

    pairsLeft--;
    pairsLeftEl.textContent = pairsLeft;
    selected = null;

    setTimeout(() => {
      inputLocked = false;
      if (pairsLeft === 0) endGame();
    }, 900);
  } else {
    inputLocked = true;
    const a = tileEl(selected.id);
    const b = tileEl(id);
    a.classList.add("mismatch");
    b.classList.add("mismatch");
    bumpWordStreak(mahjongProgressKeys.get(selected.tr) || selected.tr, false);
    bumpWordStreak(mahjongProgressKeys.get(tile.tr) || tile.tr, false);
    selected = null;
    setTimeout(() => {
      a.classList.remove("mismatch", "selected");
      b.classList.remove("mismatch");
      inputLocked = false;
    }, 400);
  }
}

let currentMatchWord = "";
let matchSpeech = null;
function dismissMahjongCard() {
  clearTimeout(popupEl._hideTimer);
  popupEl.classList.add("hidden");
  currentMatchWord = "";
  if (matchSpeech) {
    matchSpeech = null;
    window.speechSynthesis?.cancel();
  }
  const note = document.getElementById("iz-voice-note");
  if (note) note.hidden = true;
}
function matchTimeout(ms=6000) {
  clearTimeout(popupEl._hideTimer);
  popupEl._hideTimer = setTimeout(dismissMahjongCard, ms);
}
function replayMahjongWord(text, manual=false) {
  currentMatchWord = lastSpokenWord = text;
  matchTimeout();
  const note = document.getElementById("iz-voice-note");
  if (note) note.hidden = true;
  if (muted && !manual) return;
  try {
    const synth = window.speechSynthesis;
    matchSpeech = null;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const local = synth.getVoices().find(v=>v.localService && /^tr([-_]|$)/i.test(v.lang));
    const selectedVoice = getSelectedVoice();
    const voice = navigator.onLine===false ? local : selectedVoice || local;
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "tr-TR";
    utterance.rate = .85;
    matchSpeech = utterance;
    utterance.onstart = () => { if(matchSpeech===utterance) matchTimeout(12000); };
    utterance.onend = utterance.onerror = event => {
      if (matchSpeech!==utterance) return;
      matchSpeech = null;
      if(note) note.hidden = event.type!=="error";
      matchTimeout();
    };
    synth.speak(utterance);
  } catch {
    matchSpeech = null;
    if(note) note.hidden = false;
  }
}
function showMatchPopup(tile) {
  renderIcon(popupEl.querySelector(".match-icon"), tile);
  popupEl.querySelector(".match-tr").textContent = tile.tr;
  const ru=popupEl.querySelector(".match-ru");
  ru.textContent=tile.ru;
  popupEl.classList.remove("hidden");
  if(popupEl.querySelector(".match-icon").classList.contains("iz-no-art") && typeof Iznik!=="undefined"){
    ru.textContent="";
    Iznik.label(ru,tile.ru,"ru");
    Iznik.fit(ru);
  }
  currentMatchWord = tile.tr;
  matchTimeout();
}

// Клик по свободному фону (не по самой карточке) сразу закрывает плашку —
// не нужно ждать таймера, если слово и так понятно.
popupEl.addEventListener("click", (e) => {
  if (e.target === popupEl && document.body.dataset.screen === "game") dismissMahjongCard();
});

function showHint() {
  const free = tiles.filter((t) => !t.matched && t.free);
  for (const t of free) {
    const partner = free.find(
      (p) => p.pairId === t.pairId && p.type !== t.type
    );
    if (partner) {
      [t, partner].forEach((h) => {
        h.hinted = true; // запоминаем на самой плитке — переживает подсветку и её таймаут
        const el = tileEl(h.id);
        if (el) {
          el.classList.add("hint");
          setTimeout(() => el.classList.remove("hint"), 1800);
        }
      });
      return;
    }
  }
}

// Перемешать оставшиеся (ещё не собранные) плитки — полезно, если раскладка зашла
// в тупик (среди свободных плиток нет ни одной подходящей пары для хода). Форма и
// количество плиток не меняются — просто заново раздаём слова по тем же местам
// через тот же алгоритм гарантированной решаемости, что и при старте игры.
function shuffleTiles() {
  if (inputLocked) return;
  const matchedTiles = tiles.filter((t) => t.matched);
  const remaining = tiles.filter((t) => !t.matched);
  if (remaining.length < 2) return;

  const positions = remaining.map((t) => ({ x: t.x, y: t.y, z: t.z }));
  const order = computeRemovalOrder(positions);
  const contentDeck = remaining
    .filter((t) => t.type === "image")
    .map((t) => ({ tr: t.tr, ru: t.ru, icon: t.icon, theme:t.theme, hinted:t.hinted }));
  for (let i = contentDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [contentDeck[i], contentDeck[j]] = [contentDeck[j], contentDeck[i]];
  }

  let nextId = Math.max(-1, ...tiles.map((t) => t.id)) + 1;
  const rebuilt = [];
  order.forEach(([posA, posB], i) => {
    const w = contentDeck[i % contentDeck.length];
    const isImageFirst = Math.random() < 0.5;
    const imagePos = isImageFirst ? posA : posB;
    const wordPos = isImageFirst ? posB : posA;
    rebuilt.push({
      id: nextId++,
      pairId: w.tr,
      type: "image",
      tr: w.tr,
      ru: w.ru,
      icon: w.icon,
      theme:w.theme, hinted:w.hinted,
      x: imagePos.x,
      y: imagePos.y,
      z: imagePos.z,
      matched: false,
    });
    rebuilt.push({
      id: nextId++,
      pairId: w.tr,
      type: "word",
      tr: w.tr,
      ru: w.ru,
      icon: w.icon,
      theme:w.theme, hinted:w.hinted,
      x: wordPos.x,
      y: wordPos.y,
      z: wordPos.z,
      matched: false,
    });
  });

  tiles = [...matchedTiles, ...rebuilt];
  selected = null;
  render();
}

function startTimer() {
  stopTimer();
  seconds = 0;
  timerEl.textContent = "00:00";
  timerHandle = setInterval(() => {
    seconds++;
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  if (timerHandle) clearInterval(timerHandle);
  timerHandle = null;
}

// In the cabinet the host owns rewards. Standalone word games use the same purse.
let mahjongRun;
function roundPrize(run,amount=12) {
  const purse=window.PhrasePurse;
  if(!purse||!run||window.frameElement?.hasAttribute("data-expedition"))return "";
  purse.earn(run,amount);
  const header=document.querySelector("header .purse");
  if(header)header.innerHTML="<i></i>"+purse.balance();
  return " · +"+amount+" монет · Баланс "+purse.balance();
}
function endGame() {
  stopTimer();
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  winStatsEl.textContent = `Время: ${m}:${s} · Ходы: ${moves}`+roundPrize(mahjongRun);
  winScreenEl.classList.remove("hidden");
  if (typeof dayBlockDone === "function") dayBlockDone("words");
}

let groupRound=null;
function asMahjongWords(words) {
  return typeof Iznik==="undefined" || words[0]?.original ? words : Iznik.deck(words,words);
}
function getMahjongDeck(full=false) {
  if(!full && !dayDeckOverride && groupRound)return groupRound.words;
  return asMahjongWords(getActiveDeck());
}
function returnFromRound(){
  if(groupRound && currentCategoryTheme){
    setScreen('category');
    renderCategoryWordList();
  } else {
    renderCatalog();
    setScreen('catalog');
  }
  window.scrollTo?.(0,0);
}

function newGame() {
  mahjongRun=window.PhrasePurse?.stamp();
  const deck = getMahjongDeck();
  if (!deck.length) {
    generateProgressEl.textContent = "Для маджонга нужны слова в начальной форме. Выбери ещё слова в каталоге.";
    renderCatalog();
    setScreen("catalog");
    return;
  }
  const tileCount = Number(tileCountSlider.value);
  const pairsNeeded = Math.max(1, Math.floor(tileCount / 2));
  const weightedDeck = buildWeightedDeck(deck, pairsNeeded);
  mahjongProgressKeys = new Map(weightedDeck.map(w => [w.tr, w.progressKey || w.tr]));
  tiles = buildLayeredBoard(weightedDeck, tileCount, selectedShape);
  selected = null;
  pairsLeft = tiles.length / 2;
  moves = 0;
  inputLocked = false;
  pairsLeftEl.textContent = pairsLeft;
  movesEl.textContent = moves;
  winScreenEl.classList.add("hidden");
  dismissMahjongCard();
  render();
  startTimer();
}

muteBtn.addEventListener("click", () => {
  muted = !muted;
  muteBtn.textContent = muted ? "🔇" : "🔊";
  if (muted && "speechSynthesis" in window) speechSynthesis.cancel();
});

restartBtn.addEventListener("click", newGame);
playAgainBtn.addEventListener("click", newGame);
document.getElementById("hint-btn").addEventListener("click", showHint);
document.getElementById("shuffle-btn").addEventListener("click", shuffleTiles);

// ---- Флоу: каталог/категория/добавить слова → тип расклада → игра ----

layoutBackBtn.addEventListener("click",returnFromRound);
layoutPlayBtn.addEventListener("click", () => {
  setScreen("game");
  newGame();
});
backToSetupBtn.addEventListener("click",()=>{stopTimer();returnFromRound()});
apiKeyInput.value = getApiKey();
apiKeyInput.addEventListener("change", () => setApiKey(apiKeyInput.value));

tileCountSlider.addEventListener("input", () => {
  tileCountLabel.textContent = tileCountSlider.value;
  renderShapeButtons();
  updateDeckSummary();
});

// ---- Форма расклада ----

const SHAPE_STORAGE_KEY = "mahjong-shape";
let selectedShape = localStorage.getItem(SHAPE_STORAGE_KEY) || "pyramid";

function renderShapeButtons() {
  shapeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.shape === selectedShape);
    btn.setAttribute("aria-pressed",String(btn.dataset.shape === selectedShape));
    const count = Number(tileCountSlider.value);
    const portrait = window.innerHeight > window.innerWidth;
    const key = count + "-" + portrait;
    if (btn.dataset.preview === key) return;
    btn.dataset.preview = key;
    btn.querySelector("svg")?.remove();
    const positions = generateShape(count,btn.dataset.shape).sort((a,b)=>a.z-b.z);
    const views = boardLayouts(positions);
    const {coords,w,h} = views[portrait && views.length>1 ? 1 : 0];
    const points=coords.map(([x,y],i)=>({x:x/6,y:y/6,z:positions[i].z}));
    const box=[-1,-1,w/6+2,h/6+2];
    const colors=["#70b4b0","#badfd1","#ffd48e","#fff8e4"];
    const rects=points.map(p=>`<rect x="${p.x}" y="${p.y}" width="9.6" height="13" rx="1.6" fill="${colors[Math.min(3,p.z)]}" stroke="#0c3c44" stroke-width=".8"/>`).join("");
    btn.insertAdjacentHTML("afterbegin",`<svg aria-hidden="true" viewBox="${box.join(" ")}">${rects}</svg>`);
  });
}
renderShapeButtons();
window.addEventListener("resize",renderShapeButtons);

shapeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedShape = btn.dataset.shape;
    localStorage.setItem(SHAPE_STORAGE_KEY, selectedShape);
    renderShapeButtons();
  });
});

selectAllBtn.addEventListener("click", () => {
  excludedWords = new Set();
  saveExcludedWords(excludedWords);
  renderCatalog();
});

selectNoneBtn.addEventListener("click", () => {
  excludedWords = new Set(getAllAvailableWords().map((w) => w.tr));
  saveExcludedWords(excludedWords);
  renderCatalog();
});

reclassifyBtn.addEventListener("click", async () => {
  reclassifyBtn.disabled = true;
  try {
    await reclassifyAllWords((msg) => {
      generateProgressEl.textContent = msg;
    });
    customWords = await getAllCustomWords();
    renderCatalog();
  } catch (e) {
    generateProgressEl.textContent = `Ошибка: ${e.message}`;
  } finally {
    reclassifyBtn.disabled = false;
  }
});

compressIconsBtn.addEventListener("click", async () => {
  compressIconsBtn.disabled = true;
  try {
    await compressAllStoredIcons((msg) => {
      generateProgressEl.textContent = msg;
    });
    customWords = await getAllCustomWords();
    renderCatalog();
  } catch (e) {
    generateProgressEl.textContent = `Ошибка: ${e.message}`;
  } finally {
    compressIconsBtn.disabled = false;
  }
});

// ---- Подбор слов по теме: сначала список текстом (дёшево), генерация иконок — только для одобренных ----

suggestTopicBtn.addEventListener("click", async () => {
  const topic = topicInput.value.trim();
  if (!topic) return;
  if (apiKeyInput.value.trim()) setApiKey(apiKeyInput.value);
  const apiKey = getApiKey();
  if (!apiKey) {
    alert("Сначала укажи API-ключ OpenAI");
    return;
  }
  const count = Math.min(30, Math.max(3, Number(topicCountInput.value) || 10));
  suggestTopicBtn.disabled = true;
  suggestTopicBtn.textContent = "Подбираю…";
  try {
    currentSuggestions = await suggestWordsForTopic(topic, count, apiKey);
    renderTopicSuggestions();
  } catch (e) {
    alert(`Не удалось подобрать слова: ${e.message}`);
  } finally {
    suggestTopicBtn.disabled = false;
    suggestTopicBtn.textContent = "Предложить слова";
  }
});

function renderTopicSuggestions() {
  topicSuggestionsListEl.innerHTML = "";
  if (!currentSuggestions.length) {
    topicSuggestionsEl.classList.add("hidden");
    return;
  }
  topicSuggestionsEl.classList.remove("hidden");
  currentSuggestions.forEach((w, i) => {
    const row = document.createElement("label");
    row.className = "word-select-row";
    row.title = `${w.tr} — ${w.ru}`;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = true;
    checkbox.addEventListener("change", () => {
      currentSuggestions[i]._excluded = !checkbox.checked;
    });
    row.appendChild(checkbox);
    const span = document.createElement("span");
    span.className = "row-text";
    span.textContent = `${w.tr} — ${w.ru}`;
    row.appendChild(span);
    topicSuggestionsListEl.appendChild(row);
  });
}

cancelSuggestionsBtn.addEventListener("click", () => {
  currentSuggestions = [];
  topicSuggestionsEl.classList.add("hidden");
  topicInput.value = "";
});

approveSuggestionsBtn.addEventListener("click", async () => {
  const approved = currentSuggestions.filter((w) => !w._excluded);
  if (!approved.length) return;
  approveSuggestionsBtn.disabled = true;
  generateProgressEl.textContent = "";
  try {
    await generateApprovedWords(approved, (msg) => {
      generateProgressEl.textContent += msg + "\n";
      generateProgressEl.scrollTop = generateProgressEl.scrollHeight;
    });
    customWords = await getAllCustomWords();
    renderCatalog();
    currentSuggestions = [];
    topicSuggestionsEl.classList.add("hidden");
    topicInput.value = "";
    generateProgressEl.textContent += "Готово! Можно нажать «Новая игра».";
  } catch (e) {
    generateProgressEl.textContent += `Ошибка: ${e.message}`;
  } finally {
    approveSuggestionsBtn.disabled = false;
  }
});

function updateDeckSummary() {
  const deck = getMahjongDeck();
  if (!deck.length) {
    deckSummaryEl.textContent = "Слова не выбраны — игра не сформируется.";
    return;
  }
  const masteredCount = deck.filter((w) => getWordBox(w.progressKey || w.tr).id === "mastered").length;
  const pairs=Number(tileCountSlider.value)/2;
  let summary=nounCount(pairs,"пара","пары","пар")+" · "+wordCountText(deck.length)+" в подборке";
  if(masteredCount)summary+=" · выучено "+masteredCount;
  summary+=". До 10 новых слов в одной партии. Слова могут повторяться.";
  deckSummaryEl.textContent = summary;
}

function buildWordRow(w,onChange){
  const key=w.original||w.tr;
  const row=document.createElement('div');
  row.className='word-select-row';
  const choice=addPart(row,'label','iz-choice');
  const checkbox=addPart(choice,'input','');
  checkbox.type='checkbox';
  checkbox.checked=!excludedWords.has(key);
  checkbox.addEventListener('change',()=>{
    if(checkbox.checked)excludedWords.delete(key);else excludedWords.add(key);
    saveExcludedWords(excludedWords);
    onChange();
  });
  const thumb=addPart(choice,'span','tile type-image iz-preview');
  thumb.setAttribute("aria-hidden","true");
  checkbox.setAttribute("aria-label",w.tr+" — "+w.ru);
  const showIcon=()=>{
    renderClueTile(thumb,w);
    if(thumb.isConnected && typeof Iznik!=="undefined") Iznik.fit(thumb);
  };
  showIcon();
  const text=addPart(choice,'span','row-text');
  addPart(text,'b','',w.tr).lang="tr";
  addPart(text,'small','',w.ru);
  const say=addPart(row,'button','iz-say','♪');
  say.title='Послушать '+w.tr;
  say.setAttribute('aria-label',say.title);
  say.addEventListener("click",()=>speak(w.tr));
  const box=getWordBox(key);
  const badge=addPart(row,'button','iz-stage '+box.id,box.id==='mastered'?'★':'Знаю');
  badge.title=box.label+" · "+getWordStreak(key)+" подряд без ошибок";
  badge.disabled=box.id==="mastered";
  badge.addEventListener('click',()=>{
    markWordKnown(key);
    badge.textContent='★';badge.title='Выучено';badge.disabled=true;badge.classList.add('mastered');
    onChange();
  });
  if(!w.linked && customWords.some(c=>c.tr===key)){
    const menu=addPart(row,'details','iz-edit');
    const more=addPart(menu,'summary','','•••');
    more.setAttribute('aria-label','Действия со словом '+w.tr);
    const actions=addPart(menu,'div','');
    const redo=addPart(actions,'button','','Перерисовать');
    redo.hidden=isTextClue(w)||!!NUMBER_VALUES[w.tr]||!!COLOR_WORDS[w.tr];
    redo.addEventListener('click',async()=>{
      redo.disabled=true;
      try{
        const original=customWords.find(c=>c.tr===key);
        original.icon=await regenerateWordIcon(key,original.ru,original.visual,original.pos,original.theme);
        w.icon=original.icon;
        Iznik.preferCustom(w.tr);
        showIcon();
      }catch(e){alert(e.message)}finally{menu.open=false;redo.disabled=false}
    });
    const remove=addPart(actions,'button','','Удалить');
    remove.addEventListener('click',async()=>{
      if(!confirm('Удалить «'+w.tr+'» из словаря на устройстве?'))return;
      await deleteCustomWord(key);
      customWords=customWords.filter(c=>c.tr!==key);
      excludedWords.delete(key);
      saveExcludedWords(excludedWords);
      renderCategoryWordList();
    });
  }
  return row;
}

// Каталог: плитки по фиксированным категориям (см. CATEGORIES в wordbank.js) —
// открываешь плитку и внутри видишь список слов этой категории, как раздел
// в интернет-магазине. Пустые категории (нет ни одного слова) не показываются.
let currentCategoryTheme = null;

function wordsByCategory() {
  const words = getAllAvailableWords();
  const byTheme = new Map();
  words.forEach((w) => {
    const theme = normalizeCategory(w.theme);
    if (!byTheme.has(theme)) byTheme.set(theme, []);
    byTheme.get(theme).push(w);
  });
  return byTheme;
}

const topicQuery = document.getElementById("topic-search");
const wordQuery = document.getElementById("word-search");
const groupGrid = document.getElementById("subgroups");
const capPicker = document.getElementById("iz-cap");
const selectedGroups = new Set();
let visibleTopicWords = [];
let categoryPending = false;
let catalogScroll = 0;
const hasTopics = typeof MahjongTopics !== "undefined";
const searchKey = s => hasTopics ? MahjongTopics.searchable(s) : s.toLowerCase();
const themeLabel = theme => theme === "Глаголы — действия" ? "Глаголы" : theme;
function nounCount(n,one,few,many) {
  const form=n%100>=11 && n%100<=14 ? many : n%10===1 ? one : [2,3,4].includes(n%10) ? few : many;
  return n+" "+form;
}
const wordCountText = n => nounCount(n,"слово","слова","слов");
function topicPicture(el, theme) {
  const i = CATEGORIES.indexOf(theme);
  // Отдельные границы ячеек сохраняют белые поля вокруг рисунков.
  const col=i%6, row=Math.floor(i/6);
  const xCuts=([3,4].includes(row)?[0,224,411,624,819,1047,1254]:[0,209,420,627,837,1044,1254]);
  const yCuts=[0,217,433,639,843,1052,1254];
  const w=xCuts[col+1]-xCuts[col], h=yCuts[row+1]-yCuts[row];
  el.style.backgroundSize=125400/w+"% "+125400/h+"%";
  el.style.backgroundPosition=100*xCuts[col]/(1254-w)+"% "+100*yCuts[row]/(1254-h)+"%";
  el.setAttribute("aria-hidden","true");
}
function addPart(el, tag, cls, value) {
  const child = document.createElement(tag);
  child.className=cls;
  if(value!==undefined)child.textContent=value;
  el.appendChild(child);
  return child;
}
function topicWords(local, sections, names) {
  const pool=sections.length ? MahjongTopics.combine(sections,names) : local;
  return asMahjongWords(pool).map(w=>({...w,original:w.progressKey||w.tr}));
}
function topicEnabled(w) {
  return isWithinLevel(w) && !excludedWords.has(w.original || w.tr);
}
const defaultTopicSizes = new Map();
function defaultTopicSize(slug, fallback) {
  if(!hasTopics || !MahjongTopics.keys)return fallback;
  if(!defaultTopicSizes.has(slug)){
    const index=MahjongTopics.keys(slug).map(tr=>({tr,ru:""}));
    defaultTopicSizes.set(slug, index.length ? asMahjongWords(index).length : fallback);
  }
  return defaultTopicSizes.get(slug);
}
function renderCatalog() {
  if(!loadingAllCategories) document.getElementById("catalog-loading").classList.add("hidden");
  const words = getAllAvailableWords();
  renderWordLevelPicker();
  const selected=getMahjongDeck(true).length;
  catalogSelectedCountEl.textContent = selected;
  catalogNextBtn.textContent=selected?"К раскладу →":"Выбрать тему ↓";
  catalogTotalCountEl.textContent = words.length;
  catalogAvailableCountEl.textContent = categoryManifest.reduce((s,m)=>s+m.count,0);
  catalogMasteredCountEl.textContent = getMasteredCount();
  const byTheme=wordsByCategory(), query=searchKey(topicQuery.value||"");
  const exact=new Map(words.map(w=>[w.tr,w]));
  catalogGridEl.innerHTML="";
  let groupCount=0, themeCount=0;
  CATEGORIES.forEach(theme=>{
    const count=manifestByTheme.get(theme)?.count||0;
    const local=byTheme.get(theme)||[];
    if(!count&&!local.length)return;
    const slug=CATEGORY_SLUG[theme];
    const sections=hasTopics && local.length ? MahjongTopics.resolve(slug,local,exact) : [];
    const groups=sections.length ? sections.map(g=>g.title) : hasTopics ? MahjongTopics.titles(slug) : [];
    const hits=groups.filter(t=>searchKey(t).includes(query));
    const full=!query||searchKey(theme).includes(query);
    if(!full&&!hits.length)return;
    groupCount+=full?groups.length:hits.length;
    themeCount++;
    const pool=topicWords(local,sections,new Set(full?[]:hits));
    const size=local.length ? pool.length : defaultTopicSize(slug,count);
    const card=addPart(catalogGridEl,"button","catalog-tile iz-theme");
    card.type="button";
    topicPicture(addPart(card,"span","topic-picture"),theme);
    addPart(card,"span","name",themeLabel(theme));
    addPart(card,"span","count",full ? wordCountText(size) : hits.join(" · "));
    if(full && groups.length)addPart(card,"span","topic-tally",groups.length+" подгр.");
    const n=pool.filter(topicEnabled).length;
    if(n) addPart(card,"span","topic-on","✓ "+n);
    card.addEventListener("click",()=>openCategory(theme,full?[]:hits));
  });
  document.getElementById('topic-total').textContent=nounCount(themeCount,"тема","темы","тем")+" · "+nounCount(groupCount,"подгруппа","подгруппы","подгрупп");
  if(!themeCount) addPart(catalogGridEl,"p","empty-topics","Тем не нашлось. Попробуй другое название.");
  updateDeckSummary();
}
topicQuery.addEventListener("input",renderCatalog);

async function openCategory(theme,names=[]) {
  catalogScroll=window.scrollY||0;
  currentCategoryTheme=theme;
  selectedGroups.clear();
  names.forEach(name=>selectedGroups.add(name));
  categoryTitleEl.textContent=themeLabel(theme);
  topicPicture(document.getElementById("category-portrait"),theme);
  capPicker.value=wordLevelCap;
  wordQuery.value="";
  categoryPending=true;
  visibleTopicWords=[];
  groupGrid.innerHTML="";
  categoryWordListEl.innerHTML="";
  categoryNextBtn.disabled=true;
  document.getElementById('category-size').textContent="Загружаю слова…";
  setScreen("category");
  window.scrollTo?.(0,0);
  if(!getLoadedCategories().has(theme)){
    await loadCategoryWords(theme);
    customWords=await getAllCustomWords();
  }
  if(currentCategoryTheme!==theme || document.body.dataset.screen!=="category")return;
  categoryPending=false;
  renderCategoryWordList();
}

// Сколько слов всего в словаре (во всех категориях, не только уже открытых) попадает
// под каждый потолок уровня — считаем по assets/words/levels.json, он содержит уровень
// каждого слова словаря целиком, независимо от того, какие категории уже подгружены.
function levelCumulativeCounts() {
  const perLevel = { A1: 0, A2: 0, B1: 0, B2: 0 };
  Object.values(wordLevels).forEach((lv) => {
    if (perLevel[lv] !== undefined) perLevel[lv]++;
  });
  const cumulative = {};
  let running = 0;
  WORD_LEVEL_ORDER.forEach((lv) => {
    running += perLevel[lv];
    cumulative[lv] = running;
  });
  return cumulative;
}

// Выбор уровня подгружает сразу все категории (а не только уже открытые), чтобы
// после выбора "A1" можно было сразу играть, не заходя по одной в каждую тему.
let loadingAllCategories = false;
async function ensureAllCategoriesLoaded() {
  if (loadingAllCategories) return;
  loadingAllCategories = true;
  const loadingEl = document.getElementById("catalog-loading");
  const loaded = getLoadedCategories();
  const toLoad = categoryManifest.filter((m) => !loaded.has(m.theme));
  if (toLoad.length && loadingEl) {
    loadingEl.textContent = "⏳ Загружаем весь словарь…";
    loadingEl.classList.remove("hidden");
  }
  for (const m of toLoad) {
    await loadCategoryWords(m.theme);
  }
  if (loadingEl) loadingEl.classList.add("hidden");
  customWords = await getAllCustomWords();
  loadingAllCategories = false;
}

// Переключатель «Уровень слов» в каталоге: A1 → до A2 → до B1 → все.
function renderWordLevelPicker() {
  const el = document.getElementById("word-level-buttons");
  if (!el) return;
  el.innerHTML = "";
  const counts = levelCumulativeCounts();
  WORD_LEVEL_ORDER.forEach((lv, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "level-btn" + (lv === wordLevelCap ? " active" : "");
    const label = i === 0 ? "A1" : i === WORD_LEVEL_ORDER.length - 1 ? "все" : `до ${lv}`;
    btn.innerHTML = `${label}<span class="level-btn-count">${wordCountText(counts[lv] || 0)}</span>`;
    btn.title = i === WORD_LEVEL_ORDER.length - 1 ? "Все слова словаря" : `Только слова уровней A1–${lv}`;
    btn.addEventListener("click", async () => {
      wordLevelCap = lv;
      localStorage.setItem(WORD_LEVEL_KEY, lv);
      renderCatalog();
      await ensureAllCategoriesLoaded();
      renderCatalog();
    });
    el.appendChild(btn);
  });
}

function topicSelection(){
  return visibleTopicWords.filter(topicEnabled);
}
function refreshTopicCount() {
  const count=asMahjongWords(topicSelection()).length;
  categoryNextBtn.disabled=!count;
  categoryNextBtn.textContent=count?"Играть · "+wordCountText(count):"Нет доступных слов";
  document.getElementById('category-size').textContent=wordCountText(visibleTopicWords.length)+" · в игре "+count;
}
function renderCategoryWordList() {
  if(categoryPending||!currentCategoryTheme)return;
  const local=wordsByCategory().get(currentCategoryTheme)||[];
  const sections=hasTopics?MahjongTopics.resolve(CATEGORY_SLUG[currentCategoryTheme],local,customWords):[];
  groupGrid.innerHTML="";
  const all=addPart(groupGrid,'button','iz-chip','Вся тема');
  all.setAttribute('aria-pressed',String(!selectedGroups.size));
  all.addEventListener("click",()=>{selectedGroups.clear();wordQuery.value="";renderCategoryWordList()});
  for(const {title,words} of sections) {
    const chip=addPart(groupGrid,'button','iz-chip',title+" ");
    addPart(chip,'span','iz-num',asMahjongWords(words).length);
    chip.setAttribute('aria-pressed',String(selectedGroups.has(title)));
    chip.addEventListener('click',()=>{
      if(selectedGroups.has(title))selectedGroups.delete(title);else selectedGroups.add(title);
      wordQuery.value="";
      renderCategoryWordList();
    });
  }
  const match=searchKey(wordQuery.value||"");
  // В списке и в раздаче одна и та же словарная форма. Храним исходный ключ прогресса.
  visibleTopicWords=topicWords(local,sections,selectedGroups)
    .filter(w=>!match||searchKey(w.tr+" "+w.ru).includes(match))
    .sort((a,b)=>a.tr.localeCompare(b.tr,"tr"));
  categoryWordListEl.innerHTML="";
  if(!visibleTopicWords.length) addPart(categoryWordListEl,'p','empty-topics',
    match?'Совпадений нет. Сотри запрос или выбери другую подгруппу.':'Нет слов для раздачи. Проверь подключение или выбери другую подгруппу.');
  for(const key of [...WORD_LEVEL_ORDER,"own"]){
    const subset=visibleTopicWords.filter(w=>(wordLevel(w)||"own")===key);
    if(!subset.length)continue;
    const locked=isAboveCap(key==="own"?null:key);
    const section=addPart(categoryWordListEl,'div','word-level-group'+(locked?' locked':''));
    const header=addPart(section,'div','word-level-header');
    addPart(header,'span','word-level-title',key==='own'?"Свои слова":key);
    const tally=addPart(header,'span','word-level-count');
    const update=()=>{
      const n=subset.filter(w=>!excludedWords.has(w.original)).length;
      tally.textContent=locked?"Выше уровня "+wordLevelCap:n+" из "+subset.length;
      refreshTopicCount();
    };
    const actions=addPart(header,'span','word-level-actions');
    for(const [label,enabled] of [["Все",true],["Снять",false]]){
      const btn=addPart(actions,'button','',label);
      btn.addEventListener('click',()=>toggleTopicWords(subset,enabled));
    }
    const list=addPart(section,'div','word-select-list-inner');
    subset.forEach(w=>list.appendChild(buildWordRow(w,update)));
    update();
  }
  if(typeof Iznik!=="undefined") Iznik.fitAll(categoryWordListEl.querySelectorAll(".iz-preview"));
  refreshTopicCount();
}
function toggleTopicWords(words,enabled){
  for(const w of words) {
    if(enabled)excludedWords.delete(w.original);else excludedWords.add(w.original);
  }
  saveExcludedWords(excludedWords);
  renderCategoryWordList();
}
wordQuery.addEventListener("input",renderCategoryWordList);
capPicker.addEventListener("change",()=>{
  wordLevelCap=capPicker.value;
  localStorage.setItem(WORD_LEVEL_KEY,wordLevelCap);
  renderCategoryWordList();
});
categorySelectAllBtn.addEventListener("click",()=>toggleTopicWords(visibleTopicWords,true));
categorySelectNoneBtn.addEventListener("click",()=>toggleTopicWords(visibleTopicWords,false));
function leaveTopic(){
  currentCategoryTheme=null;
  categoryPending=false;
  groupRound=null;
  renderCatalog();
  setScreen("catalog");
  window.scrollTo?.(0,catalogScroll);
}
categoryBackBtn.addEventListener("click",leaveTopic);
categoryDoneBtn.addEventListener("click",leaveTopic);
categoryNextBtn.addEventListener("click",()=>{
  const words=topicSelection();
  if(!words.length)return;
  groupRound={words,title:selectedGroups.size?[...selectedGroups].join(' · '):themeLabel(currentCategoryTheme)};
  setScreen("layout");
});
catalogNextBtn.addEventListener("click",()=>{
  groupRound=null;
  if(!getMahjongDeck().length){
    catalogGridEl.scrollIntoView?.({block:"start"});
    topicQuery.placeholder="Выбери тему для игры";
    return;
  }
  setScreen("layout");
});

openAddWordsBtn.addEventListener("click", () => setScreen("add-words"));
addWordsBackBtn.addEventListener("click", () => {
  renderCatalog();
  setScreen("catalog");
});

document.getElementById("export-words-btn").addEventListener("click", async () => {
  const n = await exportWordBank();
  if (!n) alert("Пока нечего экспортировать — сначала добавь свои слова.");
});

const importInput = document.getElementById("import-words-input");
document.getElementById("import-words-btn").addEventListener("click", () => importInput.click());
importInput.addEventListener("change", async () => {
  const file = importInput.files[0];
  if (!file) return;
  try {
    const n = await importWordBankFile(file);
    customWords = await getAllCustomWords();
    renderCatalog();
    generateProgressEl.textContent = `Импортировано слов: ${n}`;
  } catch (e) {
    alert(`Ошибка импорта: ${e.message}`);
  }
  importInput.value = "";
});

generateWordsBtn.addEventListener("click", async () => {
  const raw = wordInput.value
    .split("\n")
    .map((w) => w.trim())
    .filter(Boolean);
  if (!raw.length) return;
  if (apiKeyInput.value.trim()) setApiKey(apiKeyInput.value);
  generateWordsBtn.disabled = true;
  generateProgressEl.textContent = "";
  try {
    await addCustomWords(raw, (msg) => {
      generateProgressEl.textContent += msg + "\n";
      generateProgressEl.scrollTop = generateProgressEl.scrollHeight;
    });
    customWords = await getAllCustomWords();
    renderCatalog();
    wordInput.value = "";
    generateProgressEl.textContent += "Готово! Можно нажать «Новая игра».";
  } catch (e) {
    generateProgressEl.textContent += `Ошибка: ${e.message}`;
  } finally {
    generateWordsBtn.disabled = false;
  }
});

(async function init() {
  // Ждём подтверждения входа (см. supabase-sync.js) — иначе каталог мелькнул бы на
  // экране раньше, чем решится, показывать логин или уже настоящий прогресс пользователя.
  if (window.authReady) await window.authReady;
  await unstickHardcodedWordsIfNeeded();
  categoryManifest = await fetchCategoryManifest();
  manifestByTheme = new Map(categoryManifest.map((m) => [m.theme, m]));
  customWords = await getAllCustomWords();
  renderCatalog();
  setScreen("catalog");
  // Проверка правок в уже открытых категориях — не блокирует показ каталога.
  syncLoadedCategories().then(async (n) => {
    if (n > 0) {
      customWords = await getAllCustomWords();
      if(document.body.dataset.screen==="category") renderCategoryWordList();
      else if(document.body.dataset.screen==="catalog") renderCatalog();
    }
  });
})();
