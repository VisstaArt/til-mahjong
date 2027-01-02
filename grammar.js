// Режим "Грамматика": тема = одно правило (памятка на экран + игра), по методике
// рабочей тетради Yeni Hitit — сначала смысл, потом форма: во фразе пропуск, время/падеж
// подсказывают сама фраза и перевод.
//
// Игра «Собери из кучки»: под фразой высыпана кучка плашек в стиле маджонга — корни,
// окончания, целые слова, среди них «почти правильные» (другое лицо, другая гармония,
// другой падеж). Тапом по порядку собираешь пропуск; не та плашка вздрагивает, и внизу
// появляется подсказка правила.
//
// Тема — длинный путь ступеней (assets/grammar/path.json, пишется в tools/grammar/path-*.txt):
// одна новая вещь на ступень (я/ты → он/мы → вы/они → гармония → «не» → вопрос → всё
// вместе → фраза длиннее → три слова → вся фраза → «в жизни»), по образцу рабочей тетради
// Yeni Hitit. Во фразах ступени — только уже пройденное. Следующая тема открывается
// ступенью-«воротами» (gate) предыдущей.
//
// Игровая цель — спасти кошку Памук (кошка Лейлы, см. LEGEND.md): она застряла на
// дереве/крыше/мачте…, каждая собранная фраза — кирпич пирамиды, по которой до неё
// добраться. Ошибиться можно level.mistakes раз (на кирпичах трещины), следующая ошибка —
// пирамида взрывается, раунд заново. Спасла — открыта следующая ступень, звёзды — за
// то, сколько трещин осталось. Звуки синтезируются WebAudio (sfx), без файлов.
//
// Приложение само ничего не склоняет: все формы, кусочки, обманки и пояснения готовит
// офлайн tools/grammar/build.py (генератор tools/grammar/morph.py) в
// assets/grammar/items.json. Переиспользует speak()/muted/setScreen() из script.js и
// shuffle() из phrases.js.

const GRAMMAR_ITEMS_URL = "assets/grammar/items.json";
const GRAMMAR_PATH_URL = "assets/grammar/path.json";
const GRAMMAR_LEVELS_KEY = "mahjong-grammar-levels";
const GRAMMAR_RULES_KEY = "mahjong-grammar-rules";
const GRAMMAR_HINTS_KEY = "mahjong-grammar-hints";
// Подсказки — редкие, их зарабатывают: +1 за спасённую Памук, +2 — если без единой
// ошибки. Подсказка объясняет правило для следующего кусочка или показывает нужное
// турецкое слово — но не подсвечивает плашку: найти её в кучке всё равно нужно самой.
const HINTS_START = 2;
const HINTS_PER_RESCUE = 1;
const HINTS_PER_PERFECT = 2;

// Сколько последних ответов помнить по каждому правилу — по ним цвет «плашки правила»
// и то, насколько чаще такие фразы попадаются.
const RULE_HISTORY = 20;

