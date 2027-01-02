// App-shell кеш для PWA. Стратегия network-first: пока есть сеть, всегда берём свежую
// версию (и обновляем кеш) — это на время активной разработки, чтобы не словить
// залипание на старой версии, как уже бывало с обычным браузерным кешем.
// Офлайн/при обрыве сети — отдаём то, что лежит в кеше.
//
// Чтобы приложение работало без интернета целиком, при установке кладём в кеш не
// только код, но и все данные (слова, фразы, диалоги, грамматику) — списки файлов
// берём из их manifest.json, так что новые темы попадают в кеш сами.
const CACHE_NAME = "til-mahjong-v72";

const IZ_ART = Array.from({ length: 35 }, (_, i) => `./assets/iznik/mini-${i}.webp`);
for(let i=35;i<40;i++) IZ_ART.push(`./assets/iznik/mini-${i}.jpg`);
IZ_ART.push("./assets/iznik/mini-40.jpg","./assets/iznik/mini-41.webp");
for(let i=42;i<=58;i++) IZ_ART.push(`./assets/iznik/mini-${i}.webp`);
const WORD_MANIFEST = "./assets/words/manifest.json";
const WORD_LEVELS = "./assets/words/levels.json";
const wordFiles = topics => [WORD_LEVELS, ...topics.map(t => `./assets/words/${t.slug}.json`)];
const APP_SHELL = [
  "./adventure/play/menu.css", "./adventure/play/menu.js",
  "./adventure/play/covers.webp", "./adventure/play/v1/games.json",
  "./mahjong-iznik.js",
  "./mahjong-topics.js",
  "./bank-practice.js",
  "./assets/phrases/bank-atm.json",
  "./assets/phrases/bank-mobile.json",
  "./assets/phrases/bank-help.json",
  "./assets/phrases/biznes-seo.json",
  "./assets/iznik/topics.webp",
  "./assets/iznik/butterfly.webp",
  "./assets/iznik/game-covers.webp",
  ...IZ_ART,
  "./",
  "./index.html",
  "./style.css",
  "./supabase-sync.js",
  "./courses.js",
  "./adventure/phrase-preview/trail.js",
  "./icons.js",
  "./wordbank.js",
  "./mahjong-layout.js",
  "./script.js",
  "./speech.js",
  "./phrases.js",
  "./dialogues.js",
  "./grammar.js",
  "./today.js",
  "./placement.js",
  "./wordgames.js",
  "./manifest.json",
  "./assets/pwa/til-192.png",
  "./assets/pwa/til-512.webp",
  "./assets/pwa/til-180.png",
];

// Библиотека входа/синхронизации — с CDN. Без неё офлайн не открылся бы экран игры.
const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js";

const DATA_FILES = [
  "./assets/phrases/levels.json",
  "./assets/phrases/manifest.json",
  "./assets/dialogues/manifest.json",
  "./assets/grammar/items.json",
  "./assets/grammar/path.json",
  "./assets/stages.json",
];
const DATA_LISTS = [
  ["./assets/phrases/manifest.json", (m) => m.map((t) => `./assets/phrases/${t.id}.json`)],
  ["./assets/dialogues/manifest.json", (m) => m.map((t) => `./assets/dialogues/${t.id}.json`)],
];

// Если сеть «есть, но еле живая» (метро, роуминг) — не ждём дольше этого, отдаём копию.
const SLOW_NETWORK_MS = 4000;

function reload(url) {
  return new Request(url, { cache: "reload" });
}

// Маджонг должен получить все темы до перехода на новый кеш.
// Для неизменившихся тем используем копию с устройства.
async function cacheWords(cache) {
  await cache.add(reload(WORD_MANIFEST));
  const topics = await (await cache.match(WORD_MANIFEST)).json();
  const files = wordFiles(topics);
  const counts = new Map(topics.map(t => [`./assets/words/${t.slug}.json`, t.count]));
  for (let i = 0; i < files.length; i += 5) {
    await Promise.all(files.slice(i, i + 5).map(async url => {
      // Уровни обновляем всегда, темы с новыми словами загружаем заново.
      const saved = url === WORD_LEVELS ? null : await caches.match(url);
      // Даже если старый воркер уже получил новый манифест, файл темы мог остаться старым.
      if (saved?.ok && (await saved.clone().json().catch(() => null))?.length === counts.get(url)) {
        await cache.put(url, saved);
      } else {
        await cache.add(reload(url));
      }
    }));
  }
}

