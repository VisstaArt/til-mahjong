// Игры со словами, кроме маджонга: «Слова падают», «Найди слова» (сетка букв),
// «Кроссворд» и «Слушай и найди». Слова — те же, что выбраны для маджонга
// (getActiveDeck: галочки + «Уровень слов»), невыученные попадаются чаще. Каждый ответ
// идёт в общий прогресс слов (bumpWordStreak) — как пара, собранная в маджонге.
// Подсказка к слову — картинка, если она есть, цвет, цифра или русский перевод
// (как лицевая сторона плитки маджонга). Классический <script> после script.js.

const WG_BEST_KEY = activeCourse.key("mahjong-wordgames-best");
let wg = null; // текущая игра: {id, token, score, ...}
let wgToken = 0;
let wgRaf = 0;

const WORD_GAMES = [
  { id: "rain", emoji: "🌧", title: "Слова падают", hint: "Поймай нужное слово", min: 6 },
  { id: "search", emoji: "🔎", title: "Найди слова", hint: "Соедини буквы", min: 6 },
  { id: "cross", emoji: "✏️", title: "Кроссворд", hint: "Впиши ответы", min: 6 },
  { id: "listen", emoji: "👂", title: "Слушай и найди", hint: "Выбери перевод", min: 6 },
];

// --- общее ---
function wgUpper(s) {
  return activeCourse.upper(s);
}
// Одно слово из букв текущего курса — для сетки и кроссворда.
function wgLetters(w, min, max) {
  const s = wgUpper(w.tr);
  return activeCourse.alphabet.test(s) && s.length >= min && s.length <= max ? s : null;
}
// n разных слов: чем хуже выучено, тем вероятнее (взвешенная случайная выборка).
function wgPick(n, filter = () => true) {
  const seen = new Set();
  const deck = getMahjongDeck().filter((w) => filter(w) && !seen.has(w.tr) && seen.add(w.tr));
  return deck
    .map((w) => ({ w, k: Math.random() ** (1 / Math.max(0.4, getWordBox(w.progressKey || w.tr).weight)) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, n)
    .map((x) => x.w);
}
// Подсказка к слову: картинка / цвет / цифра + русский перевод.
function wgClue(w, cls = "") {
  const el = document.createElement("div");
  el.className = `wg-clue ${cls}`;
  if (COLOR_WORDS[w.tr]) {
    el.innerHTML = `<span class="wg-swatch" style="background:${COLOR_WORDS[w.tr]}"></span>`;
  } else if (NUMBER_VALUES[w.tr]) {
    el.innerHTML = `<span class="wg-num">${NUMBER_VALUES[w.tr]}</span>`;
  } else if (typeof Iznik !== "undefined" && Iznik.art(el, w, true, () => {})) {
    el.classList.add("illustrated");
  } else if (w.icon && (typeof textClues === "undefined" || !textClues.has(w.tr))) {
    const img = document.createElement("img");
    img.src = w.icon;
    img.alt = "";
    el.appendChild(img);
  }
  const ru = document.createElement("span");
  ru.className = "wg-ru";
  ru.textContent = w.ru;
  el.appendChild(ru);
  return el;
}
function wgCanSpeak() {
  return "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}
let wgVoiceId = 0;
function wgSay(text, rate = 0.85, unavailable = () => {}) {
  if (muted || !wgCanSpeak()) return unavailable();
  const id = ++wgVoiceId;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const voice = getSelectedVoice();
    u.lang = voice?.lang || activeCourse.locale;
    if (voice) u.voice = voice;
    u.rate = rate;
    u.onerror = () => { if (id === wgVoiceId) unavailable(); };
    speechSynthesis.speak(u);
  } catch { unavailable(); }
}
function wgRecord(g, word, ok) {
  if (!ok) g.review.set(word.tr, word);
  bumpWordStreak(word.progressKey || word.tr, ok);
}
function wgReview(g) {
  if (!g.review.size) return;
  const extra = document.getElementById("wg-card-extra");
  const label = document.createElement("strong");
  label.textContent = "Повторить после игры";
  extra.appendChild(label);
  for (const word of g.review.values()) {
    const item = document.createElement("button");
    item.type = "button";
    const audible = !muted && wgCanSpeak();
    item.textContent = (audible ? "▶ " : "") + word.tr + " — " + word.ru;
    item.disabled = !audible;
    item.onclick = () => wgSay(word.tr, 0.7);
    extra.appendChild(item);
  }
}
function wgAlive(token) {
  return wg && wg.token === token && document.body.dataset.screen === "word-game";
}
function wgBest(id) {
  try {
    return JSON.parse(localStorage.getItem(WG_BEST_KEY) || "{}")[id] || 0;
  } catch {
    return 0;
  }
}
function wgSaveBest(id, score) {
  let all = {};
  try {
    all = JSON.parse(localStorage.getItem(WG_BEST_KEY) || "{}");
  } catch {}
  const isBest = score > (all[id] || 0);
  if (isBest) {
    all[id] = score;
    try {
      localStorage.setItem(WG_BEST_KEY, JSON.stringify(all));
    } catch {}
  }
  return isBest;
}
function wgTime(sec) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

// Every round reuses the four paintings from the offline menu.
function wgSpark(anchor, finish = false) {
  if (!anchor?.animate || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const box = anchor.getBoundingClientRect();
  const count = finish ? 24 : 9;
  for (let i=0; i<count; i++) {
    const dot = document.createElement("i");
    dot.className = "wg-glint";
    const angle = i * 2.4, range = (finish ? 105 : 44) * (.55 + .65 * Math.random());
    const x = box.left + box.width/2, y = box.top + box.height/2;
    dot.style.left=x+"px"; dot.style.top=y+"px";
    document.getElementById("screen-word-game").append(dot);
    const fly = dot.animate([
      {opacity:0, transform:"scale(.15)"},
      {opacity:1, offset:.28},
      {opacity:0, transform:"translate("+Math.cos(angle)*range+"px,"+(Math.sin(angle)*range-18)+"px) rotate(135deg) scale(.25)"}
    ], {duration:finish?1250:680, easing:"ease-out",delay:i*10});
    fly.onfinish=fly.oncancel=()=>dot.remove();
  }
}
function wgVolume() {
  const b=document.getElementById("wg-mute-btn");
  b.setAttribute("aria-label",muted?"Включить звук":"Выключить звук");
  b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3Z" fill="currentColor"/><path d="'+(muted?"M16 9l6 6m0-6-6 6":"M16 8q4 4 0 8m3-11q7 7 0 14")+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
}
function wgOpen(id) {
  cancelAnimationFrame(wgRaf);
  clearInterval(wg && wg.timer);
  const game = WORD_GAMES.find((g) => g.id === id);
  wgToken++;
  wgVoiceId++;
  wg = { id, run:window.PhrasePurse?.stamp(), review: new Map(), token: wgToken, score: 0, combo: 0, bestCombo: 0 };
  const screen=document.getElementById("screen-word-game");
  screen.dataset.game=id;
  screen.style.setProperty("--advance","0%");
  document.getElementById("wg-title").textContent=game.title;
  screen.querySelector(".stat .label").textContent="LingQuest";
  document.getElementById("wg-lives").removeAttribute("aria-label");
  document.getElementById("wg-overlay").classList.add("hidden");
  document.getElementById("wg-main").innerHTML = "";
  document.getElementById("wg-main").className = `wg-main wg-${id}`;
  document.getElementById("wg-lives").innerHTML = "";
  document.getElementById("wg-hint-btn").classList.add("hidden");
  wgVolume();
  setScreen("word-game");
  return wg;
}
function wgStat(label, value) {
  document.getElementById("wg-score-label").textContent = label;
  document.getElementById("wg-score").textContent = value;
}
function wgProgress(label, value) {
  document.getElementById("wg-progress-label").textContent = label;
  document.getElementById("wg-progress").textContent = value;
  const [now,goal]=String(value).split("/").map(Number);
  if(goal)document.getElementById("screen-word-game").style.setProperty("--advance",(100*now/goal)+"%");
}
function wgLives(n, max) {
  const lives=document.getElementById("wg-lives");
  lives.setAttribute("aria-label","Осталось попыток "+n+" из "+max);
  lives.innerHTML=Array.from({length:max},(_,i)=>'<i class="'+(i<n?'gem':i===n?'spent':'')+'"></i>').join("");

}
function wgHintButton(count, onUse) {
  const btn = document.getElementById("wg-hint-btn");
  btn.classList.remove("hidden");
  btn.textContent = "Подсказка · "+count;
  btn.disabled = count <= 0;
  btn.onclick = onUse;
}
function wgFinish({ emoji, title, text, extra = "", counts = true }) {
  cancelAnimationFrame(wgRaf);
  clearInterval(wg && wg.timer);
  const id = wg.id;
  // Раунд сыгран — шаг «Слова темы» в «Занятии дня» готов (если игра шла оттуда).
  if (counts && typeof dayBlockDone === "function") dayBlockDone("words");
  const ov = document.getElementById("wg-overlay");
  ov.dataset.outcome=wg.lives===0?"lost":!counts?"empty":"won";
  document.getElementById("wg-card-emoji").textContent="";
  const heading=document.getElementById("wg-card-title");
  heading.textContent=title;
  if(ov.dataset.outcome==="won"){
    const tr=document.createElement("span"),ru=document.createElement("small");
    tr.lang="tr";
    tr.textContent=({search:"Harika! Tüm kelimeleri buldun!",cross:"Tebrikler! Bulmacayı çözdün!",listen:"Aferin! Turu tamamladın!",rain:"Harika! Yağmuru atlattın!"})[id]||"Tebrikler!";
    ru.textContent=title+(typeof roundPrize==="function"?roundPrize(wg.run):"");
    heading.replaceChildren(tr,ru);
  }
  document.getElementById("wg-card-text").textContent = text;
  document.getElementById("wg-card-extra").innerHTML = extra;
  wgReview(wg);
  document.getElementById("wg-again-btn").onclick = () => startWordGame(id);
  ov.classList.remove("hidden");
  wg.over = true;
  if(ov.dataset.outcome==="won")wgSpark(document.getElementById("wg-card-emoji"),true);
}
function wgNotEnough(game) {
  wgOpen(game.id);
  wgFinish({
    emoji: "🗂",
    title: "Мало слов для игры",
    text: `Нужно хотя бы ${game.min} подходящих слов. Отметь категории в каталоге слов (и проверь «Уровень слов») — игры берут те же слова, что маджонг.`,
    counts: false,
  });
  document.getElementById("wg-again-btn").onclick = wgBack;
}
function wgBack() {
  cancelAnimationFrame(wgRaf);
  clearInterval(wg && wg.timer);
  wgToken++;
  wgVoiceId++;
  wg = null;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  // Игра шла из «Занятия дня» — туда и возвращаемся (и слова темы больше не подставляем).
  if (typeof dayRun !== "undefined" && dayRun) {
    document.getElementById("today-pill").classList.add("hidden");
    openToday();
    return;
  }
  renderCatalog();
  renderWordGamesStrip();
  setScreen("catalog");
}
function wgCombo(ok) {
  if (ok) {
    wg.combo++;
    wg.bestCombo = Math.max(wg.bestCombo, wg.combo);
  } else wg.combo = 0;
}

function startWordGame(id) {
  unlockSpeech();
  ({ rain: startRain, search: startSearch, cross: startCross, listen: startListenGame })[id]();
}

// =====================================================================
// 🌧 Четыре ответа начинают путь вместе. Длительность не зависит от высоты экрана.
const RAIN_TARGETS = 20;
const RAIN_LIVES = 3;

function startRain() {
  const words = wgPick(40, w => w.ru && w.tr.length <= 24);
  if (words.length < WORD_GAMES[0].min || new Set(words.map(w => w.ru)).size < 4) return wgNotEnough(WORD_GAMES[0]);
  const g = wgOpen("rain");
  const main = document.getElementById("wg-main");
  main.innerHTML = `
    <div class="rain-tools">
      <button type="button" class="rain-mode" title="Переключить темп" aria-pressed="false">Без спешки ⇄</button>
      <button type="button" class="rain-ear" aria-pressed="false">На слух</button>
      <button type="button" class="rain-pause">Ⅱ Пауза</button>
    </div>
    <div class="rain-track"><div></div></div>
    <div class="rain-field"><div class="rain-wave"></div></div>
    <div class="rain-prompt">
      <div class="rain-status" role="status"></div>
      <div class="rain-target">
        <div class="rain-clue"></div>
        <div class="rain-actions">
          <button type="button" class="rain-listen">▶ Повторить</button>
          <button type="button" class="rain-next" hidden>Дальше →</button>
        </div>
      </div>
    </div>`;
  const part = name => main.querySelector(".rain-" + name);
  Object.assign(g, {
    words, idx: 0, caught: 0, lives: RAIN_LIVES, timed: false, ear: false,
    wave: part("wave"), clue: part("clue"), status: part("status"),
    bar: part("track").firstElementChild, pause: part("pause"), next: part("next"),
    mode: part("mode"), earBtn: part("ear"), replay: part("listen")
  });
  wgStat("Счёт", 0);
  wgProgress("Поймано", "0/" + RAIN_TARGETS);
  wgLives(g.lives, RAIN_LIVES);
  g.mode.onclick = () => {
    if (g.answered || g.over) return;
    g.timed = !g.timed;
    g.mode.textContent = g.timed ? "10 секунд ⇄" : "Без спешки ⇄";
    g.mode.setAttribute("aria-pressed", String(g.timed));
    rainReset(g);
  };
  g.pause.onclick = () => rainPause(g, !g.paused);
  g.earBtn.onclick = () => {
    if (g.answered || g.over) return;
    g.ear = !g.ear;
    rainClue(g);
    rainReset(g);
    if (g.ear) rainReplay(g);
  };
  g.replay.onclick = () => rainReplay(g);
  g.next.onclick = () => {
    if (g.answered && !g.over) rainAdvance(g);
  };
  rainRound(g);
}

function rainClue(g) {
  if (muted || !wgCanSpeak()) g.ear = false;
  g.earBtn.disabled = g.answered || muted || !wgCanSpeak();
  g.earBtn.setAttribute("aria-pressed", String(g.ear));
  g.earBtn.textContent = g.ear ? "Перевод" : "На слух";
  g.replay.textContent = g.answered || g.ear || g.played ? "▶ Повторить" : "▶ Послушать";
  g.replay.hidden = muted || !wgCanSpeak();
  if (g.ear && !g.answered) g.clue.textContent = "Какое слово звучит?";
  else g.clue.replaceChildren(wgClue(g.target, "small"));
}
function rainReplay(g) {
  if (g.over || muted) return;
  if (!g.answered) rainPause(g, true);
  else clearTimeout(g.advance);
  g.played = true;
  g.replay.textContent = "▶ Повторить";
  const round = g.idx;
  wgSay(g.target.tr, 0.7, () => {
    if (wgAlive(g.token) && g.idx === round && !g.over) {
      g.ear = false;
      rainClue(g);
      if (!g.answered) g.status.textContent = "Звук недоступен · выбери по переводу";
    }
  });
}

function rainRound(g) {
  g.target = g.words[g.idx++ % g.words.length];
  g.answered = false;
  g.next.hidden = true;
  g.mode.disabled = false;
  g.played = false;
  g.wave.replaceChildren();
  g.status.className = "rain-status";
  rainClue(g);
  const options = [g.target];
  for (const w of shuffle(g.words)) {
    if (options.every(x => x.ru !== w.ru && x.tr !== w.tr)) options.push(w);
    if (options.length === 4) break;
  }
  g.buttons = shuffle(options).map(w => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rain-drop";
    b.lang = activeCourse.id;
    b.textContent = w.tr;
    b.onclick = () => rainAnswer(g, w);
    g.wave.appendChild(b);
    return {w, b};
  });
  rainReset(g);
  if (g.ear) rainReplay(g);
}

function rainReset(g) {
  g.fraction = 0;
  rainPaint(g);
  rainPause(g, document.hidden);
}
function rainPaint(g) {
  const pct = (100 * g.fraction).toFixed(3) + "%";
  g.wave.style.top = pct;
  g.wave.style.transform = "translateY(-" + pct + ")";
  g.bar.style.transform = "scaleX(" + (1 - g.fraction) + ")";
}
function rainPause(g, paused) {
  if (g.answered || g.over || !wgAlive(g.token)) return;
  cancelAnimationFrame(wgRaf);
  g.paused = paused;
  g.wave.parentNode.classList.toggle("still", paused);
  g.pause.disabled = g.fraction >= 1;
  g.pause.textContent = g.pause.disabled ? "Жду ответ" : paused ? "▶ Пуск" : "Ⅱ Пауза";
  g.status.textContent = g.pause.disabled ? "Слова ждут тебя · выбери ответ"
    : paused ? "Пауза · можно выбрать слово"
    : g.timed ? "Успей за 10 секунд · промах стоит жизни"
    : "Поймай слово · внизу оно остановится";
  if (paused || g.pause.disabled) return;
  let last = performance.now();
  const tick = now => {
    if (!wgAlive(g.token) || g.over || g.paused || g.answered) return;
    const elapsed = Math.max(0, Math.min(now - last, 100));
    last = now;
    g.fraction = Math.min(1, g.fraction + elapsed / (g.timed ? 10000 : 16000));
    rainPaint(g);
    if (g.fraction < 1) wgRaf = requestAnimationFrame(tick);
    else if (g.timed) rainAnswer(g, null);
    else rainPause(g, true);
  };
  wgRaf = requestAnimationFrame(tick);
}
function rainAnswer(g, choice) {
  if (!wgAlive(g.token) || g.answered || g.over) return;
  cancelAnimationFrame(wgRaf);
  g.answered = true;
  g.wave.parentNode.classList.add("still");
  g.mode.disabled = g.pause.disabled = true;
  const ok = choice === g.target;
  wgCombo(ok);
  wgRecord(g, g.target, ok);
  for (const {w, b} of g.buttons) {
    b.disabled = true;
    b.classList.add(w === g.target ? "right" : w === choice ? "wrong" : "dim");
  }
  if (ok) {
    g.caught++;
    wgSpark(g.buttons.find(o=>o.w===g.target)?.b);
    const points = 10 * (1 + Math.floor(g.combo / 3));
    g.score += points;
    wgStat("Счёт", g.score);
    wgProgress("Поймано", g.caught + "/" + RAIN_TARGETS);
    g.status.textContent = "✓ " + g.target.tr + "  +" + points;
    g.status.classList.add("good");
  } else {
    wgLives(--g.lives, RAIN_LIVES);
    g.status.textContent = (choice ? choice.tr + " — " + choice.ru : "Время вышло") + " · −1 ♥";
    g.status.classList.add("miss");
  }
  rainClue(g);
  if (!ok) {
    const tr = document.createElement("strong");
    tr.textContent = "✓ " + g.target.tr;
    g.clue.prepend(tr);
  }
  g.next.hidden = false;
  g.next.textContent = !g.lives || g.caught === RAIN_TARGETS ? "Итог →" : "Дальше →";
  wgSay(g.target.tr);
  if (ok) g.advance = setTimeout(() => {
    if (wgAlive(g.token) && !g.over && !document.hidden) rainAdvance(g);
  }, 1550);
}
function rainAdvance(g) {
  clearTimeout(g.advance);
  if (g.caught === RAIN_TARGETS || g.lives <= 0) return rainEnd(g, g.lives > 0);
  rainRound(g);
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden || wg?.id !== "rain" || wg.over) return;
  clearTimeout(wg.advance);
  rainPause(wg, true);
});