const GRAMMAR_TOPICS = [
  {
    id: "yor",
    emoji: "⏳",
    title: "Настоящее время -yor",
    rules: [
      ["cons", "основа на согласную"],
      ["drop", "основа на -a/-e (выпадает)"],
      ["vowel", "основа на ı/i/u/ü"],
      ["soften", "t → d (gidiyor)"],
      ["irregular", "diyor / yiyor"],
      ["neg", "отрицание -mıyor"],
      ["question", "вопрос mu…"],
      ["p.ben", "ben -um"],
      ["p.sen", "sen -sun"],
      ["p.o", "o —"],
      ["p.biz", "biz -uz"],
      ["p.siz", "siz -sunuz"],
      ["p.onlar", "onlar -lar"],
    ],
    memo: `
      <h3>Şimdiki zaman — делаю сейчас / вообще</h3>
      <p class="memo-formula">основа + <b>(ı/i/u/ü)yor</b> + лицо</p>
      <table class="memo-table">
        <tr><th>гласная<br>основы</th><th>суффикс</th><th>пример</th></tr>
        <tr><td>a, ı</td><td>-ıyor</td><td>yap<b>ıyor</b></td></tr>
        <tr><td>e, i</td><td>-iyor</td><td>gel<b>iyor</b></td></tr>
        <tr><td>o, u</td><td>-uyor</td><td>dur<b>uyor</b></td></tr>
        <tr><td>ö, ü</td><td>-üyor</td><td>gör<b>üyor</b></td></tr>
      </table>
      <ul>
        <li>Основа на <b>-a/-e</b>: гласная выпадает — bekle → bekl<b>iyor</b>, ağla → ağl<b>ıyor</b>, oyna → oyn<b>uyor</b>.</li>
        <li>Основа на <b>ı/i/u/ü</b>: просто +yor — oku → oku<b>yor</b>.</li>
        <li><b>git, et</b>: t → d — <b>gid</b>iyor, <b>ed</b>iyor. Исключения: de → <b>di</b>yor, ye → <b>yi</b>yor.</li>
      </ul>
      <table class="memo-table">
        <tr><th>кто</th><th>окончание</th><th>пример</th></tr>
        <tr><td>ben</td><td>-um</td><td>geliyor<b>um</b></td></tr>
        <tr><td>sen</td><td>-sun</td><td>geliyor<b>sun</b></td></tr>
        <tr><td>o</td><td>—</td><td>geliyor</td></tr>
        <tr><td>biz</td><td>-uz</td><td>geliyor<b>uz</b></td></tr>
        <tr><td>siz</td><td>-sunuz</td><td>geliyor<b>sunuz</b></td></tr>
        <tr><td>onlar</td><td>-lar</td><td>geliyor<b>lar</b></td></tr>
      </table>
      <ul>
        <li>Отрицание: <b>m</b> + узкая гласная — bil<b>mi</b>yorum, anla<b>mı</b>yorum.</li>
        <li>Вопрос: лицо уходит на частицу — çalışıyor <b>musunuz</b>?</li>
      </ul>
      <div class="memo-examples" data-examples="Türkçe öğreniyorum.|Я учу турецкий.;Ne yapıyorsun?|Что ты делаешь?;Kahve içmiyorum.|Я не пью кофе.;Nerede çalışıyorsunuz?|Где вы работаете?"></div>
    `,
  },
  {
    id: "case",
    emoji: "📍",
    title: "Где? Откуда? Куда? -de / -den / -e",
    rules: [
      ["c.loc", "где? -de"],
      ["c.abl", "откуда? -den"],
      ["c.dat", "куда? -e"],
      ["voiceless", "после глухой d → t"],
      ["buffer", "-ya/-ye после гласной"],
      ["soften", "k → ğ, p → b…"],
      ["plural", "с -ler/-lar"],
      ["proper", "имена: İstanbul'da"],
    ],
    memo: `
      <h3>Где? Откуда? Куда?</h3>
      <table class="memo-table">
        <tr><th>вопрос</th><th>суффикс</th><th>пример</th></tr>
        <tr><td>где?<br>nerede?</td><td>-de<br>-da</td><td>ev<b>de</b><br>okul<b>da</b></td></tr>
        <tr><td>откуда?<br>nereden?</td><td>-den<br>-dan</td><td>ev<b>den</b><br>okul<b>dan</b></td></tr>
        <tr><td>куда?<br>nereye?</td><td>-e<br>-a</td><td>ev<b>e</b><br>okul<b>a</b></td></tr>
      </table>
      <ul>
        <li>Гармония: последняя гласная <b>a, ı, o, u → a</b>; <b>e, i, ö, ü → e</b>.</li>
        <li>После глухих <b>ç f h k p s ş t</b> («fıstıkçı şahap») d → <b>t</b>: sokak<b>ta</b>, kitap<b>tan</b>.</li>
        <li>-e после гласной — со связкой <b>y</b>: masa<b>ya</b>, taksi<b>ye</b>.</li>
        <li>Перед -e конечные <b>k → ğ, p → b, ç → c, t → d</b>: soka<b>ğa</b>, kita<b>ba</b>.</li>
        <li>Имена — через апостроф: İstanbul<b>'da</b>, Ankara<b>'dan</b>, Rusya<b>'ya</b>.</li>
        <li>bura / şura / ora / nere: bura<b>da</b>, ora<b>dan</b>, nere<b>ye</b>.</li>
      </ul>
      <div class="memo-examples" data-examples="Otelde kalıyorum.|Я живу в отеле.;Moskova'dan geliyorum.|Я еду из Москвы.;Otobüse biniyoruz.|Мы садимся в автобус.;Kitap rafta.|Книга на полке."></div>
    `,
  },
];
GRAMMAR_TOPICS.push({
  id: "cop",
  emoji: "🙋",
  title: "Быть: öğretmenim, evdeyim",
  rules: [
    ["p.ben", "ben -ım / -yım"],
    ["p.sen", "sen -sın"],
    ["p.biz", "biz -ız / -yız"],
    ["p.siz", "siz -sınız"],
    ["p.onlar", "onlar -lar"],
    ["buffer", "связка y после гласной"],
    ["loc", "с падежом: evdeyim"],
    ["neg", "не: değil"],
    ["question", "вопрос: mısın?"],
  ],
  memo: `
    <h3>«Быть»: öğretmenim — я учитель</h3>
    <p class="memo-formula">слово + <b>окончание лица</b> (как у -yor, только без -yor)</p>
    <table class="memo-table">
      <tr><th>кто</th><th>окончание</th><th>пример</th></tr>
      <tr><td>ben</td><td>-ım / -yım</td><td>öğretmen<b>im</b>, hasta<b>yım</b></td></tr>
      <tr><td>sen</td><td>-sın</td><td>doktor<b>sun</b></td></tr>
      <tr><td>o</td><td>—</td><td>Olga Rus.</td></tr>
      <tr><td>biz</td><td>-ız / -yız</td><td>Rus<b>uz</b>, mutlu<b>yuz</b></td></tr>
      <tr><td>siz</td><td>-sınız</td><td>nazik<b>siniz</b></td></tr>
      <tr><td>onlar</td><td>-lar</td><td>mutlu<b>lar</b></td></tr>
    </table>
    <ul>
      <li>Гласная — по гармонии, как в -yor: ı / i / u / ü.</li>
      <li>После гласной у <b>ben</b> и <b>biz</b> — связка <b>y</b>: hasta → hasta<b>yım</b>.</li>
      <li>С падежом: ev → evde → evde<b>yim</b> («я дома»), İstanbul'da<b>yım</b>.</li>
      <li>«Не» — отдельное слово <b>değil</b>, лицо на нём: yorgun <b>değilim</b>, Türk <b>değil</b>.</li>
      <li>Вопрос — частица <b>mı</b>, лицо на ней: yorgun <b>musun</b>? evde <b>mi</b>? hazır <b>mıyız</b>?</li>
    </ul>
    <div class="memo-examples" data-examples="Ben Rusum.|Я русская.;Sen neredesin?|Где ты?;Ben yorgun değilim.|Я не устала.;Evli misin?|Ты замужем?"></div>
  `,
});
GRAMMAR_TOPICS.push({
  id: "poss",
  emoji: "🔑",
  title: "Чей? evim, Olga'nın evi",
  rules: [
    ["p.ben", "мой -ım / -m"],
    ["p.sen", "твой -ın / -n"],
    ["p.o", "его -ı / -sı"],
    ["p.biz", "наш -ımız"],
    ["p.siz", "ваш -ınız"],
    ["p.onlar", "их -ları"],
    ["soften", "k → ğ, p → b, ç → c"],
    ["gen", "чей? -nın / -ın"],
    ["n-buffer", "evinde: n перед падежом"],
  ],
  memo: `
    <h3>Чей? benim evim — мой дом</h3>
    <p class="memo-formula">слово + <b>окончание «чей»</b>; benim / senin… — по желанию, для ясности</p>
    <table class="memo-table">
      <tr><th>чей</th><th>после согл.</th><th>после гласной</th></tr>
      <tr><td>benim — мой</td><td>ev<b>im</b></td><td>araba<b>m</b></td></tr>
      <tr><td>senin — твой</td><td>ev<b>in</b></td><td>araba<b>n</b></td></tr>
      <tr><td>onun — его/её</td><td>ev<b>i</b></td><td>araba<b>sı</b></td></tr>
      <tr><td>bizim — наш</td><td>ev<b>imiz</b></td><td>araba<b>mız</b></td></tr>
      <tr><td>sizin — ваш</td><td>ev<b>iniz</b></td><td>araba<b>nız</b></td></tr>
      <tr><td>onların — их</td><td>ev<b>leri</b></td><td>araba<b>ları</b></td></tr>
    </table>
    <ul>
      <li>Гласная — по гармонии: ı / i / u / ü (telefon<b>um</b>, göz<b>üm</b>).</li>
      <li>У многосложных перед гласной: <b>k → ğ, p → b, ç → c</b>: kitap → kita<b>bım</b>, sokak → soka<b>ğım</b>.</li>
      <li>Чей? У имени — <b>-ın</b>, после гласной <b>-nın</b>: Deniz<b>'in</b> arabası, Olga<b>'nın</b> evi.</li>
      <li>«Мой» + падеж — как обычно: evim<b>de</b>, odam<b>a</b>. После «его» (-ı, -sı) перед падежом — <b>n</b>: evi<b>nde</b>, arabası<b>nda</b>.</li>
    </ul>
    <div class="memo-examples" data-examples="Benim adım Olga.|Меня зовут Ольга.;Senin adın ne?|Как тебя зовут?;Leyla'nın kedisi çok sevimli.|Кошка Лейлы очень милая.;Kitap çantamda.|Книга в моей сумке."></div>
  `,
});
GRAMMAR_TOPICS.push({
  id: "acc",
  emoji: "🎯",
  title: "Кого? Что? kitabı, seni",
  rules: [
    ["acc", "кого? что? -ı"],
    ["buffer", "после гласной -yı"],
    ["soften", "k → ğ, p → b, ç → c"],
    ["proper", "имена: Leyla'yı"],
    ["pronoun", "beni, seni, onu…"],
    ["poss-acc", "свой: annemi"],
    ["n-buffer", "kedisini: n перед -ı"],
  ],
  memo: `
    <h3>Кого? Что? Винительный -ı</h3>
    <p class="memo-formula">конкретный предмет + <b>-ı / -i / -u / -ü</b></p>
    <table class="memo-table">
      <tr><th>что</th><th>как</th><th>пример</th></tr>
      <tr><td>после согл.</td><td>-ı</td><td>film<b>i</b> izliyorum</td></tr>
      <tr><td>после гласной</td><td>-yı</td><td>kahve<b>yi</b> seviyorum</td></tr>
      <tr><td>k / p / ç</td><td>ğ / b / c</td><td>kita<b>bı</b>, köpe<b>ği</b></td></tr>
      <tr><td>имя</td><td>'ı, 'yı</td><td>Leyla<b>'yı</b>, Pamuk<b>'u</b></td></tr>
      <tr><td>я, ты…</td><td>—</td><td><b>beni, seni, onu, bizi, sizi, onları</b></td></tr>
    </table>
    <ul>
      <li>-ı — когда предмет <b>конкретный</b>: <b>kitabı</b> okuyorum — «читаю (эту) книгу»; <b>kitap</b> okuyorum — «читаю (какую-то) книгу».</li>
      <li>Свой + -ı: anne<b>m</b> → anne<b>mi</b> arıyorum. После «его» (-ı, -sı) — <b>n</b>: kedisi → kedisi<b>ni</b>.</li>
      <li>«Звонить кому-то» по-турецки — тоже «кого»: Leyla<b>'yı</b> arıyorum.</li>
    </ul>
    <div class="memo-examples" data-examples="Ben seni seviyorum.|Я тебя люблю.;Kahveyi seviyorum.|Я люблю кофе.;Leyla'yı arıyorum.|Я звоню Лейле.;Annemi her pazar arıyorum.|Я звоню маме каждое воскресенье."></div>
  `,
});
GRAMMAR_TOPICS.push({
  id: "di",
  emoji: "⏮️",
  title: "Прошедшее -dı: geldim",
  rules: [
    ["p.ben", "ben -dım"],
    ["p.sen", "sen -dın"],
    ["p.o", "o -dı"],
    ["p.biz", "biz -dık"],
    ["p.siz", "siz -dınız"],
    ["p.onlar", "onlar -dılar"],
    ["voiceless", "после глухой -tı"],
    ["neg", "не: -madı"],
    ["question", "вопрос: geldin mi?"],
  ],
  memo: `
    <h3>Прошедшее: geldim — я пришла</h3>
    <p class="memo-formula">основа + <b>-dı</b> (ı / i / u / ü) + лицо</p>
    <table class="memo-table">
      <tr><th>кто</th><th>окончание</th><th>пример</th></tr>
      <tr><td>ben</td><td>-dım</td><td>gel<b>dim</b></td></tr>
      <tr><td>sen</td><td>-dın</td><td>gel<b>din</b></td></tr>
      <tr><td>o</td><td>-dı</td><td>gel<b>di</b></td></tr>
      <tr><td>biz</td><td>-dık</td><td>gel<b>dik</b></td></tr>
      <tr><td>siz</td><td>-dınız</td><td>gel<b>diniz</b></td></tr>
      <tr><td>onlar</td><td>-dılar</td><td>gel<b>diler</b></td></tr>
    </table>
    <ul>
      <li>После глухих <b>ç f h k p s ş t</b> — <b>t</b>: yap<b>tım</b>, iç<b>tin</b>, git<b>ti</b>, konuş<b>tuk</b>.</li>
      <li>Основа не меняется: bekle → bekle<b>dim</b> (не как в -yor), git → git<b>ti</b>.</li>
      <li>«Не» — <b>-ma / -me</b> перед -dı: gel<b>me</b>dim, yap<b>ma</b>dın.</li>
      <li>Вопрос: лицо остаётся на глаголе, частица отдельно: geldin <b>mi</b>? gördünüz <b>mü</b>?</li>
    </ul>
    <div class="memo-examples" data-examples="Dün akşam ne yaptın?|Что ты делала вчера вечером?;Geçen yaz Trabzon'a gittim.|Прошлым летом я ездила в Трабзон.;Kahve içmedim.|Я не пила кофе.;Leyla'yı gördün mü?|Ты видела Лейлу?"></div>
  `,
});
GRAMMAR_TOPICS.push({
  id: "want",
  emoji: "🙏",
  title: "Хочу, надо, сделайте!",
  rules: [
    ["inf", "хочу: -mak / -mek"],
    ["meli", "надо: -malı / -meli"],
    ["neg", "нельзя / не делай: -ma"],
    ["imp", "сделайте: -ın / -yın"],
    ["buffer", "после гласной -yın"],
    ["soften", "git → gidin"],
  ],
  memo: `
    <h3>Хочу, надо, сделайте!</h3>
    <table class="memo-table">
      <tr><th>что</th><th>как</th><th>пример</th></tr>
      <tr><td>хочу</td><td>-mak / -mek + istiyorum</td><td>iç<b>mek</b> istiyorum</td></tr>
      <tr><td>надо</td><td>-malı / -meli + лицо</td><td>git<b>meli</b>yim, çalış<b>malı</b>sın</td></tr>
      <tr><td>нельзя</td><td>-mamalı / -memeli</td><td>iç<b>me</b>melisin</td></tr>
      <tr><td>сделайте</td><td>-ın / -yın</td><td>otur<b>un</b>, bekle<b>yin</b>, gid<b>in</b></td></tr>
      <tr><td>не делай(те)</td><td>-ma / -mayın</td><td>git<b>me</b>!, iç<b>meyin</b></td></tr>
    </table>
    <ul>
      <li>Инфинитив: <b>-mak</b> после a ı o u, <b>-mek</b> после e i ö ü.</li>
      <li>Лицо после -malı — как у «быть»: gitmeli<b>yim</b>, gitmeli<b>sin</b>, gitmeli, gitmeli<b>yiz</b>…</li>
      <li>«Сделай!» для «ты» — просто основа: <b>Gel! Otur! Bak!</b> Для «вы» — <b>-ın</b>, после гласной <b>-yın</b>.</li>
      <li>git, et — t → d перед гласной: <b>gidin</b>, tekrar <b>edin</b>.</li>
    </ul>
    <div class="memo-examples" data-examples="Kahve içmek istiyorum.|Я хочу выпить кофе.;Biraz dinlenmelisin.|Тебе надо немного отдохнуть.;Lütfen oturun.|Садитесь, пожалуйста.;Unutma!|Не забудь!"></div>
  `,
});
GRAMMAR_TOPICS.push({
  id: "ecek",
  emoji: "⏭️",
  title: "Будущее -ecek: geleceğim",
  rules: [
    ["p.ben", "ben -eceğim"],
    ["p.sen", "sen -eceksin"],
    ["p.o", "o -ecek"],
    ["p.biz", "biz -eceğiz"],
    ["p.siz", "siz -eceksiniz"],
    ["p.onlar", "onlar -ecekler"],
    ["buffer", "после гласной -yecek"],
    ["soften", "git → gideceğim"],
    ["neg", "не: -meyecek"],
    ["question", "вопрос: gelecek misin?"],
  ],
  memo: `
    <h3>Будущее: geleceğim — я приду</h3>
    <p class="memo-formula">основа + <b>-acak / -ecek</b> + лицо</p>
    <table class="memo-table">
      <tr><th>кто</th><th>окончание</th><th>пример</th></tr>
      <tr><td>ben</td><td>-eceğim</td><td>gel<b>eceğim</b></td></tr>
      <tr><td>sen</td><td>-eceksin</td><td>gel<b>eceksin</b></td></tr>
      <tr><td>o</td><td>-ecek</td><td>gel<b>ecek</b></td></tr>
      <tr><td>biz</td><td>-eceğiz</td><td>gel<b>eceğiz</b></td></tr>
      <tr><td>siz</td><td>-eceksiniz</td><td>gel<b>eceksiniz</b></td></tr>
      <tr><td>onlar</td><td>-ecekler</td><td>gel<b>ecekler</b></td></tr>
    </table>
    <ul>
      <li><b>-acak</b> после a ı o u (yap<b>acak</b>), <b>-ecek</b> после e i ö ü (gel<b>ecek</b>).</li>
      <li>Перед гласной (ben, biz) <b>k → ğ</b>: gelece<b>ğ</b>im, yapaca<b>ğ</b>ız.</li>
      <li>После гласной — связка <b>y</b>: bekle<b>y</b>eceğim, oku<b>y</b>acak. git → <b>gid</b>eceğim, ye → <b>yi</b>yeceğim.</li>
      <li>«Не»: gel<b>me</b>yeceğim. Вопрос — как у -yor: gelecek <b>misin</b>? gelecek <b>mi</b>?</li>
    </ul>
    <div class="memo-examples" data-examples="Yarın ne yapacaksın?|Что ты будешь делать завтра?;Yazın Bodrum'a gideceğim.|Летом я поеду в Бодрум.;Akşam seni arayacağım.|Вечером я тебе позвоню.;Leyla'yı arayacak mısın?|Ты позвонишь Лейле?"></div>
  `,
});
GRAMMAR_TOPICS.push({
  id: "with",
  emoji: "🤝",
  title: "С кем? Чем? -la / -le",
  rules: [
    ["with", "с кем? чем? -la / -le"],
    ["buffer", "после гласной -yla"],
    ["proper", "имена: Leyla'yla"],
    ["pronoun", "benimle, seninle…"],
    ["poss-with", "annemle, kardeşiyle"],
  ],
  memo: `
    <h3>С кем? Чем? -la / -le</h3>
    <table class="memo-table">
      <tr><th>что</th><th>как</th><th>пример</th></tr>
      <tr><td>после согл.</td><td>-la / -le</td><td>vapur<b>la</b>, tren<b>le</b></td></tr>
      <tr><td>после гласной</td><td>-yla / -yle</td><td>taksi<b>yle</b>, araba<b>yla</b></td></tr>
      <tr><td>имя</td><td>'la, 'yla</td><td>Deniz<b>'le</b>, Leyla<b>'yla</b></td></tr>
      <tr><td>со мной…</td><td>чей + -le</td><td><b>benimle, seninle, onunla, bizimle, sizinle, onlarla</b></td></tr>
      <tr><td>с мамой</td><td>свой + -la</td><td>anne<b>mle</b>, kardeşi<b>yle</b></td></tr>
    </table>
    <ul>
      <li>Это то же, что отдельное слово <b>ile</b>: vapur ile = vapurla. Гласная — a / e по гармонии.</li>
      <li>«Чем?» — транспорт и инструмент: vapur<b>la</b> gidiyorum, kart<b>la</b> ödüyorum.</li>
      <li>«С кем?»: Leyla<b>'yla</b> konuşuyorum, annem<b>le</b> konuştum.</li>
    </ul>
    <div class="memo-examples" data-examples="İşe vapurla gidiyorum.|Я езжу на работу на пароходе.;Leyla'yla Kars'a trenle gittik.|Мы с Лейлой ездили в Карс на поезде.;Seninle konuşmak istiyorum.|Я хочу поговорить с тобой.;Dün annemle konuştum.|Вчера я поговорила с мамой."></div>
  `,
});
GRAMMAR_TOPICS.push(
  {
    id: "deg",
    emoji: "🚫",
    title: "Değil, yok или -ma?",
    rules: [
      ["var", "есть: var"],
      ["yok", "нет: yok"],
      ["neg", "не: değil / -ma"],
      ["question", "var mı? değil mi?"],
    ],
    memo: `
      <h3>Три разных «не» и «есть»</h3>
      <table class="memo-table">
        <tr><th>когда</th><th>что</th><th>пример</th></tr>
        <tr><td>есть, имеется</td><td><b>var</b></td><td>Evde süt <b>var</b>. Kedim <b>var</b>.</td></tr>
        <tr><td>нет, не имеется</td><td><b>yok</b></td><td>Evde süt <b>yok</b>. Arabam <b>yok</b>.</td></tr>
        <tr><td>не являюсь, не там</td><td><b>değil</b></td><td>Türk <b>değilim</b>. Leyla evde <b>değil</b>.</td></tr>
        <tr><td>не делаю</td><td><b>-ma / -me</b></td><td>Türkçe bil<b>m</b>iyorum. Gel<b>me</b>di.</td></tr>
      </table>
      <ul>
        <li>«Дома нет молока» — молока <b>не существует</b> там → <b>yok</b>. «Лейлы нет дома» — Лейла <b>не находится</b> там → <b>değil</b>.</li>
        <li>«У меня есть / нет» — тоже var / yok: Kardeşim <b>var</b>, zamanım <b>yok</b>.</li>
        <li>Вопрос: var <b>mı</b>? yok <b>mu</b>? değil <b>mi</b>? — частица отдельно.</li>
      </ul>
      <div class="memo-examples" data-examples="Evde süt yok.|Дома нет молока.;Leyla evde değil.|Лейлы нет дома.;Türkçe bilmiyorum.|Я не знаю турецкий.;Burada eczane var mı?|Здесь есть аптека?"></div>
    `,
  },
  {
    id: "qw",
    emoji: "❓",
    title: "Вопрос: mı или слово?",
    rules: [
      ["question", "да/нет: mı"],
      ["p.sen", "sen"],
      ["p.siz", "siz"],
      ["yor", "с -yor"],
      ["cop", "с «быть»"],
      ["di", "с -dı"],
    ],
    memo: `
      <h3>Вопрос: mı или вопросительное слово?</h3>
      <table class="memo-table">
        <tr><th>вопрос</th><th>как</th><th>пример</th></tr>
        <tr><td>да или нет?</td><td>+ <b>mı</b></td><td>Kahve içiyor <b>musun</b>? Evde <b>misin</b>?</td></tr>
        <tr><td>что? где? когда?…</td><td>без mı</td><td><b>Ne</b> içiyorsun? <b>Nerede</b>sin?</td></tr>
      </table>
      <ul>
        <li>Вопросительное слово уже делает фразу вопросом — <b>mı не нужна</b>: <b>Ne zaman</b> geldin? (не «geldin mi»).</li>
        <li>Слова: <b>ne</b> что, <b>nerede</b> где, <b>nereye</b> куда, <b>ne zaman</b> когда, <b>kim</b> кто, <b>nasıl</b> как, <b>neden</b> почему, <b>hangi</b> какой.</li>
        <li>С -yor и «быть» лицо уходит на частицу: içiyor <b>musun</b>; без частицы — на глагол: içiyor<b>sun</b>.</li>
      </ul>
      <div class="memo-examples" data-examples="Kahve içiyor musun?|Ты пьёшь кофе?;Ne içiyorsun?|Что ты пьёшь?;Leyla geldi mi?|Лейла пришла?;Leyla ne zaman geldi?|Когда пришла Лейла?"></div>
    `,
  },
  {
    id: "two",
    emoji: "🔗",
    title: "Два глагола в одной фразе",
    rules: [
      ["yor", "-yor"],
      ["di", "-dı"],
      ["ecek", "-ecek"],
      ["cop", "«быть»"],
      ["want", "хочу / надо"],
      ["neg", "не"],
    ],
    memo: `
      <h3>Два сказуемых — у каждого своя форма</h3>
      <ul>
        <li>Разные лица: Ben çay içiyor<b>um</b>, sen kahve içiyor<b>sun</b>.</li>
        <li>Да и нет: Ben kahve içiyorum <b>ama</b> Leyla iç<b>mi</b>yor.</li>
        <li>Разное время: <b>Dün</b> çalış<b>tım</b>, <b>yarın</b> dinlen<b>eceğim</b>.</li>
        <li>Хочу, но надо: Gitmek istiyorum <b>ama</b> çalış<b>malıyım</b>.</li>
        <li>Причина: Evde kalıyorum <b>çünkü</b> hasta<b>yım</b>.</li>
      </ul>
      <p>Каждое сказуемое смотрит на <b>своё</b> подлежащее и <b>своё</b> время — не копируй форму первого.</p>
      <div class="memo-examples" data-examples="Ben çay içiyorum, sen kahve içiyorsun.|Я пью чай, а ты кофе.;Dün çalıştım, yarın dinleneceğim.|Вчера я работала, завтра отдохну.;Gitmek istiyorum ama çalışmalıyım.|Хочу уйти, но надо работать.;Evde kalıyorum çünkü hastayım.|Остаюсь дома, потому что болею."></div>
    `,
  }
);
GRAMMAR_TOPICS.push({
  id: "li",
  emoji: "🧢",
  title: "С чем? Без чего? -lı / -sız",
  rules: [
    ["lı", "с чем: -lı"],
    ["siz", "без чего: -sız"],
    ["cop", "Moskovalıyım"],
  ],
  memo: `
    <h3>С чем? Без чего? -lı / -sız</h3>
    <table class="memo-table">
      <tr><th>что</th><th>как</th><th>пример</th></tr>
      <tr><td>с чем-то</td><td>-lı / -li / -lu / -lü</td><td>süt<b>lü</b> kahve, limon<b>lu</b> çay</td></tr>
      <tr><td>без чего-то</td><td>-sız / -siz / -suz / -süz</td><td>şeker<b>siz</b> çay, süt<b>süz</b> kahve</td></tr>
      <tr><td>в чём-то (человек)</td><td>-lı</td><td>gözlük<b>lü</b> adam, şapka<b>lı</b> kız</td></tr>
      <tr><td>откуда</td><td>-lı</td><td>Moskova<b>lı</b>, İstanbul<b>lu</b></td></tr>
      <tr><td>погода</td><td>-lı</td><td>güneş<b>li</b>, yağmur<b>lu</b>, bulut<b>lu</b></td></tr>
    </table>
    <ul>
      <li>Гласная — ı / i / u / ü по гармонии; связки после гласной нет: şapka<b>lı</b>.</li>
      <li>«Девочка в красной шапке» — <b>kırmızı şapkalı kız</b>; «вижу девочку…» — kırmızı şapkalı kız<b>ı</b> görüyorum.</li>
      <li>С «быть»: Moskovalı<b>yım</b> — я из Москвы; İstanbullu <b>musunuz</b>? — вы из Стамбула?</li>
    </ul>
    <div class="memo-examples" data-examples="Sütlü kahve lütfen.|Кофе с молоком, пожалуйста.;Şekersiz çay içiyorum.|Я пью чай без сахара.;Kırmızı şapkalı kızı görüyorum.|Я вижу девочку в красной шапке.;Ben Moskovalıyım.|Я из Москвы."></div>
  `,
});
// Порядок тем — как в учебнике Yeni Hitit 1: «быть» (ünite 1) раньше -yor (ünite 2). Путь
// «Быть» опирается только на себя («где?» -de объясняется в нём же), остальные пути — на
// предыдущие темы, поэтому вперёд поднята только она. Этапы «Занятия дня»
// (assets/stages.json, tools/stages/build_stages.py) идут по этому же порядку.
GRAMMAR_TOPICS.unshift(...GRAMMAR_TOPICS.splice(GRAMMAR_TOPICS.findIndex((t) => t.id === "cop"), 1));