self.addEventListener("message", event => {
  if (event.data !== "iznik-status-v61" || !event.ports[0]) return;
  const reply = ok => event.ports[0].postMessage(ok);
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const manifest = await cache.match(WORD_MANIFEST);
    if (!manifest?.ok) return reply(false);
    const urls = new Set((await cache.keys()).map(req => req.url));
    const needed = [...APP_SHELL, ...wordFiles(await manifest.json())];
    reply(needed.every(path => urls.has(new URL(path, self.location.href).href)));
  })().catch(() => reply(false)));
});

// Прочие данные — по возможности: один битый файл не должен ломать установку всего кеша.
// Темы, которые уже лежат в кеше прошлой версии, заново не качаем (~10 МБ на каждое
// обновление по мобильному интернету — слишком) — их перенесёт activate, а свежими
// они станут при первом же открытии с сетью (network-first).
async function precacheData(cache) {
  const lists = await Promise.all(
    DATA_LISTS.map(([url, files]) =>
      fetch(reload(url))
        .then((r) => r.json())
        .then(files)
        .catch(() => [])
    )
  );
  const missing = async (u) => !(await caches.match(u));
  const topics = lists.flat().filter(url => !APP_SHELL.includes(url));
  const need = await Promise.all(topics.map(missing));
  const urls = [...DATA_FILES, ...topics.filter((_, i) => need[i])];
  await Promise.allSettled(urls.map((u) => cache.add(reload(u))));
  if (await missing(SUPABASE_JS)) {
    await fetch(SUPABASE_JS, { mode: "cors", cache: "reload" })
      .then((r) => r.ok && cache.put(SUPABASE_JS, r))
      .catch(() => {});
  }
}

// Что было в старом кеше и не попало в новый (картинки категорий и т.п.) — переносим,
// а не выбрасываем: иначе после каждого обновления офлайн терял бы половину файлов.
async function carryOver(cache, oldKey) {
  const old = await caches.open(oldKey);
  const reqs = await old.keys();
  await Promise.all(
    reqs.map(async (req) => {
      if (await cache.match(req)) return;
      const res = await old.match(req);
      if (res) await cache.put(req, res);
    })
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await cache.addAll(APP_SHELL.map(reload));
      await cacheWords(cache);
      await precacheData(cache);
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      const old = (await caches.keys()).filter((k) => k.startsWith("til-mahjong-v") && k !== CACHE_NAME);
      for (const key of old) {
        await carryOver(cache, key).catch(() => {});
        await caches.delete(key);
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const own = url.origin === self.location.origin;
  // Запросы к Supabase/OpenAI — мимо кеша: прогресс из облака нельзя подсовывать
  // старой копией (офлайн она перезаписала бы то, что сыграно на телефоне).
  if (!own && url.href !== SUPABASE_JS) return;
  // Большие страницы сохраняет меню только после успешного запуска.
  if (own && url.href.startsWith(new URL("./adventure/play/v1/", self.location.href).href) && url.pathname.endsWith(".html")) return;

  // Все миниатюры уже установлены. Для них не нужен повторный запрос на каждый ход.
  if (own && ["./assets/iznik/", "./assets/pwa/"].some(dir =>
    url.pathname.startsWith(new URL(dir, self.location.href).pathname))) {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => {
      const saved = await cache.match(event.request, { ignoreSearch: true });
      if (saved) return saved;
      const res = await fetch(event.request);
      if (res.ok) await cache.put(event.request, res.clone()).catch(() => {});
      return res;
    }));
    return;
  }

  // GitHub Pages отдаёт файлы с Cache-Control: max-age=600 — обычный fetch() тихо
  // подставил бы ответ из HTTP-кеша браузера вместо похода в сеть, и "network-first"
  // работал бы только на бумаге. cache: "reload" заставляет реально ходить в сеть.
  const network = fetch(new Request(event.request, { cache: "reload" })).then((res) => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
    }
    return res;
  });
  const cached = () =>
    caches
      .match(event.request, { ignoreSearch: own })
      .then((res) => res || (event.request.mode === "navigate" ? caches.match("./index.html") : undefined));

  event.waitUntil(network.catch(() => {}));
  event.respondWith(
    Promise.race([
      network.catch(cached),
      new Promise((resolve) => setTimeout(resolve, SLOW_NETWORK_MS))
        .then(cached)
        .then((res) => res || network),
    ])
  );
});
