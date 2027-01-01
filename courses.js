// Русский интерфейс общий. У каждой языковой версии свои данные и правила.
// Профиль фиксируется при загрузке страницы: отложенная запись всегда попадёт в свой курс.
const TilCourses = (() => {
  const definitions = [
    {
      id: "tr", name: "Турецкий", locale: "tr-TR", published: true,
      sample: "Merhaba, nasılsın?",
      alphabet: /^[A-ZÇĞİÖŞÜ]+$/,
      grid: "AAAAEEEEİİİLLLRRRNNNKKMMUUTTSSDDYYOOBBIIÜŞÇGHZPCVFĞÖ",
      keyboard: ["ERTYUIOPĞÜ", "ASDFGHJKLŞİ", "ZCVBNMÖÇ⌫"],
      upper: s => s.toLocaleUpperCase("tr").replace(/Â/g, "A").replace(/Î/g, "İ").replace(/Û/g, "U"),
      distractors: ["şimdi", "yarın", "önce", "bir", "sonra", "bazen"],
    },
    {
      // Профиль для проверки изоляции. До готовности материалов недоступен игрокам.
      id: "en", name: "Английский", locale: "en-GB", published: false,
      sample: "Hello, how are you?",
      alphabet: /^[A-Z]+$/,
      grid: "EEEEEEAAAAIIIIOOOOTTTTNNNNSSSRRRHHHLLDDCCUUMMFFPPGGWYBVKXJQZ",
      keyboard: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM⌫"],
      upper: s => s.toLocaleUpperCase("en"),
      distractors: ["now", "tomorrow", "before", "one", "after", "sometimes"],
    },
  ];

  function build(spec) {
    const { id } = spec;
    const legacy = id === "tr";
    // Для старых установок не меняем ни одного адреса, ключа или имени БД.
    const root = legacy ? "assets" : "assets/courses/" + id;
    return Object.freeze({
      ...spec,
      root,
      key: key => legacy ? key : "til:" + id + ":" + key,
      asset: path => root + "/" + path,
      matchesVoice: voice => voice.lang?.toLowerCase().split(/[-_]/)[0] === id,
      voiceFolder: lesson => legacy ? lesson : id + "/" + lesson,
      table: legacy ? "user_progress" : "course_progress",
      identity: user_id => legacy ? { user_id } : { user_id, course_id: id },
      // Старые игры используют .tr как поле изучаемого текста. У новых пакетов
      // поле названо по коду языка. Адаптируем только учебные записи на входе.
      rows(rows) {
        if (legacy) return rows;
        return rows.map(row => {
          if (typeof row?.[id] !== "string") throw Error("Нет текста курса " + id);
          return { ...row, tr: row[id] };
        });
      },
      topic(data) {
        if (legacy) return data;
        if (data.phrases) return { ...data, phrases: this.rows(data.phrases) };
        return { ...data, dialogues: data.dialogues.map(d => ({ ...d, turns: this.rows(d.turns) })) };
      },
    });
  }

  const profiles = definitions.map(build);
  const available = Object.freeze(profiles.filter(c => c.published));
  return Object.freeze({
    available,
    // Только для сборки материалов и тестов. Экран игры использует select().
    profile: id => profiles.find(c => c.id === id),
    select: id => available.find(c => c.id === id) || available[0],
  });
})();
const activeCourse = (() => {
  const pinned = globalThis.document?.documentElement?.dataset?.course;
  if (pinned) return TilCourses.select(pinned);
  // Воркер и браузер с заблокированным хранилищем получают основной курс.
  try { return TilCourses.select(globalThis.localStorage?.getItem("til-course")); }
  catch { return TilCourses.select(); }
})();