const GRAMMAR_REVIEW = { id: "review", emoji: "🔀", title: "Повторение вперемешку" };

// Где застряла Памук — новое место на каждой ступени темы (по кругу).
const RESCUE_PLACES = [
  ["🌳", "на дереве"],
  ["🏠", "на крыше"],
  ["⛴️", "на мачте парохода"],
  ["🗼", "на Галатской башне"],
  ["🎡", "на колесе обозрения"],
  ["🌉", "на Босфорском мосту"],
  ["🏰", "на стене крепости"],
  ["🚋", "на крыше трамвая"],
  ["⛰️", "на скале"],
  ["🎈", "на воздушном шаре"],
  ["🚢", "на круизном лайнере"],
  ["🗻", "на вершине горы"],
];
// Ступень открывается, когда на предыдущей Памук спасена (хоть с одной звездой).
const STARS_TO_UNLOCK = 1;
// Фраз «из жизни» в раунде (своих строк у такой ступени нет).
const LIFE_ROUND = 10;

let grammarPath = []; // [{id, stages: [{title, hint, words, count, gate?, life?}]}]

// Ряды пирамиды снизу вверх для n кирпичей: треугольник, лишнее срезается сверху.
function pyramidRows(n) {
  let w = 1;
  while ((w * (w + 1)) / 2 < n) w++;
  const rows = [];
  for (let i = w; i >= 1; i--) rows.push(i);
  let excess = rows.reduce((a, b) => a + b, 0) - n;
  for (let i = rows.length - 1; i >= 0 && excess > 0; i--) {
    const cut = Math.min(rows[i], excess);
    rows[i] -= cut;
    excess -= cut;
  }
  return rows.filter(Boolean);
}

