// From assets/dialogues/puteshestvie.json via prepare.py
const talks = [
 {
  "id": "puteshestvie-leyla-adalar",
  "name": "Лейла",
  "turns": [
   [
    "b",
    "Olga, pazar günü Büyükada'ya gidelim mi? Yeğenim Efe de gelecek.",
    "Ольга, поедем в воскресенье на Бююкаду? Мой племянник Эфе тоже поедет."
   ],
   [
    "a",
    "Çok isterim! Hiç gitmedim. Buradan Büyükada'ya bir vapur var mı?",
    "Очень хочу! Я там ни разу не была. Отсюда до Бююкады есть пароход?"
   ],
   [
    "b",
    "Evet, Kadıköy'den var.",
    "Да, из Кадыкёя ходит."
   ],
   [
    "a",
    "Vapurlar ne sıklıkta kalkıyor?",
    "Как часто ходят пароходы?"
   ],
   [
    "b",
    "Saatte bir. Sen sabah erken kalkabilir misin?",
    "Раз в час. А ты можешь рано встать?"
   ],
   [
    "a",
    "Tabii! Yolculuk ne kadar sürüyor?",
    "Конечно! А сколько плыть?"
   ],
   [
    "b",
    "Bir buçuk saat. Vapurda çay içeriz, martılara simit veririz!",
    "Полтора часа. Выпьем чаю на пароходе, покормим чаек бубликами!"
   ],
   [
    "a",
    "Harika! Efe kaç yaşında?",
    "Здорово! А сколько лет Эфе?"
   ],
   [
    "b",
    "Yedi. Çok tatlı ama çok konuşuyor! Sen çocukları sever misin?",
    "Семь. Очень милый, но очень болтливый! А ты любишь детей?"
   ],
   [
    "a",
    "Çok severim! Ben de çok konuşuyorum. Nerede buluşalım?",
    "Очень люблю! Я тоже болтушка. Где встретимся?"
   ],
   [
    "b",
    "İskelede, dokuz buçukta.",
    "На пристани, в половине десятого."
   ],
   [
    "a",
    "Tamam, anlaştık!",
    "Хорошо, договорились!"
   ]
  ]
 },
 {
  "id": "puteshestvie-vapur-bilet",
  "name": "Недждет",
  "turns": [
   [
    "a",
    "Günaydın. Büyükada'ya iki vapur bileti rica ediyorum. Bir de çocuk var.",
    "Доброе утро. Два билета на пароход до Бююкады, пожалуйста. И ещё с нами ребёнок."
   ],
   [
    "b",
    "Çocuk kaç yaşında?",
    "Сколько лет ребёнку?"
   ],
   [
    "a",
    "Yedi. Çocuklar için özel bir fiyat var mı?",
    "Семь. У вас действует тариф для детей?"
   ],
   [
    "b",
    "Evet, çocuk bileti yarım fiyat.",
    "Да, детский билет за полцены."
   ],
   [
    "a",
    "Güzel. Bir sonraki vapur ne zaman kalkıyor?",
    "Хорошо. Во сколько идёт следующий пароход?"
   ],
   [
    "b",
    "On dakika sonra. Acele edin!",
    "Через десять минут. Поторопитесь!"
   ],
   [
    "a",
    "Tamam! Ne kadar?",
    "Хорошо! Сколько с меня?"
   ],
   [
    "b",
    "Toplam yüz yirmi lira.",
    "Всего сто двадцать лир."
   ],
   [
    "a",
    "Buyurun. Teşekkürler!",
    "Пожалуйста. Спасибо!"
   ],
   [
    "b",
    "İyi yolculuklar!",
    "Счастливого пути!"
   ]
  ]
 },
 {
  "id": "puteshestvie-vapurda",
  "name": "Гюлер",
  "turns": [
   [
    "a",
    "Affedersiniz, bu yer boş mu?",
    "Извините, это место свободно?"
   ],
   [
    "b",
    "Evet, boş. Buyurun, oturun.",
    "Да, свободно. Садитесь, пожалуйста."
   ],
   [
    "a",
    "Teşekkürler. Vapur Büyükada'da duruyor, değil mi?",
    "Спасибо. Пароход ведь останавливается на Бююкаде?"
   ],
   [
    "b",
    "Evet, son durak Büyükada. Siz ilk defa mı gidiyorsunuz?",
    "Да, последняя остановка — Бююкада. Вы туда в первый раз?"
   ],
   [
    "a",
    "Evet, ilk defa. Siz adada mı yaşıyorsunuz?",
    "Да, в первый раз. А вы живёте на острове?"
   ],
   [
    "b",
    "Evet, Heybeliada'da. Her gün vapurla işe gidiyorum. Siz nerelisiniz?",
    "Да, на Хейбелиаде. Каждый день езжу на пароходе на работу. А вы откуда?"
   ],
   [
    "a",
    "Rusum. Bir yıldır İstanbul'da yaşıyorum.",
    "Я русская. Уже год живу в Стамбуле."
   ],
   [
    "b",
    "Hoş geldiniz! Büyükada'da bisiklete binin, çok güzel.",
    "Добро пожаловать! Покатайтесь на Бююкаде на велосипеде, это чудесно."
   ],
   [
    "a",
    "İyi fikir, teşekkürler!",
    "Хорошая идея, спасибо!"
   ],
   [
    "b",
    "Heybeliada'ya geldik, ben iniyorum. Affedersiniz, geçebilir miyim?",
    "Мы на Хейбелиаде, я выхожу. Извините, можно пройти?"
   ],
   [
    "a",
    "Tabii, buyurun. İyi günler!",
    "Конечно, проходите. Всего доброго!"
   ],
   [
    "b",
    "Size de iyi günler!",
    "И вам всего доброго!"
   ]
  ]
 }
];