function rainEnd(g, won) {
  const best = wgSaveBest("rain", g.score);
  wgFinish({
    counts: won,
    emoji: won ? "🌈" : "☔",
    title: won ? "Ливень пережит!" : "Три промаха — раунд окончен",
    text: `Поймано ${g.caught} из ${RAIN_TARGETS}. Счёт: ${g.score}${best ? " — новый рекорд" : ` (рекорд ${wgBest("rain")})`}. Лучшая серия: 🔥 ${wg.bestCombo}.`,
  });
}

// =====================================================================
// 🔎 «Найди слова»: сетка букв, в ней спрятаны слова (→, ↓, ↘, ↗). Подсказки — картинки
// и перевод, само турецкое слово надо вспомнить. Выделить — провести пальцем от
// первой буквы до последней (или тапнуть первую и последнюю).
// =====================================================================
const SEARCH_SIZE = 8;
const SEARCH_WORDS = 6;
const SEARCH_DIRS = [
  [0, 1],
  [1, 0],
  [1, 1],
  [-1, 1],
];
const GRID_LETTERS = activeCourse.grid;

function startSearch() {
  const game = WORD_GAMES[1];
  const cands = wgPick(40, (w) => wgLetters(w, 3, SEARCH_SIZE));
  if (cands.length < game.min) return wgNotEnough(game);
  // Расставить: длинные первыми, пересечения только по одинаковым буквам.
  const grid = Array.from({ length: SEARCH_SIZE }, () => Array(SEARCH_SIZE).fill(""));
  const placed = [];
  const order = cands.map((w) => ({ w, s: wgLetters(w, 3, SEARCH_SIZE) })).sort((a, b) => b.s.length - a.s.length);
  for (const item of order) {
    if (placed.length >= SEARCH_WORDS) break;
    if (placed.some((p) => p.s === item.s)) continue;
    for (let attempt = 0; attempt < 150; attempt++) {
      const [dr, dc] = SEARCH_DIRS[Math.floor(Math.random() * SEARCH_DIRS.length)];
      const r0 = (dr < 0 ? item.s.length - 1 : 0) + Math.floor(Math.random() * (SEARCH_SIZE - Math.abs(dr) * (item.s.length - 1)));
      const c0 = Math.floor(Math.random() * (SEARCH_SIZE - dc * (item.s.length - 1)));
      const cells = [...item.s].map((ch, i) => [r0 + dr * i, c0 + dc * i, ch]);
      if (cells.every(([r, c, ch]) => grid[r][c] === "" || grid[r][c] === ch)) {
        cells.forEach(([r, c, ch]) => (grid[r][c] = ch));
        placed.push({ ...item, cells: cells.map(([r, c]) => `${r},${c}`), found: false });
        break;
      }
    }
  }
  if (placed.length < 4) return wgNotEnough(game);
  for (let r = 0; r < SEARCH_SIZE; r++)
    for (let c = 0; c < SEARCH_SIZE; c++) if (!grid[r][c]) grid[r][c] = GRID_LETTERS[Math.floor(Math.random() * GRID_LETTERS.length)];

  const g = wgOpen("search");
  Object.assign(g, { grid, placed, sec: 0, hints: 2, hinted: new Set() });
  const main = document.getElementById("wg-main");
  main.innerHTML = '<div class="search-status" role="status">Проведи по слову или нажми его концы</div><div class="search-grid"></div><div class="search-clues"></div>';
  g.status = main.querySelector(".search-status");
  const gridEl = main.querySelector(".search-grid");
  gridEl.style.gridTemplateColumns = `repeat(${SEARCH_SIZE}, 1fr)`;
  grid.forEach((row, r) =>
    row.forEach((ch, c) => {
      const cell = document.createElement("div");
      cell.className = "search-cell";
      cell.dataset.rc = `${r},${c}`;
      cell.textContent = ch;
      gridEl.appendChild(cell);
    })
  );
  const cluesEl = main.querySelector(".search-clues");
  placed.forEach((p, i) => {
    const chip = document.createElement("div");
    chip.className = "search-clue";
    chip.appendChild(wgClue(p.w, "small"));
    const word = document.createElement("span");
    word.className = "search-word";
    word.textContent = "· ".repeat(p.s.length).trim();
    chip.appendChild(word);
    p.chip = chip;
    p.color = i % 6;
    cluesEl.appendChild(chip);
  });
  wgStat("Время", "0:00");
  wgProgress("Найдено", `0/${placed.length}`);
  wgHintButton(g.hints, () => searchHint(g));
  g.timer = setInterval(() => {
    if (!wgAlive(g.token) || g.over) return clearInterval(g.timer);
    g.sec++;
    wgStat("Время", wgTime(g.sec));
  }, 1000);
  searchSelection(g, gridEl);
}

