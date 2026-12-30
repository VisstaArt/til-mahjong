// Дополнительные игры открываются поверх занятия. Их очки не участвуют в учебном прогрессе.
(() => {
  const $ = id => document.getElementById(id);
  const dialog = $("trip-dialog"), gallery = $("trip-menu"), grid = $("trip-grid");
  const notice = $("trip-notice"), stage = $("trip-stage"), title = $("trip-title");
  const back = $("trip-back"), menu = $("trip-all"), retry = $("trip-retry");
  const root = new URL("./adventure/play/v1/", document.baseURI);
  const frames = new Map();
  let current, controller, serial = 0, games, last;
  const paths = {galata:"chess.html", maze:"puzzles.html#maze", detective:"puzzles.html#detective", cistern:"cistern.html"};
  const scenes = {galata:"Коты Галаты",maze:"Лабиринт",detective:"Детектив",cistern:"Завал"};
  const goals = {galata:"Сыграй партию с Лейлой",maze:"Проведи кота домой",detective:"Раскрой тайник по уликам",cistern:"Освободи путь Мехмету"};
  const page = item => new URL(item.url.split("#")[0],root).href;
  const cache = async () => {
    try { return await caches.open("til-adventures-v1"); } catch { return null; }
  };
  async function available(item) {
    const saved = await cache();
    const ready = await saved?.match(page(item)).catch(() => null);
    const badge = $("trip-ready-" + item.id);
    if (badge) badge.hidden = !ready;
  }
  function silence() {
    window.speechSynthesis?.cancel();
    const win = current?.contentWindow;
    win?.speechSynthesis?.cancel();
    win?.pauseScene?.(true);
  }
  function leave() {
    serial++;
    controller?.abort();
    silence();
    if (current) {
      current.hidden = true;
      if (![...frames.values()].includes(current)) current.remove();
    }
    current = null;
    notice.hidden = true;
  }
  function fail(text, again) {
    notice.hidden = false;
    $("trip-status").textContent = text;
    retry.hidden = false;
    retry.onclick = again;
  }
  function showFrame(frame, item) {
    current = frame;
    frame.title = item.title;
    frame.hidden = false;
    const win = frame.contentWindow;
    const hash = new URL(item.url,root).hash;
    if (frame.dataset.section !== hash) {
      frame.dataset.section = hash;
      win.openSection();
    }
    win.pauseScene?.(false);
    notice.hidden = true;
    frame.focus({preventScroll:true});
  }
  async function play(item) {
    leave();
    last = item.id;
    const ticket = serial, url = page(item);
    title.textContent = scenes[item.id];
    gallery.hidden = true;
    menu.hidden = false;
    stage.hidden = false;
    if (frames.has(url)) return showFrame(frames.get(url),item);
    notice.hidden = false;
    retry.hidden = true;
    $("trip-status").textContent = "Открываем игру…";
    controller = new AbortController();
    const {signal} = controller;
    const timer = setTimeout(() => {if (ticket === serial) controller.abort()}, 30000);
    let frame;
    try {
      const saved = await cache();
      const local = await saved?.match(url).catch(() => null);
      const result = local || await fetch(url, {signal});
      if (!result.ok) throw Error("Game unavailable");
      const html = await result.text();
      if (!html.includes("<title>") || html.includes('id="screen-auth"') || !html.includes("</html>")) throw Error("Incomplete game");
      if (serial !== ticket) return;
      frame = document.createElement("iframe");
      frame.title = item.title;
      frame.dataset.section = new URL(item.url,root).hash;
      frame.setAttribute("allow","autoplay");
      frame.onload = async () => {
        const doc = frame.contentDocument;
        if (!doc || doc.URL === "about:blank") return;
        frame.onload = null;
        if (serial !== ticket) { frame.remove(); return; }
        const marker = {galata:"#board .man",maze:"#board.maze",detective:"#board.case .box",cistern:"canvas"}[item.id];
        if (!doc.querySelector(marker)) {
          frame.remove();
          current = null;
          return fail("Не удалось запустить игру.", () => play(item));
        }
        frames.set(url,frame);
        showFrame(frame,item);
        if (!local && saved) {
          try {
            await saved.put(url,new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8"}}));
            games.filter(g => page(g) === url).forEach(available);
          } catch { /* Хранилище недоступно, текущая партия всё равно работает. */ }
        }
      };
      current = frame;
      frame.srcdoc = html;
      stage.appendChild(frame);
    } catch {
      if (serial === ticket) fail("Для первой загрузки нужна сеть. Проверь подключение и попробуй ещё раз.", () => play(item));
    } finally {clearTimeout(timer)}
  }
  async function openMenu() {
    leave();
    const ticket = serial;
    title.textContent = "Приключения";
    gallery.hidden = false;
    stage.hidden = menu.hidden = true;
    if (!games) {
      try {
        const result = await fetch(new URL("games.json",root));
        if (!result.ok) throw Error();
        const items = await result.json();
        if (ticket !== serial) return;
        if (items.length !== 4 || items.some(item => paths[item.id] !== item.url)) throw Error();
        games = items;
        for (const item of games) {
          const b = document.createElement("button");
          b.type = "button";
          b.id = "trip-" + item.id;
          b.className = "trip-card";
          b.innerHTML = '<span class="trip-art"></span><b></b><span class="trip-goal"></span><small></small><span class="trip-ready" hidden>✓ Без сети</span>';
          b.querySelector("b").textContent = item.title;
          b.querySelector(".trip-goal").textContent = goals[item.id];
          b.querySelector("small").textContent = item.skill;
          b.querySelector(".trip-ready").id = "trip-ready-" + item.id;
          b.onclick = () => play(item);
          grid.appendChild(b);
        }
      } catch {
        if (ticket === serial) fail("Не удалось загрузить список игр.",openMenu);
        return;
      }
    }
    games.forEach(available);
    if (last) $("trip-" + last)?.focus({preventScroll:true});
  }
  $("trip-open").onclick = () => {
    back.textContent = document.body.dataset.screen === "today" ? "← К занятию" : "← Назад";
    dialog.showModal();
    openMenu();
  };
  menu.onclick = openMenu;
  back.onclick = () => dialog.close();
  dialog.addEventListener("close",leave);
  window.addEventListener("pagehide",() => { if (dialog.open) silence(); });
  document.addEventListener("visibilitychange",() => {
    if (!dialog.open || !current) return;
    if (document.hidden) silence();
    else current.contentWindow?.pauseScene?.(false);
  });
})();