// Ступени темы как готовые к игре настройки раунда.
function topicLevels(topicId) {
  const entry = grammarPath.find((t) => t.id === topicId);
  if (!entry) return [];
  return entry.stages.map((st, i) => {
    const bricks = st.life ? LIFE_ROUND : Math.min(st.count, 12);
    const [place, where] = RESCUE_PLACES[i % RESCUE_PLACES.length];
    return {
      n: i + 1,
      stage: i,
      title: st.title,
      hint: st.hint,
      words: st.words,
      pred: !!st.pred,
      gate: !!st.gate,
      tier: st.life ? "life" : "base",
      bricks,
      mistakes: st.words === 1 ? 2 : 3,
      pile: Math.min(18, 10 + 2 * Math.min(st.words, 4)),
      place,
      where,
    };
  });
}
// Повторение: короткие фразы всех пройденных тем, по два слова.
const REVIEW_LEVEL = {
  n: 1, stage: -1, title: "Вперемешку", hint: "все темы вместе", words: 2, tier: "base",
  bricks: 10, mistakes: 3, pile: 14, place: "🎪", where: "под куполом цирка",
};

let grammarItems = null;

// --- хранилища ---
function loadJSONKey(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}
let grammarLevels = loadJSONKey(GRAMMAR_LEVELS_KEY, {}); // {topicId: {levelN: лучшие звёзды}}
function saveGrammarLevels() {
  localStorage.setItem(GRAMMAR_LEVELS_KEY, JSON.stringify(grammarLevels));
}
function levelStars(topicId, n) {
  return (grammarLevels[topicId] && grammarLevels[topicId][n]) || 0;
}
function isLevelUnlocked(topicId, n) {
  return n === 1 || levelStars(topicId, n - 1) >= STARS_TO_UNLOCK;
}
function highestUnlocked(topicId) {
  let best = 1;
  topicLevels(topicId).forEach((l) => {
    if (isLevelUnlocked(topicId, l.n)) best = l.n;
  });
  return best;
}
// Первая ещё не пройденная из открытых ступеней — с неё «Играть →».
function nextToPlay(topicId) {
  const open = topicLevels(topicId).filter((l) => isLevelUnlocked(topicId, l.n));
  const fresh = open.find((l) => levelStars(topicId, l.n) === 0);
  return (fresh || open[open.length - 1] || { n: 1 }).n;
}
// Тема открыта, если у предыдущей пройдена ступень-«ворота».
function isTopicUnlocked(topicId) {
  const i = GRAMMAR_TOPICS.findIndex((t) => t.id === topicId);
  if (i <= 0) return true;
  // Начатая тема не закрывается: порядок тем менялся, а темы этапов, пройденных
  // входным тестом, открыты сразу.
  if (grammarLevels[topicId] && Object.keys(grammarLevels[topicId]).length) return true;
  const prev = GRAMMAR_TOPICS[i - 1].id;
  const gate = topicLevels(prev).find((l) => l.gate);
  return !gate || levelStars(prev, gate.n) >= STARS_TO_UNLOCK;
}
// Какие темы уже «пройдены» к данной — для отбора фраз «из жизни»: эта и все до неё.
function taughtTopics(topicId) {
  const i = GRAMMAR_TOPICS.findIndex((t) => t.id === topicId);
  return GRAMMAR_TOPICS.slice(0, i + 1).map((t) => t.id);
}

let grammarHints = (() => {
  const v = Number(localStorage.getItem(GRAMMAR_HINTS_KEY));
  return Number.isFinite(v) && localStorage.getItem(GRAMMAR_HINTS_KEY) !== null ? v : HINTS_START;
})();
function setHints(n, gained = 0) {
  grammarHints = Math.max(0, n);
  localStorage.setItem(GRAMMAR_HINTS_KEY, String(grammarHints));
  const btn = document.getElementById("grammar-hint-btn");
  if (!btn) return;
  btn.textContent = `💡 ${grammarHints}`;
  if (gained > 0) {
    btn.classList.remove("hint-gain");
    void btn.offsetWidth;
    btn.classList.add("hint-gain");
  }
}

let grammarRuleStats = loadJSONKey(GRAMMAR_RULES_KEY, {}); // tag → [1,0,1,…] последние ответы
function recordRule(tag, ok) {
  const hist = grammarRuleStats[tag] || [];
  hist.push(ok ? 1 : 0);
  grammarRuleStats[tag] = hist.slice(-RULE_HISTORY);
  localStorage.setItem(GRAMMAR_RULES_KEY, JSON.stringify(grammarRuleStats));
}
function ruleAccuracy(tag) {
  const hist = grammarRuleStats[tag] || [];
  if (hist.length < 3) return null;
  return hist.reduce((a, b) => a + b, 0) / hist.length;
}
function isWeakRule(tag) {
  const acc = ruleAccuracy(tag);
  return acc !== null && acc < 0.7;
}

async function loadGrammarItems() {
  if (grammarItems) return grammarItems;
  try {
    const [itemsResp, pathResp] = await Promise.all([fetch(GRAMMAR_ITEMS_URL), fetch(GRAMMAR_PATH_URL)]);
    grammarItems = itemsResp.ok ? await itemsResp.json() : [];
    grammarPath = pathResp.ok ? await pathResp.json() : [];
  } catch {
    grammarItems = [];
  }
  return grammarItems;
}