// Выделение: провести пальцем по прямой или тапнуть первую и последнюю букву.
function searchSelection(g, gridEl) {
  let start = null;
  let anchor = null; // первая буква, выбранная тапом
  let path = [];
  const cellAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    return el && el.classList && el.classList.contains("search-cell") ? el.dataset.rc.split(",").map(Number) : null;
  };
  const line = (a, b) => {
    const dr = Math.sign(b[0] - a[0]);
    const dc = Math.sign(b[1] - a[1]);
    const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
    if (b[0] - a[0] !== dr * n || b[1] - a[1] !== dc * n) return null; // не прямая
    return Array.from({ length: n + 1 }, (_, i) => `${a[0] + dr * i},${a[1] + dc * i}`);
  };
  const paint = () => {
    gridEl.querySelectorAll(".search-cell.sel").forEach((c) => c.classList.remove("sel"));
    if (path.length) g.status.textContent = path.map(key => {
      const [r, c] = key.split(",");
      return g.grid[r][c];
    }).join(" ");
    path.forEach((rc) => gridEl.querySelector(`[data-rc="${rc}"]`).classList.add("sel"));
  };
  gridEl.addEventListener("pointerdown", (e) => {
    const rc = cellAt(e.clientX, e.clientY);
    if (!rc || g.over) return;
    e.preventDefault();
    gridEl.setPointerCapture(e.pointerId);
    start = anchor || rc;
    path = line(start, rc) || [rc.join(",")];
    paint();
  });
  gridEl.addEventListener("pointermove", (e) => {
    if (!start) return;
    const rc = cellAt(e.clientX, e.clientY);
    if (!rc) return;
    const p = line(start, rc);
    if (p) {
      path = p;
      paint();
    }
  });
  const finish = () => {
    if (!start) return;
    if (path.length === 1 && !anchor) {
      anchor = start; // тап по первой букве — ждём вторую
      start = null;
      return;
    }
    const hit = searchCheck(g, path);
    anchor = null;
    start = null;
    path = [];
    paint();
    if (!hit) {
      g.status.textContent = "Такого слова в задании нет · попробуй ещё";
      gridEl.classList.add("shake");
      setTimeout(() => gridEl.classList.remove("shake"), 300);
    }
  };
  gridEl.addEventListener("pointerup", finish);
  gridEl.addEventListener("pointercancel", () => {
    start = null;
    anchor = null;
    path = [];
    paint();
  });
}
function searchCheck(g, path) {
  const key = path.join(";");
  const back = [...path].reverse().join(";");
  const p = g.placed.find((x) => !x.found && (x.cells.join(";") === key || x.cells.join(";") === back));
  if (!p) {
    if (path.length < 2) g.status.textContent = "Выбери первую букву";
    return path.length < 2;
  } // короткий тап — не ошибка
  p.found = true;
  wgSpark(p.chip);
  g.status.textContent = "✓ " + p.w.tr + " — " + p.w.ru;
  p.chip.classList.remove("hint");
  p.cells.forEach((rc) => document.querySelector(`.search-cell[data-rc="${rc}"]`).classList.add("found", `c${p.color}`));
  p.chip.classList.add("found", `c${p.color}`);
  p.chip.querySelector(".search-word").textContent = p.w.tr;
  if (!g.hinted.has(p.s)) wgRecord(g, p.w, true);
  speak(p.w.tr);
  const n = g.placed.filter((x) => x.found).length;
  wgProgress("Найдено", `${n}/${g.placed.length}`);
  if (n === g.placed.length) {
    const score = Math.max(10, 300 - g.sec - (2 - g.hints) * 30);
    const best = wgSaveBest("search", score);
    wgFinish({
      emoji: "🔎",
      title: "Все слова найдены!",
      text: `Время: ${wgTime(g.sec)}, подсказок: ${2 - g.hints}. Очки: ${score}${best ? " — новый рекорд" : ""}.`,
    });
  }
  return true;
}
// Подсказка: мигает первая буква одного из ненайденных слов.
function searchHint(g) {
  if (g.hints <= 0 || g.over) return;
  const left = g.placed.filter((p) => !p.found && !g.hinted.has(p.s));
  const p = left[0] || g.placed.find((x) => !x.found);
  if (!p) return;
  g.hints--;
  g.hinted.add(p.s);
  g.review.set(p.w.tr, p.w);
  g.status.textContent = p.w.ru + " · первая буква " + p.s[0];
  wgHintButton(g.hints, () => searchHint(g));
  const cell = document.querySelector(`.search-cell[data-rc="${p.cells[0]}"]`);
  cell.classList.add("hint");
  p.chip.classList.add("hint");
  speak(p.w.tr); // подсказка ещё и на слух — так слово проще узнать в сетке
  setTimeout(() => cell.classList.remove("hint"), 2400);
}

// =====================================================================
// ✏️ «Кроссворд»: 5–7 слов, пересекаются по общим буквам. Подсказки — картинки и
// перевод. Буквы — своей клавиатурой с турецкими буквами (ç ğ ı i ö ş ü).
// Слово вписано целиком — проверяется сразу: зелёное — верно, красное — ещё раз.
// =====================================================================
const CROSS_MAX = 7;
const CROSS_KEYS = activeCourse.keyboard;

function buildCrossword(items) {
  const cells = new Map(); // "r,c" → {ch, across, down}
  const placed = [];
  const fits = (s, r, c, dir) => {
    const [dr, dc] = dir === "across" ? [0, 1] : [1, 0];
    const at = (rr, cc) => cells.get(`${rr},${cc}`);
    if (at(r - dr, c - dc) || at(r + dr * s.length, c + dc * s.length)) return -1;
    let cross = 0;
    for (let i = 0; i < s.length; i++) {
      const rr = r + dr * i;
      const cc = c + dc * i;
      const cell = at(rr, cc);
      if (cell) {
        if (cell.ch !== s[i] || cell[dir]) return -1;
        cross++;
      } else {
        // Рядом с новой буквой по бокам не должно быть чужих букв.
        if (at(rr + dc, cc + dr) || at(rr - dc, cc - dr)) return -1;
      }
    }
    return cross;
  };
  const put = (item, r, c, dir) => {
    const [dr, dc] = dir === "across" ? [0, 1] : [1, 0];
    const wordCells = [];
    for (let i = 0; i < item.s.length; i++) {
      const key = `${r + dr * i},${c + dc * i}`;
      const cell = cells.get(key) || { ch: item.s[i] };
      cell[dir] = true;
      cells.set(key, cell);
      wordCells.push(key);
    }
    placed.push({ ...item, r, c, dir, cells: wordCells });
  };
  const bounds = () => {
    const rs = [...cells.keys()].map((k) => +k.split(",")[0]);
    const cs = [...cells.keys()].map((k) => +k.split(",")[1]);
    return { h: Math.max(...rs) - Math.min(...rs) + 1, w: Math.max(...cs) - Math.min(...cs) + 1 };
  };
  const sorted = [...items].sort((a, b) => b.s.length - a.s.length);
  put(sorted[0], 0, 0, "across");
  for (const item of sorted.slice(1)) {
    if (placed.length >= CROSS_MAX) break;
    let best = null;
    for (const p of placed) {
      p.cells.forEach((key, pi) => {
        const [pr, pc] = key.split(",").map(Number);
        for (let i = 0; i < item.s.length; i++) {
          if (item.s[i] !== p.s[pi]) continue;
          const dir = p.dir === "across" ? "down" : "across";
          const r = dir === "down" ? pr - i : pr;
          const c = dir === "across" ? pc - i : pc;
          const cross = fits(item.s, r, c, dir);
          if (cross < 1) continue;
          // Компактнее — лучше: телефон узкий.
          put(item, r, c, dir);
          const b = bounds();
          placed.pop();
          item.s.split("").forEach((_, k) => {
            const key2 = dir === "across" ? `${r},${c + k}` : `${r + k},${c}`;
            const cell = cells.get(key2);
            if (cell) {
              delete cell[dir];
              if (!cell.across && !cell.down) cells.delete(key2);
            }
          });
          const score = cross * 10 - Math.max(b.w, b.h) - (b.w > 11 ? 50 : 0) + Math.random();
          if (!best || score > best.score) best = { r, c, dir, score };
        }
      });
    }
    if (best) put(item, best.r, best.c, best.dir);
  }
  // Сдвинуть к (0,0) и пронумеровать начала слов.
  const rs = [...cells.keys()].map((k) => +k.split(",")[0]);
  const cs = [...cells.keys()].map((k) => +k.split(",")[1]);
  const r0 = Math.min(...rs);
  const c0 = Math.min(...cs);
  const shift = (key) => {
    const [r, c] = key.split(",").map(Number);
    return `${r - r0},${c - c0}`;
  };
  placed.forEach((p) => {
    p.cells = p.cells.map(shift);
    p.r -= r0;
    p.c -= c0;
  });
  const grid = new Map([...cells.entries()].map(([k, v]) => [shift(k), v.ch]));
  const starts = [...new Set(placed.map((p) => p.cells[0]))].sort((a, b) => {
    const [ar, ac] = a.split(",").map(Number);
    const [br, bc] = b.split(",").map(Number);
    return ar - br || ac - bc;
  });
  placed.forEach((p) => (p.num = starts.indexOf(p.cells[0]) + 1));
  placed.sort((a, b) => a.num - b.num || (a.dir === "across" ? -1 : 1));
  return { placed, grid, h: Math.max(...rs) - r0 + 1, w: Math.max(...cs) - c0 + 1 };
}