// Повторение вперемешку — когда во всех темах пройдены «ворота».
function isReviewUnlocked() {
  return GRAMMAR_TOPICS.every((t) => {
    const gate = topicLevels(t.id).find((l) => l.gate);
    return gate && levelStars(t.id, gate.n) >= STARS_TO_UNLOCK;
  });
}

function starsText(n) {
  return "★".repeat(n) + "☆".repeat(3 - n);
}

// --- каталог ---
async function renderGrammarCatalog() {
  const grid = document.getElementById("grammar-catalog-grid");
  const loadingEl = document.getElementById("grammar-catalog-loading");
  loadingEl.classList.remove("hidden");
  grid.innerHTML = "";
  await loadGrammarItems();
  loadingEl.classList.add("hidden");

  GRAMMAR_TOPICS.forEach((t, i) => {
    const total = topicLevels(t.id).length;
    if (!isTopicUnlocked(t.id)) {
      const prev = GRAMMAR_TOPICS[i - 1];
      const gate = topicLevels(prev.id).find((l) => l.gate);
      const tile = buildGrammarTile("🔒", t.title, `откроется после ступени «${gate.title}» в теме «${prev.title}»`, () => {});
      tile.classList.add("not-loaded");
      grid.appendChild(tile);
      return;
    }
    grid.appendChild(buildGrammarTile(t.emoji, t.title, `ступень ${highestUnlocked(t.id)} из ${total}`, () => openGrammarTopic(t.id)));
  });

  const unlocked = isReviewUnlocked();
  const reviewTile = buildGrammarTile(
    unlocked ? GRAMMAR_REVIEW.emoji : "🔒",
    GRAMMAR_REVIEW.title,
    unlocked ? "все темы вместе" : "откроется, когда в каждой теме пройдено «Всё вместе»",
    () => unlocked && startGrammarRound("review", 1)
  );
  if (!unlocked) reviewTile.classList.add("not-loaded");
  grid.appendChild(reviewTile);
}

function buildGrammarTile(emoji, title, count, onClick) {
  const tile = document.createElement("div");
  tile.className = "catalog-tile";
  tile.innerHTML =
    `<span class="emoji">${emoji}</span>` +
    `<div class="tile-overlay"><span class="name">${title}</span><span class="count">${count}</span></div>`;
  tile.addEventListener("click", onClick);
  return tile;
}

// --- экран темы: памятка + ступени + плашки правил ---
let currentGrammarTopicId = null;

function fillMemo(container, topic) {
  container.innerHTML = topic.memo;
  container.querySelectorAll(".memo-examples").forEach((box) => {
    box.dataset.examples.split(";").forEach((pair) => {
      const [tr, ru] = pair.split("|");
      const row = document.createElement("button");
      row.type = "button";
      row.className = "memo-example";
      row.innerHTML = `<span class="memo-tr">🔊 ${tr}</span><span class="memo-ru">${ru}</span>`;
      row.addEventListener("click", () => speak(tr));
      box.appendChild(row);
    });
  });
}

function renderRuleChips(container, topic) {
  container.innerHTML = "";
  topic.rules.forEach(([tag, label]) => {
    const acc = ruleAccuracy(tag);
    const chip = document.createElement("span");
    chip.className = "grammar-rule";
    if (acc === null) chip.classList.add("rule-none");
    else if (acc >= 0.85) chip.classList.add("rule-good");
    else if (acc >= 0.6) chip.classList.add("rule-mid");
    else chip.classList.add("rule-weak");
    chip.textContent = acc === null ? label : `${label} · ${Math.round(acc * 100)}%`;
    container.appendChild(chip);
  });
}

function renderTopicLevels(topic) {
  const el = document.getElementById("grammar-topic-stages");
  el.innerHTML = "";
  topicLevels(topic.id).forEach((level) => {
    const unlocked = isLevelUnlocked(topic.id, level.n);
    const row = document.createElement("button");
    row.type = "button";
    row.className = "grammar-stage" + (unlocked ? "" : " locked");
    const stars = levelStars(topic.id, level.n);
    row.innerHTML =
      `<span class="stage-n">${unlocked ? level.n : "🔒"}</span>` +
      `<span class="stage-text"><b>${level.place} ${level.title}</b><small>${unlocked ? `${level.hint} · Памук ${level.where}` : `откроется, когда спасёшь Памук на ступени ${level.n - 1}`}</small></span>` +
      `<span class="stage-stars">${unlocked ? starsText(stars) : ""}</span>`;
    if (unlocked) row.addEventListener("click", () => startGrammarRound(topic.id, level.n));
    el.appendChild(row);
  });
}

async function openGrammarTopic(id) {
  currentGrammarTopicId = id;
  await loadGrammarItems();
  const topic = GRAMMAR_TOPICS.find((t) => t.id === id);
  document.getElementById("grammar-topic-title").textContent = `${topic.emoji} ${topic.title}`;
  fillMemo(document.getElementById("grammar-topic-memo"), topic);
  renderRuleChips(document.getElementById("grammar-topic-rules"), topic);
  renderTopicLevels(topic);
  setScreen("grammar-topic");
}