function startCross() {
  const game = WORD_GAMES[2];
  const cands = wgPick(30, (w) => wgLetters(w, 3, 9));
  if (cands.length < game.min) return wgNotEnough(game);
  let cw = null;
  for (let attempt = 0; attempt < 8; attempt++) {
    const items = shuffle(cands)
      .slice(0, 12)
      .map((w) => ({ w, s: wgLetters(w, 3, 9) }))
      .filter((x, i, arr) => arr.findIndex((y) => y.s === x.s) === i);
    const res = buildCrossword(items);
    if (res.placed.length >= 5 && res.w <= 12 && (!cw || res.placed.length > cw.placed.length)) cw = res;
    if (cw && cw.placed.length >= CROSS_MAX) break;
  }
  if (!cw) return wgNotEnough(game);

  const g = wgOpen("cross");
  Object.assign(g, cw, { entry: new Map(), locked: new Set(), cur: 0, pos: 0, sec: 0, hints: 3, mistakes: 0, missed: new Set() });
  const main = document.getElementById("wg-main");
  main.innerHTML =
    '<div class="cross-grid"></div>' +
    '<div class="cross-current"></div>' +
    '<div class="cross-keys"></div>' +
    '<div class="cross-clues"></div>';
  const gridEl = main.querySelector(".cross-grid");
  const size = Math.min(40, Math.floor((Math.min(main.clientWidth || window.innerWidth, 640) - 24 - 2 * cw.w) / cw.w));
  gridEl.style.gridTemplateColumns = `repeat(${cw.w}, ${size}px)`;
  gridEl.style.gridAutoRows = `${size}px`;
  gridEl.style.fontSize = `${Math.round(size * 0.55)}px`;
  for (let r = 0; r < cw.h; r++)
    for (let c = 0; c < cw.w; c++) {
      const key = `${r},${c}`;
      const cell = document.createElement("div");
      if (cw.grid.has(key)) {
        cell.className = "cross-cell";
        cell.dataset.rc = key;
        const num = cw.placed.find((p) => p.cells[0] === key);
        if (num) cell.innerHTML = `<span class="cross-num">${num.num}</span>`;
        cell.appendChild(document.createElement("b"));
        cell.addEventListener("click", () => crossTapCell(g, key));
      } else cell.className = "cross-empty";
      gridEl.appendChild(cell);
    }
  const cluesEl = main.querySelector(".cross-clues");
  cw.placed.forEach((p, i) => {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "cross-clue";
    row.innerHTML = `<span class="cross-clue-num">${p.num} ${p.dir === "across" ? "→" : "↓"}</span>`;
    row.appendChild(wgClue(p.w, "small"));
    row.addEventListener("click", () => crossSelect(g, i, 0));
    p.row = row;
    cluesEl.appendChild(row);
  });
  const keysEl = main.querySelector(".cross-keys");
  CROSS_KEYS.forEach((line) => {
    const row = document.createElement("div");
    row.className = "cross-key-row";
    [...line].forEach((ch) => {
      const k = document.createElement("button");
      k.type = "button";
      k.className = "cross-key" + (ch === "⌫" ? " wide" : "");
      k.textContent = ch;
      k.addEventListener("click", () => crossKey(g, ch));
      row.appendChild(k);
    });
    keysEl.appendChild(row);
  });
  wgStat("Время", "0:00");
  wgProgress("Слов", `0/${cw.placed.length}`);
  wgHintButton(g.hints, () => crossHint(g));
  g.timer = setInterval(() => {
    if (!wgAlive(g.token) || g.over) return clearInterval(g.timer);
    g.sec++;
    wgStat("Время", wgTime(g.sec));
  }, 1000);
  crossSelect(g, 0, 0);
}
function crossWordDone(g, p) {
  return p.cells.every((k) => g.locked.has(k));
}
function crossSelect(g, idx, pos) {
  g.cur = idx;
  const p = g.placed[idx];
  g.pos = Math.max(0, Math.min(pos, p.cells.length - 1));
  // Курсор — на первую пустую клетку слова.
  if (pos === 0) {
    const free = p.cells.findIndex((k) => !g.locked.has(k) && !g.entry.get(k));
    if (free >= 0) g.pos = free;
  }
  crossPaint(g);
}
// Тап по клетке: выбрать слово, в котором она есть; повторный тап по клетке под
// курсором на пересечении — сменить направление (→ / ↓).
function crossTapCell(g, key) {
  const idxs = g.placed.map((p, i) => (p.cells.includes(key) ? i : -1)).filter((i) => i >= 0);
  let idx = idxs[0];
  if (idxs.includes(g.cur)) {
    const onCursor = g.placed[g.cur].cells[g.pos] === key;
    idx = onCursor && idxs.length > 1 ? idxs.find((i) => i !== g.cur) : g.cur;
  }
  g.cur = idx;
  g.pos = g.placed[idx].cells.indexOf(key);
  crossPaint(g);
}
function crossPaint(g) {
  const p = g.placed[g.cur];
  document.querySelectorAll(".cross-cell").forEach((cell) => {
    const key = cell.dataset.rc;
    cell.querySelector("b").textContent = g.entry.get(key) || "";
    cell.classList.toggle("in-word", p.cells.includes(key));
    cell.classList.toggle("cursor", p.cells[g.pos] === key);
    cell.classList.toggle("locked", g.locked.has(key));
  });
  g.placed.forEach((x, i) => {
    x.row.classList.toggle("current", i === g.cur);
    x.row.classList.toggle("done", crossWordDone(g, x));
  });
  if (g.lastClue === p) return;
  g.lastClue = p;
  const curEl = document.querySelector(".cross-current");
  curEl.innerHTML = `<span class="cross-clue-num">${p.num} ${p.dir === "across" ? "→" : "↓"}</span>`;
  curEl.appendChild(wgClue(p.w, "small"));
  curEl.insertAdjacentHTML("beforeend", `<span class="cross-len">${p.cells.length} букв</span>`);
}
function crossKey(g, ch) {
  if (g.over) return;
  const p = g.placed[g.cur];
  if (crossWordDone(g, p)) return;
  if (ch === "⌫") {
    const key = p.cells[g.pos];
    if (!g.locked.has(key) && g.entry.get(key)) g.entry.delete(key);
    else if (g.pos > 0) {
      let i = g.pos - 1;
      while (i >= 0 && g.locked.has(p.cells[i])) i--;
      if (i >= 0) g.entry.delete(p.cells[g.pos = i]);
    }
    return crossPaint(g);
  }
  const key = p.cells[g.pos];
  if (g.locked.has(key)) {
    const free = p.cells.findIndex(k => !g.locked.has(k) && !g.entry.get(k));
    if (free < 0) return;
    g.pos = free;
  }
  g.entry.set(p.cells[g.pos], ch);
  // Дальше — следующая пустая клетка.
  let next = g.pos + 1;
  while (next < p.cells.length && g.entry.has(p.cells[next])) next++;
  if (next < p.cells.length) g.pos = next;
  else {
    const free = p.cells.findIndex(k => !g.locked.has(k) && !g.entry.get(k));
    if (free >= 0) g.pos = free;
  }
  crossPaint(g);
  crossCheck(g, p);
}
function crossCheck(g, p) {
  if (!p.cells.every((k) => g.locked.has(k) || g.entry.get(k))) return;
  const typed = p.cells.map((k) => (g.locked.has(k) ? g.grid.get(k) : g.entry.get(k))).join("");
  if (typed === p.s) {
    wgSpark(document.querySelector('.cross-cell.cursor'));
    p.cells.forEach((k) => {
      g.locked.add(k);
      g.entry.set(k, g.grid.get(k));
    });
    if (!g.missed.has(p.s)) wgRecord(g, p.w, true);
    speak(p.w.tr);
    const done = g.placed.filter((x) => crossWordDone(g, x)).length;
    wgProgress("Слов", `${done}/${g.placed.length}`);
    if (done === g.placed.length) return crossEnd(g);
    const nextIdx = g.placed.findIndex((x) => !crossWordDone(g, x));
    crossSelect(g, nextIdx, 0);
  } else {
    g.mistakes++;
    if (!g.missed.has(p.s)) {
      g.missed.add(p.s);
      wgRecord(g, p.w, false);
    }
    const errors = p.cells.filter(k => g.entry.get(k) !== g.grid.get(k));
    errors.forEach(k => g.entry.delete(k));
    g.pos = p.cells.indexOf(errors[0]);
    crossPaint(g);
    errors.forEach((k) => {
      const cell = document.querySelector(`.cross-cell[data-rc="${k}"]`);
      cell.classList.add("bad");
      setTimeout(() => cell.classList.remove("bad"), 700);
    });
  }
}
// Подсказка — верная буква в клетке под курсором.
function crossHint(g) {
  if (g.hints <= 0 || g.over) return;
  const p = g.placed[g.cur];
  let pos = g.pos;
  if (g.locked.has(p.cells[pos])) pos = p.cells.findIndex((k) => !g.locked.has(k));
  if (pos < 0) return;
  g.hints--;
  wgHintButton(g.hints, () => crossHint(g));
  const key = p.cells[pos];
  g.locked.add(key);
  g.entry.set(key, g.grid.get(key));
  g.missed.add(p.s);
  g.review.set(p.w.tr, p.w);
  crossSelect(g, g.cur, 0);
  crossCheck(g, p);
}
document.addEventListener("keydown", e => {
  if (wg?.id !== "cross" || wg.over || !wgAlive(wg.token) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const key = e.key === "Backspace" ? "⌫" : wgUpper(e.key);
  if (key.length !== 1 || !CROSS_KEYS.some(row => row.includes(key))) return;
  e.preventDefault();
  crossKey(wg, key);
});
function crossEnd(g) {
  crossPaint(g);
  const score = Math.max(10, 400 - g.sec - g.mistakes * 15 - (3 - g.hints) * 30);
  const best = wgSaveBest("cross", score);
  wgFinish({
    emoji: "✏️",
    title: "Кроссворд решён!",
    text: `Время: ${wgTime(g.sec)}, ошибок: ${g.mistakes}, подсказок: ${3 - g.hints}. Очки: ${score}${best ? " — новый рекорд" : ""}.`,
  });
}

// =====================================================================
// 👂 «Слушай и найди»: звучит турецкое слово — найти его среди 6 картинок/переводов.
// Ответила быстро (до 3 секунд) — бонус. 3 ошибки — раунд окончен.
// =====================================================================
const LISTEN_ROUND = 15;
const LISTEN_LIVES = 3;

function startListenGame() {
  const game = WORD_GAMES[3];
  const all = getMahjongDeck().filter(w => w.ru && w.tr);
  const words = wgPick(LISTEN_ROUND, w => w.ru);
  if (words.length < game.min || new Set(all.map(w => w.ru)).size < 2) return wgNotEnough(game);
  const g = wgOpen("listen");
  Object.assign(g, { words, all, idx: 0, lives: LISTEN_LIVES, right: 0 });
  const main = document.getElementById("wg-main");
  main.innerHTML = `
    <div class="soundWaves" aria-hidden="true">${'<i></i>'.repeat(24)}</div>
    <div class="listen-controls">
      <button type="button" class="listen-play">▶ Повторить</button>
      <button type="button" class="listen-slow">Медленнее</button>
      <button type="button" class="listen-show">Текст</button>
    </div>
    <div class="listen-feedback">
      <div class="listen-status" role="status"></div>
      <button type="button" class="listen-next" hidden>Дальше →</button>
    </div>
    <div class="listen-options"></div>`;
  g.play = main.querySelector(".listen-play");
  g.slow = main.querySelector(".listen-slow");
  g.show = main.querySelector(".listen-show");
  g.next = main.querySelector(".listen-next");
  g.status = main.querySelector(".listen-status");
  g.play.onclick = () => listenSpeak(g, 0.85);
  g.slow.onclick = () => listenSpeak(g, 0.62);
  g.show.onclick = () => listenReveal(g);
  g.next.onclick = () => {
    if (!g.over && g.answered) {
      clearTimeout(g.advance);
      listenNext(g);
    }
  };
  wgStat("Счёт", 0);
  wgLives(g.lives, LISTEN_LIVES);
  listenNext(g);
}
function listenReveal(g) {
  if (g.answered) return;
  g.status.textContent = g.target.tr;
  g.show.disabled = true;
}
function listenSpeak(g, rate) {
  clearTimeout(g.advance);
  const waves=document.querySelector(".soundWaves");
  if(waves){waves.classList.remove("ring");void waves.offsetWidth;waves.classList.add("ring")}
  const idx = g.idx;
  wgSay(g.target.tr, rate, () => {
    if (wgAlive(g.token) && g.idx === idx && !g.over) listenReveal(g);
  });
}
function listenPrompt(g) {
  const audio = !muted && wgCanSpeak();
  g.slow.disabled = g.play.disabled = !audio;
  if (g.answered) return;
  g.show.disabled = false;
  if (!audio) return listenReveal(g);
  g.status.textContent = "Выбери перевод";
  listenSpeak(g, 0.85);
}
function listenNext(g) {
  if (g.idx >= g.words.length || g.lives <= 0) return listenEnd(g);
  g.target = g.words[g.idx++];
  g.answered = false;
  g.next.hidden = true;
  g.started = performance.now();
  wgProgress("Слово", `${g.idx}/${g.words.length}`);
  // Обманки — по возможности из той же темы, с другим переводом.
  const same = shuffle(g.all.filter((w) => w.theme === g.target.theme && w.ru !== g.target.ru && w.tr !== g.target.tr));
  const other = shuffle(g.all.filter((w) => w.theme !== g.target.theme && w.ru !== g.target.ru && w.tr !== g.target.tr));
  const opts = [g.target];
  for (const w of [...same, ...other]) {
    if (opts.length >= 6) break;
    if (!opts.some((o) => o.ru === w.ru)) opts.push(w);
  }
  const box = document.querySelector(".listen-options");
  box.innerHTML = "";
  shuffle(opts).forEach((w) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "listen-option";
    b.appendChild(wgClue(w));
    b.addEventListener("click", () => listenAnswer(g, w, b));
    box.appendChild(b);
  });
  listenPrompt(g);
}
function listenAnswer(g, w, btn) {
  if (g.answered || g.over) return;
  const ok = w.tr === g.target.tr;
  const right = [...document.querySelectorAll(".listen-option")].find((b) => b.querySelector(".wg-ru").textContent === g.target.ru);
  if (right) right.classList.add("correct");
  g.show.disabled = true;
  g.status.textContent = (ok ? "✓ " : "Правильный ответ · ") + g.target.tr + " — " + g.target.ru;
  g.next.hidden = false;
  g.next.textContent = g.idx === g.words.length || (!ok && g.lives === 1) ? "Итог →" : "Дальше →";
  document.querySelectorAll(".listen-option").forEach(b => b.disabled = true);
  if (ok) {
    g.answered = true;
    wgCombo(true);
    g.right++;
    wgSpark(btn);
    const fast = performance.now() - g.started < 3000;
    g.score += 10 + (fast ? 5 : 0) + Math.floor(wg.combo / 3) * 5;
    wgStat("Счёт", g.score);
    wgRecord(g, g.target, true);
    g.advance = setTimeout(() => wgAlive(g.token) && !document.hidden && listenNext(g), 2700);
  } else {
    g.answered = true;
    btn.classList.add("wrong");
    wgCombo(false);
    wgRecord(g, g.target, false);
    g.lives--;
    wgLives(g.lives, LISTEN_LIVES);
    wgSay(g.target.tr);
    // После ошибки ждём «Дальше», чтобы можно было повторить озвучку.
  }
}
function listenEnd(g) {
  const best = wgSaveBest("listen", g.score);
  wgFinish({
    counts: g.lives > 0,
    emoji: g.lives > 0 ? "👂" : "🙉",
    title: g.lives > 0 ? "Раунд пройден!" : "Три ошибки — раунд окончен",
    text: `Правильных ответов — ${g.right} из ${g.idx}. Счёт: ${g.score}${best ? " — новый рекорд" : ""}. Лучшая серия: 🔥 ${wg.bestCombo}.`,
  });
}

// --- полоса игр в каталоге слов ---
function renderWordGamesStrip() {
  const el = document.getElementById("wg-buttons");
  if (!el) return;
  el.replaceChildren();
  const games = [{ id: "mahjong", title: "Маджонг", hint: "Найди все пары" }, ...WORD_GAMES];
  for (const { id, title, hint } of games) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "wg-card wg-cover-" + id;
    const part = (tag, cls, label = "") => {
      const node = document.createElement(tag);
      node.className = cls;
      node.textContent = label;
      button.appendChild(node);
      return node;
    };
    part("span", "wg-art").setAttribute("aria-hidden", "true");
    part("b", "wg-name", title);
    part("small", "wg-desc", hint);
    if (id === "mahjong") {
      part("span", "wg-start", "К раскладу");
      button.addEventListener("click", () => document.getElementById("catalog-next-btn").click());
    } else {
      const best = wgBest(id);
      if (best) part("span", "wg-record", "Рекорд " + best);
      button.addEventListener("click", () => startWordGame(id));
    }
    el.appendChild(button);
  }
}

function initWordGames() {
  document.getElementById("wg-back-btn").addEventListener("click", wgBack);
  document.getElementById("wg-exit-btn").addEventListener("click", wgBack);
  document.getElementById("wg-mute-btn").addEventListener("click", () => {
    muted = !muted;
    wgVolume();
    document.getElementById("mute-btn").textContent = muted ? "🔇" : "🔊";
    wgVoiceId++;
    if (muted && "speechSynthesis" in window) speechSynthesis.cancel();
    if (wg && !wg.over) {
      if (wg.id === "rain") rainClue(wg);
      if (wg.id === "listen") listenPrompt(wg);
    }
  });
  renderWordGamesStrip();
}

initWordGames();