// --- фраза → «единицы» (слова) и кусочки для кучки ---
const TOKEN_RE = /[A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû']+/g;

// Слово с правилом (пропуск из items.json) разбивается на свои кусочки: основа, время,
// лицо…; обычное слово — одна плашка целиком. Слово с правилом ДРУГОЙ темы в теме тоже
// приходит целиком — его ещё не учили (в повторении вперемешку разбиваются все).
// Пустых кусочков (у «o» нет окончания) в кучке нет — слово просто заканчивается.
function sentenceUnits(item, topicId) {
  const units = [];
  const slotAt = new Map(item.slots.map((s) => [s.start, s]));
  let m;
  TOKEN_RE.lastIndex = 0;
  let skipUntil = -1;
  while ((m = TOKEN_RE.exec(item.tr))) {
    if (m.index < skipUntil) continue;
    const slot = slotAt.get(m.index);
    if (slot) {
      const split = topicId === "review" || slot.topic === topicId || (CONTRAST[topicId] && CONTRAST[topicId].pick(slot));
      units.push({
        start: slot.start,
        end: slot.end,
        slot: split ? slot : null,
        orig: slot,
        lemma: slot.lemma,
        pieces: split
          ? slot.parts
              .filter((p) => p.text.trim())
              .map((p) => ({ text: p.text.trim(), space: p.text.startsWith(" "), part: p, kind: partKind(slot, p) }))
          : [{ text: item.tr.slice(slot.start, slot.end), space: false, part: null, kind: slot.topic === "yor" ? "verb" : "noun" }],
      });
      skipUntil = slot.end;
    } else {
      units.push({ start: m.index, end: m.index + m[0].length, slot: null, pieces: [{ text: m[0], space: false, part: null, kind: "word" }] });
    }
  }
  return units;
}

// Темы-сравнения: пропуск ставится не на «своё» правило, а на признак (любое «не»,
// любое сказуемое…), а в кучку подкладываются «соперники» — то, с чем путают.
const PRED_TOPICS = new Set(["yor", "cop", "di", "ecek", "want", "deg"]);
const QUESTION_WORDS = new Set(["ne", "nerede", "nereye", "nereden", "kim", "kimi", "kime", "nasıl", "neden", "niye", "kaç", "kaçta", "hangi", "zaman"]);
const CONTRAST = {
  deg: { pick: (s) => s.topic === "deg" || s.tags.includes("neg"), rivals: ["değil", "değilim", "yok", "var", "mı", "mi"] },
  qw: { pick: (s) => PRED_TOPICS.has(s.topic), rivals: ["mu", "mı", "mi", "musun", "misin", "musunuz", "misiniz", "sun", "sin", "sunuz", "siniz"] },
  two: { pick: (s) => PRED_TOPICS.has(s.topic), rivals: [] },
};
function lifeFits(topicId, item) {
  const preds = item.slots.filter((s) => PRED_TOPICS.has(s.topic));
  if (topicId === "deg") return item.slots.some(CONTRAST.deg.pick);
  if (topicId === "qw") {
    const words = (item.tr.match(TOKEN_RE) || []).map((w) => w.toLowerCase());
    return item.tr.includes("?") && preds.length > 0 && (item.slots.some((s) => s.tags.includes("question")) || words.some((w) => QUESTION_WORDS.has(w)));
  }
  if (topicId === "two") return preds.length >= 2;
  return item.slots.some((s) => s.topic === topicId);
}

const KIND_LABELS = {
  verb: "глагол",
  tense: "время",
  neg: "не / есть",
  person: "лицо",
  question: "вопрос",
  noun: "слово",
  poss: "чей",
  case: "падеж",
  word: "слово",
};
const KIND_ORDER = ["verb", "tense", "neg", "person", "question", "noun", "poss", "case", "word"];

// Вид кусочка — по нему плашка подкрашена (основа глагола, время, лицо, «не», вопрос,
// падеж) и из таких же кусочков набирается кучка-обманка.
function partKind(slot, part) {
  switch (part.slot) {
    case "stem":
      return slot.topic === "yor" ? "verb" : "noun";
    case "person":
      return part.text.startsWith(" ") ? "question" : "person";
    case "plural":
      return "case";
    case "gen":
      return "poss";
    case "acc":
    case "with":
      return "case";
    case "exist":
      return "neg";
    case "li":
      return "poss";
    default:
      return part.slot; // tense, neg, case, poss
  }
}

// Какие слова фразы превращаются в пропуски: слово с правилом темы + соседи слева
// (в турецком глагол в конце — соседи обычно перед ним).
function chooseGapUnits(units, topicId, words, pred) {
  // «Два глагола»: пропуск на каждом сказуемом фразы.
  if (pred && words < 99) {
    const preds = units.map((u, i) => (u.slot ? i : -1)).filter((i) => i >= 0);
    if (preds.length) return preds;
  }
  let center = units.findIndex((u) => u.slot && (topicId === "review" || u.slot.topic === topicId || (CONTRAST[topicId] && CONTRAST[topicId].pick(u.slot))));
  if (center < 0) center = units.length - 1;
  if (words >= units.length) return units.map((_, i) => i);
  let from = center;
  let to = center;
  while (to - from + 1 < words) {
    if (from > 0) from--;
    else if (to < units.length - 1) to++;
    else break;
  }
  const out = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

// Обычные слова для кучки-обманки: из других фраз той же темы.
// Что уже «пройдено» к этой ступени: фразы ступеней до неё (и эта), фразы прошлых тем.
// Из них берутся слова-обманки для кучки — так в кучке нет ни слов, ни окончаний из тем,
// которые ещё впереди.
function learnedItems(topicId, level) {
  if (topicId === "review") return grammarItems.filter((it) => it.tier === "base");
  const taught = taughtTopics(topicId);
  const stage = level.tier === "life" ? Infinity : level.stage;
  return grammarItems.filter(
    (it) =>
      it.tier === "base" &&
      (it.topic === topicId ? it.stage <= stage : taught.includes(it.topic))
  );
}
function learnedPieces(items, topicId) {
  const set = new Set();
  items.forEach((it) => sentenceUnits(it, topicId).forEach((u) => u.pieces.forEach((p) => set.add(p.text))));
  return set;
}
// Пройденные кусочки по видам: {verb: [iç, oku…], person: [um, sun…], word: […]}.
function learnedPiecePool(items, topicId) {
  const pool = {};
  items.forEach((it) =>
    sentenceUnits(it, topicId).forEach((u) =>
      u.pieces.forEach((p) => {
        (pool[p.kind] = pool[p.kind] || new Set()).add(p.text);
      })
    )
  );
  Object.keys(pool).forEach((k) => (pool[k] = [...pool[k]]));
  return pool;
}
// «Почти правильная» обманка — та же форма с ошибкой в одном звуке, на котором и учимся,
// даже если сама форма ещё не встречалась: гласная по гармонии (ıyor/iyor, de/da),
// глухость (de/te), чередование (k/ğ, p/b, ç/c, t/d); у основы — гласная на конце
// (izl/izle). Другое окончание (dan вместо da) — уже не «почти», его пускаем в кучку,
// только когда оно пройдено.
const VOWELS_RE = /[aeıioöuü]/;
const SOUND_PAIRS = ["dt", "td", "kğ", "ğk", "pb", "bp", "çc", "cç"];
function isNearMiss(a, b, slot) {
  if (a.length === b.length) {
    let diffs = 0;
    let ok = true;
    for (let i = 0; i < a.length; i++) {
      if (a[i] === b[i]) continue;
      diffs++;
      ok = ok && ((VOWELS_RE.test(a[i]) && VOWELS_RE.test(b[i])) || SOUND_PAIRS.includes(a[i] + b[i]));
    }
    return diffs === 1 && ok;
  }
  if (slot !== "stem") return false;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return long.length - short.length === 1 && long.startsWith(short);
}

// Кучка = нужные кусочки + обманки, в которых реально можно ошибиться: «почти
// правильные» варианты (другая гласная, глухость), а остальное — кусочки ТОГО ЖЕ вида из
// пройденного: основы других глаголов, другие лица и падежи. Случайных слов-шума нет.
function buildPile(units, gapIdx, pileSize) {
  const out = [];
  const seen = new Set();
  const add = (text, kind) => {
    if (!text || seen.has(text) || out.length >= pileSize) return;
    seen.add(text);
    out.push({ text, kind });
  };
  const needed = [];
  gapIdx.forEach((i) => units[i].pieces.forEach((p) => !p.prefilled && needed.push(p)));
  needed.forEach((p) => {
    seen.add(p.text);
    out.push({ text: p.text, kind: p.kind });
  });
  needed.forEach((p) => {
    if (!p.part) return;
    const allowed = (o) => !round || !round.pieces || round.pieces.has(o) || isNearMiss(o, p.text, p.part.slot);
    shuffle(p.part.options.map((o) => o.trim()).filter((o) => o && allowed(o)))
      .slice(0, 2)
      .forEach((o) => add(o, p.kind));
  });
  // Соперники темы-сравнения: değil ↔ yok ↔ -ma, musun ↔ sun.
  const contrast = round && CONTRAST[round.topicId];
  if (contrast) {
    shuffle(contrast.rivals).slice(0, 3).forEach((r) => add(r, /^(değil|yok|var)/.test(r) ? "neg" : /^m[ıiuü]/.test(r) ? "question" : "person"));
  }
  const kinds = [...new Set(needed.map((p) => p.kind))];
  const pool = (round && round.piecePool) || {};
  for (let guard = 0; out.length < pileSize && guard < 300; guard++) {
    const kind = kinds[guard % kinds.length];
    const list = pool[kind] || [];
    if (list.length) add(list[Math.floor(Math.random() * list.length)], kind);
  }
  return shuffle(out);
}

// --- звуки: синтез WebAudio, без файлов ---
let sfxCtx = null;
function sfx(kind) {
  if (muted) return;
  try {
    sfxCtx = sfxCtx || new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    return;
  }
  const ctx = sfxCtx;
  const t0 = ctx.currentTime;
  const tone = (freq, start, dur, type = "sine", vol = 0.2, freqEnd = null) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0 + start);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + start + dur);
    gain.gain.setValueAtTime(vol, t0 + start);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + start + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0 + start);
    osc.stop(t0 + start + dur + 0.05);
  };
  const noise = (dur, vol, filterType, fStart, fEnd) => {
    const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(fStart, t0);
    filter.frequency.exponentialRampToValueAtTime(fEnd, t0 + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(t0);
  };
  if (kind === "tap") tone(700, 0, 0.07, "triangle", 0.12);
  else if (kind === "brick") {
    tone(160, 0, 0.18, "sine", 0.35, 60);
    noise(0.12, 0.15, "lowpass", 900, 200);
  } else if (kind === "crack") {
    noise(0.18, 0.35, "highpass", 2500, 900);
    tone(220, 0, 0.12, "square", 0.05, 110);
  } else if (kind === "boom") {
    noise(1.4, 0.8, "lowpass", 1200, 40);
    tone(90, 0, 1.0, "sine", 0.6, 30);
  } else if (kind === "win") {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.25, "triangle", 0.18));
  }
}

// --- раунд ---
let round = null; // {topicId, level, queue, index, mistakes, over, current}

// Фразы раунда: у ступени пути — её собственные; «в жизни» — фразы из «Фраз»/«Диалогов» с
// правилом темы и без правил тем, которые ещё не пройдены; в повторении — короткие фразы
// всех тем.
function roundCandidates(topicId, level) {
  if (topicId === "review") {
    return grammarItems.filter((item) => item.tier === "base" && (item.tr.match(TOKEN_RE) || []).length <= 6);
  }
  if (level.tier === "base") {
    return grammarItems.filter((item) => item.topic === topicId && item.stage === level.stage);
  }
  const taught = taughtTopics(topicId);
  return grammarItems.filter(
    (item) =>
      item.tier === "life" &&
      lifeFits(topicId, item) &&
      // var / yok — просто слова: не мешают фразе попасть в тему раньше «своей».
      item.slots.every((s) => taught.includes(s.topic) || s.tags.includes("exist"))
  );
}

// Раунд = столько фраз, сколько кирпичей в пирамиде; «слабые» правила попадаются чаще.
function buildRoundQueue(topicId, level) {
  const cands = roundCandidates(topicId, level);
  const weighted = [];
  cands.forEach((item) => {
    const weak = item.slots.some((s) => s.tags.some(isWeakRule));
    weighted.push(item);
    if (weak) weighted.push(item, item);
  });
  const out = [];
  const seen = new Set();
  for (const item of shuffle(weighted)) {
    if (seen.has(item.tr)) continue;
    seen.add(item.tr);
    out.push(item);
    if (out.length >= level.bricks) break;
  }
  return out;
}

async function startGrammarRound(topicId, levelN) {
  await loadGrammarItems();
  const level = topicId === "review" ? REVIEW_LEVEL : topicLevels(topicId).find((l) => l.n === levelN);
  const popupEl = document.getElementById("match-popup");
  clearTimeout(popupEl._hideTimer);
  popupEl.classList.add("hidden");
  round = { topicId, level, queue: buildRoundQueue(topicId, level), index: 0, mistakes: 0, clean: 0, over: false };
  round.learned = learnedItems(topicId, level);
  round.pieces = learnedPieces(round.learned, topicId);
  round.piecePool = learnedPiecePool(round.learned, topicId);
  const title = topicId === "review" ? GRAMMAR_REVIEW.title : GRAMMAR_TOPICS.find((t) => t.id === topicId).title;
  document.getElementById("grammar-drill-title").textContent = title;
  document.getElementById("grammar-drill-progress").textContent = `${level.n}. ${level.title}`;
  document.getElementById("grammar-round-end").classList.add("hidden");
  setScreen("grammar-drill");
  if (!round.queue.length) {
    document.getElementById("grammar-ru").textContent = "Для этой ступени пока нет фраз.";
    return;
  }
  buildScene();
  document.getElementById("grammar-direction").textContent =
    `Памук застряла ${level.where}! Собери ${round.queue.length} фраз — построй пирамиду. Ошибиться можно ${level.mistakes} раза.`;
  startSentence(true);
}

// --- сцена: пирамида, кошка, трещины ---
function buildScene() {
  const { level, queue } = round;
  const pyramid = document.getElementById("scene-pyramid");
  pyramid.innerHTML = "";
  pyramid.className = "scene-pyramid";
  // Ряды снизу вверх; если фраз меньше, чем кирпичей, срезаем сверху.
  const rows = pyramidRows(queue.length);
  round.bricks = [];
  rows.forEach((w) => {
    const row = document.createElement("div");
    row.className = "pyramid-row";
    for (let i = 0; i < w; i++) {
      const brick = document.createElement("span");
      brick.className = "brick";
      row.appendChild(brick);
      round.bricks.push(brick);
    }
    pyramid.appendChild(row);
  });
  document.getElementById("scene-place").textContent = level.place;
  const cat = document.getElementById("scene-cat");
  cat.textContent = "🐱";
  cat.className = "scene-cat";
  cat.style.transform = "";
  document.getElementById("scene-boom").classList.add("hidden");
  document.getElementById("grammar-scene").classList.remove("shake", "blown");
  updateSceneStatus();
}

function updateSceneStatus() {
  const built = round.index;
  document.getElementById("scene-bricks").textContent = `🧱 ${built}/${round.queue.length}`;
  const left = round.level.mistakes - round.mistakes;
  document.getElementById("scene-cracks").textContent =
    left > 0 ? `можно ошибиться: ${"⚠️".repeat(left)}` : "ещё одна ошибка — и всё рухнет!";
  document.getElementById("scene-cracks").classList.toggle("danger", left <= 0);
}

function shakeScene() {
  const scene = document.getElementById("grammar-scene");
  scene.classList.remove("shake");
  void scene.offsetWidth;
  scene.classList.add("shake");
}

function startSentence(first = false) {
  const item = round.queue[round.index];
  const units = sentenceUnits(item, round.topicId);
  const gapIdx = chooseGapUnits(units, round.topicId, round.level.words, round.level.pred);
  // Если слово подписано в пропуске («(park)», «(yorgun)») и у его основы нет вариантов,
  // тапать её отдельной плашкой незачем — ставим сразу, собирать нужно только окончание.
  // У глаголов основу оставляем: там учимся отбрасывать -mak/-mek и гласную.
  const whole = gapIdx.length === units.length;
  const lemmaShown = round.level.tier === "base" && !whole;
  const filled = new Map();
  gapIdx.forEach((ui) => {
    const u = units[ui];
    const first = u.pieces[0];
    if (lemmaShown && u.slot && u.slot.topic !== "yor" && first.part && first.part.slot === "stem" && first.part.options.length === 1 && u.pieces.length > 1) {
      first.prefilled = true;
      filled.set(ui, [first]);
    }
  });
  const expected = [];
  gapIdx.forEach((ui) => units[ui].pieces.forEach((p, pi) => !p.prefilled && expected.push({ ui, pi, ...p })));
  round.current = { item, units, gapIdx: new Set(gapIdx), expected, pos: 0, mistake: false, failedParts: new Set(), filled };

  if (!first) {
    document.getElementById("grammar-direction").textContent = whole ? "Собери фразу по-турецки" : "Собери пропуск из кучки";
  }
  document.getElementById("grammar-ru").textContent = item.ru;
  document.getElementById("grammar-why").textContent = "";
  renderGapSentence();
  renderPileTiles(buildPile(units, gapIdx, round.level.pile));
}

// Фраза: пропуски по словам; в каждом — уже найденные кусочки, у слова с правилом до
// начала сборки — подсказка-инфинитив (кроме «Вся фраза»: там только перевод).
function renderGapSentence() {
  const { item, units, gapIdx, filled, expected, pos } = round.current;
  const el = document.getElementById("grammar-sentence");
  el.innerHTML = "";
  const activeUi = pos < expected.length ? expected[pos].ui : -1;
  const whole = gapIdx.size === units.length;
  let cursor = 0;
  units.forEach((u, ui) => {
    el.appendChild(document.createTextNode(whole ? " " : item.tr.slice(cursor, u.start)));
    cursor = u.end;
    if (!gapIdx.has(ui)) {
      el.appendChild(document.createTextNode(item.tr.slice(u.start, u.end)));
      return;
    }
    const gap = document.createElement("span");
    gap.className = "grammar-gap";
    const got = filled.get(ui) || [];
    if (got.length === u.pieces.length) gap.classList.add("gap-done");
    else if (ui === activeUi) gap.classList.add("gap-active");
    if (got.length) {
      gap.textContent = got.map((p) => (p.space ? " " : "") + p.text).join("");
    } else {
      gap.textContent = u.lemma && !whole && round.level.tier === "base" ? `(${u.lemma})` : "…";
    }
    el.appendChild(gap);
  });
  if (!whole) el.appendChild(document.createTextNode(item.tr.slice(cursor)));
}

// Кучка: плашки в стиле маджонга, вразброс, чуть повёрнуты — как высыпали на стол.
function renderPileTiles(pieces) {
  const pile = document.getElementById("grammar-answer");
  pile.innerHTML = "";
  pile.className = "grammar-pile";
  pieces.forEach(({ text, kind }) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = `pile-tile kind-${kind}`;
    tile.textContent = text;
    tile.style.setProperty("--rot", `${(Math.random() * 12 - 6).toFixed(1)}deg`);
    tile.style.setProperty("--dx", `${Math.round(Math.random() * 10 - 5)}px`);
    tile.style.setProperty("--dy", `${Math.round(Math.random() * 10 - 5)}px`);
    tile.addEventListener("click", () => onPileTile(tile, text));
    pile.appendChild(tile);
  });
  // Легенда цветов — только для видов, что лежат в кучке.
  const legend = document.getElementById("grammar-legend");
  const kinds = [...new Set(pieces.map((p) => p.kind))];
  legend.innerHTML = KIND_ORDER.filter((k) => kinds.includes(k))
    .map((k) => `<span class="legend-chip kind-${k}">${KIND_LABELS[k]}</span>`)
    .join("");
}

function onPileTile(tile, text) {
  const cur = round && round.current;
  if (!cur || round.over || cur.pos >= cur.expected.length || tile.classList.contains("taken")) return;
  const want = cur.expected[cur.pos];
  if (text === want.text) {
    sfx("tap");
    tile.classList.add("taken");
    const list = cur.filled.get(want.ui) || [];
    list.push(want);
    cur.filled.set(want.ui, list);
    cur.pos++;
    renderGapSentence();
    if (cur.pos >= cur.expected.length) finishSentence();
    return;
  }
  cur.mistake = true;
  if (want.part) cur.failedParts.add(want.part);
  tile.classList.remove("wrong");
  void tile.offsetWidth; // перезапуск анимации «не подходит»
  tile.classList.add("wrong");
  document.getElementById("grammar-why").textContent = want.part && want.part.why ? want.part.why : `Нужно слово: «${want.text[0]}…»`;
  onMistake();
}

// Подсказка к следующему кусочку: правило (почему именно так) и/или перевод слова.
// Подсказка — ровно на ОДИН следующий кусочек, не на всё слово: для основы — какое это
// турецкое слово (или как из него получить основу), для окончания — правило именно этого
// окончания. Русский перевод не помогает (фраза и так по-русски), поэтому слово даём
// по-турецки.
function hintText() {
  const cur = round.current;
  const want = cur.expected[cur.pos];
  const unit = cur.units[want.ui];
  const src = unit.slot || unit.orig;
  const lemmaShown = round.level.tier === "base" && cur.gapIdx.size !== cur.units.length;
  if (want.part && want.part.slot === "stem" && src) {
    if (want.part.why) return want.part.why;
    if (lemmaShown) return src.topic === "yor" ? `основа: ${src.lemma} без -mak / -mek` : `сначала само слово: ${src.lemma}`;
    const turkish = src.gloss ? `«${src.gloss}» по-турецки — ${src.lemma}` : `это ${src.lemma}`;
    return src.topic === "yor" ? `${turkish}; основа — без -mak / -mek` : turkish;
  }
  if (want.part) return want.part.why || "";
  if (src) {
    const form = src.person ? `в форме для «${src.person}»` : src.case ? "с падежом" : "";
    return [src.gloss ? `«${src.gloss}» по-турецки — ${src.lemma}` : src.lemma, form].filter(Boolean).join(", ");
  }
  const gloss = (cur.item.gl && cur.item.gl[want.text]) || "";
  if (gloss === "имя") return `имя: ${want.text}`;
  if (gloss) return `«${gloss}» по-турецки — ${want.text}`;
  return `слово начинается на «${want.text.slice(0, 2)}…»`;
}

function useGrammarHint() {
  const cur = round && round.current;
  if (!cur || round.over || cur.pos >= cur.expected.length) return;
  const why = document.getElementById("grammar-why");
  if (grammarHints <= 0) {
    why.textContent = `💡 Подсказок пока нет: +${HINTS_PER_RESCUE} за спасённую Памук, +${HINTS_PER_PERFECT} — если без ошибок.`;
    return;
  }
  setHints(grammarHints - 1);
  cur.hinted = true;
  why.textContent = `💡 ${hintText()}`;
}

// Ошибка: трещина на одном из уже построенных кирпичей (или дрожит земля, пока кирпичей
// нет). Сверх лимита — пирамида взрывается.
function onMistake() {
  round.mistakes++;
  if (round.mistakes > round.level.mistakes) {
    blowUp();
    return;
  }
  sfx("crack");
  shakeScene();
  const built = round.bricks.slice(0, round.index).filter((b) => !b.classList.contains("cracked"));
  if (built.length) built[Math.floor(Math.random() * built.length)].classList.add("cracked");
  updateSceneStatus();
}

function blowUp() {
  round.over = true;
  sfx("boom");
  const scene = document.getElementById("grammar-scene");
  scene.classList.add("blown");
  shakeScene();
  round.bricks.forEach((b) => {
    b.style.setProperty("--tx", `${Math.round(Math.random() * 240 - 120)}px`);
    b.style.setProperty("--ty", `${Math.round(-Math.random() * 160 - 20)}px`);
    b.style.setProperty("--tr", `${Math.round(Math.random() * 720 - 360)}deg`);
  });
  document.getElementById("scene-boom").classList.remove("hidden");
  document.getElementById("scene-cat").textContent = "🙀";
  document.querySelectorAll(".pile-tile").forEach((t) => (t.disabled = true));
  setTimeout(() => showRoundResult(false), 1300);
}

// Какие правила проверял кусочек — чтобы ошибка в «лице» не портила статистику «гармонии».
function partTags(slot, part) {
  const t = slot.tags;
  switch (part.slot) {
    case "person":
      return t.filter((x) => x.startsWith("p.") || ["question", "buffer", "imp"].includes(x));
    case "question":
      return t.filter((x) => x === "question");
    case "neg":
      return t.filter((x) => x === "neg");
    case "stem":
      return t.filter((x) => ["drop", "soften", "irregular"].includes(x));
    case "tense":
      return t.filter((x) => ["cons", "drop", "vowel", "irregular", "voiceless", "inf", "meli"].includes(x));
    case "plural":
      return t.filter((x) => x === "plural");
    case "poss":
      return t.filter((x) => x.startsWith("p.") || x === "buffer");
    case "gen":
      return t.filter((x) => x === "gen");
    case "acc":
      return t.filter((x) => ["acc", "buffer", "proper", "pronoun", "poss-acc", "n-buffer"].includes(x));
    case "with":
      return t.filter((x) => ["with", "buffer", "proper", "pronoun", "poss-with"].includes(x));
    case "exist":
      return t.filter((x) => ["exist", "var", "yok"].includes(x));
    case "li":
      return t.filter((x) => ["lı", "siz"].includes(x));
    case "case":
      return t.filter((x) => x.startsWith("c.") || ["voiceless", "buffer", "proper", "n-buffer"].includes(x));
    default:
      return [];
  }
}

function recordSentenceStats() {
  const cur = round.current;
  cur.gapIdx.forEach((ui) => {
    const slot = cur.units[ui].slot;
    if (!slot) return;
    recordRule(slot.topic, !slot.parts.some((p) => cur.failedParts.has(p)));
    const seen = new Set();
    slot.parts.forEach((part) => {
      partTags(slot, part).forEach((tag) => {
        if (seen.has(tag)) return;
        seen.add(tag);
        recordRule(tag, !cur.failedParts.has(part));
      });
    });
  });
}

// Фраза собрана — кирпич ложится в пирамиду.
function finishSentence() {
  recordSentenceStats();
  if (!round.current.mistake) round.clean++;
  const brick = round.bricks[round.index];
  if (brick) brick.classList.add("placed");
  round.index++;
  sfx("brick");
  updateSceneStatus();
  const item = round.current.item;
  const thisRound = round;
  // Пока ждём плашку, игрок мог уже уйти в другой раунд — тогда старую не показываем.
  setTimeout(() => round === thisRound && showGrammarDonePopup(item), 350);
}

// Та же плашка, что в квизе фраз (см. showPhraseMatchPopup) — целая фраза, озвучка,
// переход дальше сам через 2,5 сек или сразу тапом по фону.
function showGrammarDonePopup(item) {
  const popupEl = document.getElementById("match-popup");
  const card = popupEl.querySelector(".match-card");
  card.classList.add("no-icon");
  popupEl.querySelector(".match-tr").textContent = item.tr;
  popupEl.querySelector(".match-ru").textContent = item.ru;
  popupEl.classList.remove("hidden");
  clearTimeout(popupEl._hideTimer);

  let advanced = false;
  const advance = () => {
    if (advanced) return;
    advanced = true;
    popupEl.classList.add("hidden");
    card.classList.remove("no-icon");
    popupEl.removeEventListener("click", onBackgroundClick);
    if (document.body.dataset.screen !== "grammar-drill" || !round) return;
    if (round.index >= round.queue.length) rescueCat();
    else startSentence();
  };
  function onBackgroundClick(e) {
    if (e.target === popupEl) advance();
  }
  popupEl.addEventListener("click", onBackgroundClick);
  popupEl._hideTimer = setTimeout(advance, 2500);

  speak(item.tr);
}

// Пирамида достроена — Памук спрыгивает на вершину.
function rescueCat() {
  round.over = true;
  sfx("win");
  const gain = round.mistakes === 0 ? HINTS_PER_PERFECT : HINTS_PER_RESCUE;
  setHints(grammarHints + gain, gain);
  const cat = document.getElementById("scene-cat");
  cat.textContent = "😻";
  cat.classList.add("rescued");
  // Прыжок ровно на верхний кирпич — ширина сцены на разных телефонах разная.
  const top = round.bricks[round.bricks.length - 1];
  if (top) {
    const c = cat.getBoundingClientRect();
    const t = top.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (c.left + c.width / 2);
    const dy = t.top - c.bottom + 4;
    cat.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px) scale(1.3)`;
  }
  setTimeout(() => showRoundResult(true), 1100);
}

// Итог раунда. Спасла — звёзды по оставшимся трещинам, лучшая оценка запоминается,
// открывается следующая ступень. Взорвалась — «Начать заново».
function showRoundResult(saved) {
  const { topicId, level } = round;
  const levels = topicId === "review" ? [] : topicLevels(topicId);
  const nextTopic = GRAMMAR_TOPICS[GRAMMAR_TOPICS.findIndex((t) => t.id === topicId) + 1];
  const next = levels.find((l) => l.n === level.n + 1);
  let stars = 0;
  let unlockedNow = false;
  if (saved) {
    stars = round.mistakes === 0 ? 3 : round.mistakes <= level.mistakes / 2 ? 2 : 1;
    if (topicId !== "review") {
      const before = isLevelUnlocked(topicId, level.n + 1);
      grammarLevels[topicId] = grammarLevels[topicId] || {};
      grammarLevels[topicId][level.n] = Math.max(levelStars(topicId, level.n), stars);
      saveGrammarLevels();
      unlockedNow = !before && level.n < levels.length && isLevelUnlocked(topicId, level.n + 1);
    }
  }
  document.getElementById("grammar-round-title").textContent = saved ? "🐱 Памук спасена!" : "💥 Пирамида рухнула!";
  document.getElementById("grammar-round-stars").textContent = saved ? starsText(stars) : "🙀";
  document.getElementById("grammar-round-text").textContent = saved
    ? `Ошибок: ${round.mistakes}.` +
      (unlockedNow && next ? ` Открыта ступень «${next.title}» — Памук теперь ${next.where}!` : "") +
      (level.gate && nextTopic && isTopicUnlocked(nextTopic.id) ? ` А ещё открыта новая тема: «${nextTopic.title}»!` : "")
    : `Памук всё ещё ${level.where}. Собрано ${round.index} из ${round.queue.length}. Попробуй ещё раз!`;
  if(saved&&window.PhrasePurse){
    round.prizeRun??=window.PhrasePurse.stamp();
    document.getElementById("grammar-round-title").textContent="Harika! Pamuk kurtuldu!";
    document.getElementById("grammar-round-text").textContent="Памук спасена! "+document.getElementById("grammar-round-text").textContent+roundPrize(round.prizeRun);
  }
  const nextBtn = document.getElementById("grammar-round-next-btn");
  const canNext = saved && topicId !== "review" && next && isLevelUnlocked(topicId, next.n);
  nextBtn.classList.toggle("hidden", !canNext);
  nextBtn.onclick = () => canNext && startGrammarRound(topicId, next.n);
  const againBtn = document.getElementById("grammar-round-again-btn");
  againBtn.textContent = saved ? "Ещё раунд" : "Начать заново";
  againBtn.classList.toggle("secondary", saved);
  againBtn.onclick = () => startGrammarRound(topicId, level.n);
  document.getElementById("grammar-round-end").classList.remove("hidden");
  if (typeof dayBlockDone === "function") dayBlockDone("grammar");
}

function openMemoOverlay() {
  const cur = round && round.current;
  let topicId = round && round.topicId;
  if (topicId === "review" && cur) {
    const slotUnit = [...cur.gapIdx].map((i) => cur.units[i]).find((u) => u.slot);
    topicId = slotUnit ? slotUnit.slot.topic : GRAMMAR_TOPICS[0].id;
  }
  const topic = GRAMMAR_TOPICS.find((t) => t.id === topicId);
  if (!topic) return;
  fillMemo(document.getElementById("grammar-memo-overlay-body"), topic);
  document.getElementById("grammar-memo-overlay").classList.remove("hidden");
}

function initGrammarMode() {
  document.getElementById("mode-grammar-btn").addEventListener("click", () => {
    activateMode("grammar");
    renderGrammarCatalog();
    setScreen("grammar-catalog");
  });
  const backToCatalog = () => {
    renderGrammarCatalog();
    setScreen("grammar-catalog");
  };
  const leaveDrill = () => {
    const popupEl = document.getElementById("match-popup");
    clearTimeout(popupEl._hideTimer);
    popupEl.classList.add("hidden");
    document.getElementById("grammar-round-end").classList.add("hidden");
    const topicId = round && round.topicId;
    round = null;
    if (topicId && topicId !== "review") openGrammarTopic(topicId);
    else backToCatalog();
  };
  document.getElementById("grammar-topic-back-btn").addEventListener("click", backToCatalog);
  document.getElementById("grammar-topic-done-btn").addEventListener("click", backToCatalog);
  document.getElementById("grammar-topic-play-btn").addEventListener("click", () =>
    startGrammarRound(currentGrammarTopicId, nextToPlay(currentGrammarTopicId))
  );
  document.getElementById("grammar-back-btn").addEventListener("click", leaveDrill);
  document.getElementById("grammar-round-exit-btn").addEventListener("click", leaveDrill);
  document.getElementById("grammar-mute-btn").addEventListener("click", () => {
    muted = !muted;
    document.getElementById("grammar-mute-btn").textContent = muted ? "🔇" : "🔊";
    document.getElementById("mute-btn").textContent = muted ? "🔇" : "🔊";
    if (muted && "speechSynthesis" in window) speechSynthesis.cancel();
  });
  document.getElementById("grammar-memo-btn").addEventListener("click", openMemoOverlay);
  document.getElementById("grammar-hint-btn").addEventListener("click", useGrammarHint);
  setHints(grammarHints);
  const overlay = document.getElementById("grammar-memo-overlay");
  document.getElementById("grammar-memo-close-btn").addEventListener("click", () => overlay.classList.add("hidden"));
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) overlay.classList.add("hidden");
  });
}

initGrammarMode();
