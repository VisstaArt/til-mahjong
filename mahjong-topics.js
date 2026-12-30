// Названия из словаря служат ключами. Порядок слов в JSON не важен.
const MahjongTopics = (() => {
  const groups = {
  "fruits": {
    "Ягоды": "ahududu|böğürtlen|frambuaz|yaban mersini|çilek|üzüm|üzümsü|bektaşı üzümü|dut|frenk üzümü",
    "Садовые фрукты": "armut|elma|erik|incir|kayısı|nar|persimmon|trabzon hurması|vişne|şeftali|ayva|kiraz",
    "Цитрусовые": "limon|mandalina|portakal",
    "Тропические фрукты": "ananas|avokado|feijoa|hindistan cevizi|kivi|mango|muz",
    "Арбуз и дыня": "karpuz|kavun"
  },
  "vegetables": {
    "Корнеплоды и клубни": "havuç|kereviz|pancar|patates|turp|şalgam",
    "Капуста": "beyaz lahana|brokoli|karnabahar|kırmızı lahana|lahana",
    "Листья и зелень": "dereotu|flat|marul|roka|ıspanak|ispanak|semizotu",
    "Перец и помидоры": "acı biber|biber|domates|tatlı biber|yeşil biber",
    "Тыквы и огурцы": "balkabağı|kabak|salatalık|sakız kabağı",
    "Бобовые": "bezelye|fasulye|çalı fasulye|mercimek|taze fasulye",
    "Лук и чеснок": "pırasa|sarımsak|soğan",
    "Овощные блюда": "havuç salatası|domates salatası|kapuska|patates salatası",
    "Овощи и грибы": "bamya|enginar|kuşkonmaz|mantar|patlıcan"
  },
  "animals": {
    "Домашние питомцы": "evcil hayvan|guinea pig|hamster|kedi|kedi yavrusu|köpek|tavşan|köpek yavrusu|Japon balığı|çinçilla|evcil gelincik",
    "На ферме": "boğa|dana|koyun|koç|sürü|at|inek|keçi|kuzu|eşek|deve|tay|oğlak|alpaka|evcil domuz|domuz yavrusu|midilli|katır|lama|kısrak|aygır|teke|öküz",
    "Дикие животные леса": "geyik|karaca|kirpi|kunduz|porsuk|rakun|sincap|sıçan|vaşak|yaban domuzu|yaban tavşanı|ayı|kurt|tilki|fare|köstebek|yarasa|su samuru|gelincik|sığın|boz ayı|çizgili sincap|sansar|uçan sincap",
    "Саванна и джунгли": "antilop|bufalo|fil|gergedan|goril|hipopotam|kaplan|leopar|maymun|panda|sırtlan|zebra|zürafa|çakal|çita|şempanze|aslan|oklu kirpi|panter|surikat|orangutan|lemur|jaguar|ceylan|babun|firavun faresi|gnu|tapir",
    "Рыбы": "balık|denizatı|köpek balığı|kılıç balığı|ton balığı|vatoz|sardalya|hamsi|levrek|çipura|somon|alabalık|sazan|uskumru|kalkan|yılan balığı|Japon balığı|palyaço balığı|balon balığı|çekiç balığı|balina köpek balığı|büyük beyaz köpek balığı|manta vatozu|uçan balık|turna balığı|yayın balığı|tatlı su levreği|mersin balığı|pirana|ringa balığı|morina|barbunya balığı|palamut|kefal|müren|sudak|havuz balığı|çapak balığı|kızılgöz|pisi balığı|istavrit|lüfer|mezgit|lepistes|koi balığı",
    "Морские млекопитающие": "balina|fok|mors|yunus|kürk foku|deniz aslanı|katil balina|mavi balina|ispermeçet balinası|deniz samuru|beyaz balina|deniz fili|narval|manati",
    "Морские беспозвоночные": "ahtapot|deniz salyangozu|deniz yıldızı|denizanası|istiridye|mercan|midye|mürekkep balığı|yengeç|karides|istakoz|denizkestanesi|kalamar|deniz süngeri|deniz tarağı|denizşakayığı",
    "Рептилии и амфибии": "kaplumbağa|kertenkele|kurbağa|timsah|yılan|deniz kaplumbağası|bukalemun|iguana|kobra|semender|iribaş|piton|engerek|boa yılanı|su yılanı|kara kurbağası",
    "Домашние птицы": "hindi|horoz|kaz|tavuk|ördek|civciv|ördek yavrusu|beç tavuğu|kaz yavrusu",
    "Дикие птицы": "devekuşu|güvercin|leylek|penguen|yaban ördeği|keklik|bıldırcın|sülün",
    "Мир животных": "akrep|salyangoz|hayvan",
    "Север и горы": "kutup ayısı|ren geyiği|dağ keçisi|kar leoparı|kutup tilkisi|sığın|misk öküzü|boz ayı|kutup tavşanı|yak|dağ sıçanı",
    "Рыба на рынке": "hamsi|levrek|çipura|somon|alabalık|sazan|uskumru|kalkan|yılan balığı|sardalya|ton balığı|ringa balığı|morina|barbunya balığı|palamut|kefal|pisi balığı|istavrit|lüfer|mezgit",
    "Многоножки и черви": "kırkayak|çıyan|solucan",
    "Животные Австралии": "kanguru|koala|vombat|Tasmanya canavarı|ornitorenk|ekidne|emu|kakadu|muhabbet kuşu|sultan papağanı|siyah kuğu",
    "Животные Америки": "tembel hayvan|karıncayiyen|bizon|alpaka|opossum|puma|jaguar|kapibara|kokarca|tatu|tapir|lama|çizgili sincap|boa yılanı|ara papağanı|rakun|kunduz|sinek kuşu|tukan",
    "Детёныши": "tay|oğlak|köpek yavrusu|civciv|ördek yavrusu|dana|kuzu|kedi yavrusu|kaz yavrusu|domuz yavrusu",
    "Породы собак": "köpek|köpek yavrusu|Alman kurdu|kangal|kaniş|daksund|Sibirya kurdu|Labrador retriever|Dalmaçyalı köpek",
    "Кошки": "kedi|kedi yavrusu|Siyam kedisi|İran kedisi|Ankara kedisi|Van kedisi",
    "Животные Африки": "aslan|fil|zürafa|gergedan|hipopotam|zebra|bufalo|antilop|leopar|çita|sırtlan|çakal|goril|şempanze|devekuşu|timsah|surikat|lemur|ceylan|babun|firavun faresi|çöl tilkisi|gnu|jako papağanı|cennet papağanı",
    "Животные Азии": "kaplan|panda|kar leoparı|orangutan|fil|gergedan|dağ keçisi|deve|tavus kuşu|kızıl panda|yak|makak|piton|kobra|yeşil papağan",
    "Сумчатые": "kanguru|koala|vombat|Tasmanya canavarı|opossum",
    "Арктика": "kutup ayısı|ren geyiği|mors|fok|kutup tilkisi|misk öküzü|kutup tavşanı|beyaz balina|narval|kar baykuşu",
    "Антарктика и южные моря": "penguen|fok|balina|kürk foku|katil balina|mavi balina|albatros|deniz fili|imparator penguen",
    "Дикие кошки": "aslan|kaplan|leopar|çita|vaşak|panter|kar leoparı|puma|jaguar",
    "Грызуны": "sincap|fare|sıçan|kunduz|hamster|guinea pig|oklu kirpi|kapibara|uçan sincap|çinçilla|dağ sıçanı|çizgili sincap",
    "Приматы": "maymun|goril|orangutan|şempanze|lemur|babun|makak",
    "Речные и озёрные рыбы": "sazan|alabalık|yılan balığı|turna balığı|yayın balığı|tatlı su levreği|mersin balığı|pirana|sudak|havuz balığı|çapak balığı|kızılgöz",
    "Морские рыбы": "kılıç balığı|ton balığı|sardalya|hamsi|levrek|çipura|uskumru|kalkan|palyaço balığı|balon balığı|denizatı|uçan balık|ringa balığı|morina|barbunya balığı|palamut|kefal|müren|pisi balığı|istavrit|lüfer|mezgit|köpek balığı|vatoz|çekiç balığı|balina köpek balığı|büyük beyaz köpek balığı|manta vatozu",
    "Акулы и скаты": "köpek balığı|vatoz|çekiç balığı|balina köpek balığı|büyük beyaz köpek balığı|manta vatozu",
    "Аквариумные рыбы": "Japon balığı|palyaço balığı|balon balığı|lepistes|koi balığı",
    "Ракообразные": "yengeç|karides|istakoz|kerevit",
    "Животные Европы": "geyik|karaca|kirpi|kunduz|porsuk|sincap|vaşak|yaban domuzu|yaban tavşanı|ayı|kurt|tilki|köstebek|su samuru|gelincik|sığın|boz ayı|dağ sıçanı|sansar"
  },
  "birds": {
    "Певчие и лесные птицы": "ardıç kuşu|ağaçkakan|bülbül|kanarya|karga|serçe|kuş|kırlangıç|saksağan|kızılgerdan|saka|kuzgun|ibibik|ispinoz|şakrak kuşu|tarla kuşu|baştankara|sığırcık|guguk kuşu|alakarga|karatavuk|kuyruksallayan|kumru|ebabil",
    "Хищные птицы и совы": "baykuş|baykuşcuk|doğan|kartal|şahin|akbaba|puhu|atmaca|çaylak|kar baykuşu",
    "Птицы у воды": "flamingo|martı|kaz|leylek|penguen|ördek|yaban ördeği|kuğu|pelikan|balıkçıl|turna|yalıçapkını|ördek yavrusu|karabatak|albatros|deniz papağanı|kaz yavrusu|siyah kuğu|saz tavuğu|imparator penguen",
    "Экзотические птицы": "papağan|tukan|devekuşu|tavus kuşu|muhabbet kuşu|kakadu|sinek kuşu|ara papağanı|jako papağanı|sultan papağanı|cennet papağanı|yeşil papağan|arı kuşu|emu|kivi kuşu",
    "Домашние птицы": "güvercin|hindi|horoz|kaz|tavuk|ördek|muhabbet kuşu|civciv|ördek yavrusu|beç tavuğu|kaz yavrusu",
    "Полевые птицы": "keklik|bıldırcın|sülün|tarla kuşu|kuyruksallayan|arı kuşu",
    "Попугаи": "papağan|muhabbet kuşu|kakadu|ara papağanı|jako papağanı|sultan papağanı|cennet papağanı|yeşil papağan",
    "В городе и в парке": "serçe|karga|güvercin|saksağan|kırlangıç|martı|baştankara|sığırcık|karatavuk|kumru|ebabil|kaya güvercini",
    "Нелетающие птицы": "devekuşu|penguen|emu|kivi kuşu|imparator penguen"
  },
  "insects": {
    "В саду и на лугу": "arı|ateş böceği|böcek|karınca|uğur böceği|yusufçuk|çekirge|peygamberdevesi|ağustos böceği|cırcır böceği|geyik böceği|mayıs böceği|yaprak biti|bal arısı|marangoz arısı|orman karıncası|gergedan böceği|patates böceği|kabuk böceği|bok böceği|teke böceği|kulağakaçan|danaburnu|yeşil kokarca|kırlangıçkuyruk|lahana kelebeği|kral kelebeği|gece kelebeği",
    "Бабочки и шелкопряды": "ipek böceği|kelebek|tırtıl|güve|kırlangıçkuyruk|lahana kelebeği|kral kelebeği|gece kelebeği|ipek kozası|pupa",
    "Мухи и паразиты": "bit|pire|sinek|sivrisinek|tahta kurusu|meyve sineği|at sineği",
    "Паукообразные": "örümcek|akrep|kene|tarantula|örümcek ağı",
    "Пчёлы и осы": "eşek arısı|bombus arısı|arı|bal arısı|kraliçe arı|marangoz arısı|bal peteği|arı kovanı",
    "Домашние вредители": "güve|hamam böceği|tahta kurusu|sinek|termit|gümüş böceği|meyve sineği",
    "Жуки": "böcek|uğur böceği|ateş böceği|geyik böceği|mayıs böceği|gergedan böceği|patates böceği|kabuk böceği|bok böceği|teke böceği",
    "Муравьи и термиты": "karınca|orman karıncası|karınca yuvası|termit",
    "Вредители сада и огорода": "yaprak biti|mayıs böceği|patates böceği|kabuk böceği|kulağakaçan|danaburnu|yeşil kokarca|lahana kelebeği",
    "Как растут насекомые": "larva|pupa|ipek kozası|tırtıl|ipek böceği|kelebek"
  },
  "plants": {
    "Деревья": "akçaağaç|huş ağacı|meşe|söğüt|çam ağacı|çınar|ağaç|palmiye|ladin|köknar|sedir ağacı|servi|kavak|ıhlamur ağacı|kayın|dişbudak|karaağaç|akasya|okaliptüs|mimoza|defne ağacı|at kestanesi|elma ağacı|armut ağacı|kiraz ağacı|erik ağacı|kayısı ağacı|zeytin ağacı|limon ağacı|portakal ağacı|incir ağacı|ceviz ağacı",
    "Кустарники": "çalı|ardıç|leylak|yasemin|ortanca|zakkum|begonvil|açelya|kamelya|şimşir|alıç|kuşburnu|mürver|hanımeli|funda|forsitya|kadıntuzluğu|gül|lavanta|biberiye",
    "Цветы": "ayçiçeği|gül|karanfil|lale|menekşe|orkide|papatya|zambak|çiçek|şakayık|nergis|sümbül|süsen|glayöl|kasımpatı|yıldız çiçeği|gerbera|petunya|begonya|gelincik çiçeği|peygamber çiçeği|kardelen|inci çiçeği|unutmabeni|hercai menekşe|çuha çiçeği|kadife çiçeği|çan çiçeği|çiğdem|nilüfer|lotus|anemon|frezya|aslanağzı|karahindiba|yonca",
    "Травы": "ot|karahindiba|ısırgan otu|yonca|sinir otu|kuzukulağı|adaçayı|melisa|flat|tarhun|civanperçemi|eğrelti otu|saz|bambu|sarı kantaron|kamış|biberiye|fesleğen|lavanta|nane|dereotu|roka|maydanoz|kişniş|kekik",
    "Комнатные растения": "kaktüs|sarmaşık|sukulent|orkide|menekşe|begonya|aloe vera|devetabanı|paşa kılıcı|kauçuk bitkisi|benjamin çiçeği|barış çiçeği|flamingo çiçeği|kurdele çiçeği|para çiçeği|aşk merdiveni|sardunya|siklamen|yılbaşı çiçeği|Afrika menekşesi|difenbahya|eğrelti otu",
    "Ароматные травы": "biberiye|fesleğen|lavanta|nane|dereotu|roka|adaçayı|melisa|flat|tarhun|maydanoz|kişniş|kekik",
    "Строение растения": "bitki|diken|gövde|kök|tomurcuk|çiçek yaprağı|dal|tohum|yaprak|kozalak|meşe palamudu",
    "Хвойные": "çam ağacı|ladin|köknar|sedir ağacı|servi|ardıç",
    "Лиственные деревья": "akçaağaç|huş ağacı|meşe|söğüt|çınar|kavak|ıhlamur ağacı|kayın|dişbudak|karaağaç|akasya|okaliptüs|mimoza|defne ağacı|at kestanesi",
    "Плодовые деревья": "elma ağacı|armut ağacı|kiraz ağacı|erik ağacı|kayısı ağacı|zeytin ağacı|limon ağacı|portakal ağacı|incir ağacı|ceviz ağacı",
    "Садовые цветы": "gül|karanfil|lale|zambak|ayçiçeği|şakayık|nergis|sümbül|süsen|glayöl|kasımpatı|yıldız çiçeği|gerbera|petunya|begonya|hercai menekşe|çuha çiçeği|kadife çiçeği|çiğdem|anemon|frezya|aslanağzı",
    "Полевые и лесные цветы": "papatya|menekşe|karahindiba|yonca|civanperçemi|gelincik çiçeği|peygamber çiçeği|kardelen|inci çiçeği|unutmabeni|çan çiçeği|sarı kantaron",
    "У воды": "söğüt|nilüfer|lotus|saz|kamış",
    "Злаки": "buğday|arpa|yulaf|çavdar|mısır|bambu|kamış",
    "Как растёт растение": "tohum|kök|gövde|dal|yaprak|tomurcuk|çiçek|fidan|filiz",
    "Средиземноморский сад": "palmiye|lavanta|biberiye|servi|okaliptüs|mimoza|defne ağacı|zeytin ağacı|limon ağacı|portakal ağacı|incir ağacı|yasemin|zakkum|begonvil"
  },
  "colors": {
    "Основные цвета": "beyaz|kırmızı|mavi|mor|pembe|sarı|siyah|turuncu|yeşil",
    "Оттенки": "açık mavi|gri|kahverengi|koyu yeşil|bej|turkuvaz|portakal rengi|açık mor|kara",
    "Золото и серебро": "altın|altın rengi|gümüş rengi",
    "Рисование": "boya|karton|renk"
  },
  "numbers": {
    "От нуля до десяти": "altı|beş|bir|dokuz|dört|iki|on|sekiz|sıfır|yedi|üç",
    "Десятки и большие числа": "altmış|bin|doksan|elli|kırk|milyon|otuz|seksen|yetmiş|yirmi|yüz",
    "Порядковые числа": "altıncı|beşinci|birinci|dokuzuncu|dördüncü|ikinci|onuncu|sekizinci|yedinci|üçüncü",
    "Количество и сравнение": "bir çok|biraz|bütün|daha az|daha fazla|fazla|kaç|kaçıncı|sırada olmak|biri",
    "Меры и упаковки": "bir tutam|gram|litre|paket|tane"
  },
  "clothing": {
    "Повседневная одежда": "atlet|bluz|etek|gömlek|hırka|kazak|kot|kıyafet|pantalon|pantolon|sweatshirt|tişört|tunik|şort|kot, blucin|yelek",
    "Платья и костюмы": "elbise|elbiseyi|takım|takım elbise|gece elbisesi|tayyör|erkek elbisesi",
    "Верхняя одежда": "ceket|kaban|mont|pelerin|yağmurluk|anorak|manto, palto|spor ceket",
    "Спорт и пляж": "eşofman|tayt|bone|mayo|erkek mayosu",
    "Обувь": "ayakkabı|bot|sandalet|spor ayakkabı|terlik|çizme|tenis ayakkabısı|ayakkabı düz ökçeli|ökçeli|kösele tabanlı|kauçuk tabanlı",
    "Бельё и одежда для дома": "boxer|fanila|iç çamaşırı|külot|sütyen|çarşaf|önlük|erkek külotu|sabahlık|sutyen|bayan külotu|korse|gecelik|pijama",
    "Носки и колготки": "çorap|çorap (kadın)|uzun çorap|külotlu çorap|erkek çorabı",
    "Шарфы и головные уборы": "atkı|bere|fular|kubbe|saç bandı|şapka|kasket",
    "Украшения": "bileklik|kolye|küpe|taç|yüzük",
    "Сумки и аксессуары": "gözlük|kemer|kravat|maske|sırt çantası|çanta|el çantası",
    "Ткани и материалы": "deri|ipek|kadife|keten|pamuk|yün|süet (materyal)|deri (materyal)|kauçuk (materyal)|kumaş (materyal)|patiska|fitilli kadife|gabardin|blucin kumaşı|süet|dantel|havlu kumaş|poplin|saten|pamuklu|şifon",
    "Детали и примерка": "cep|düğme|fermuar|giyinmek|numara|soyunmak|toka"
  },
  "verbs": {
    "Действия с предметами": "almak|atmak|açmak|açılmak|bağlamak|bırakmak|dokunmak|doldurmak|itmek|kapanmak|kapatmak|kesmek|koymak|kullanmak|kırmak|paket yapmak|saklamak|sarmak|taşımak|toplamak|tutmak|vurmak|yakalamak|yapmak|çevirmek|çıkarmak|vermek|getirmek|götürmek",
    "Чувства и эмоции": "ağlamak|beğenmek|gülümsemek|hayal etmek|heyecanlanmak|hoşlanmak|korkmak|kırılmak|kızmak|merak etmek|meraklanmak|nefret etmek|pişman olmak|rahatlamak|sevinmek|utanmak|özlemek|üzülmek|şaşırmak|bağışlamak|gülmek|hissetmek|kayıtsız kalmak|mutlu olmak|sevmek|güvenmek|istemek",
    "Движение": "alçalmak|dolaşmak|durmak|dönmek|düşmek|gelmek|gezinmek|gezmek|geçmek|girmek|gitmek|hareket etmek|hızlanmak|ilerlemek|koşmak|sıçramak|uçmak|yaklaşmak|yavaşlamak|yükselmek|yürümek|çıkmak",
    "Мысли и память": "alışmak|anlamak|araştırmak|belirlemek|bilmek|denemek|dilemek|düşünmek|ezberlemek|hatırlatmak|inanmak|incelemek|karar vermek|karşılaştırmak|planlamak|hatırlamak|unutmak|seçmek|çözmek|bulmak",
    "Органы чувств": "bakmak|dinlemek|duymak|görmek|görünmek|izlemek|işitmek|koklamak|kokmak|seyretmek|tadına bakmak|tatmak|temas etmek",
    "Разговор и вопросы": "anlatmak|aramak|açıklamak|bahsetmek|bağırmak|cevap vermek|demek|demiş|eleştirmek|fısıldamak|gevelemek|göstermek|konuşmak|sohbet etmek|sormak|susmak|söylemek|tartışmak|yalan söylemek|çağırmak",
    "Общение и отношения": "boşanmak|buluşmak|davet etmek|davranmak|dürüst olmak|izin vermek|kabul etmek|katılmak|okşamak|paylaşmak|sarılmak|söz vermek|takdir etmek|tanışmak|teşekkür etmek|öpmek|öpüşmek|övmek|özür dilemek|şaka yapmak|şakalamak|şakalar yapmak|şükretmek|destek olmak|karşılamak|yardım etmek|anlaşmak|evlenmek|kavga etmek|yardım almak",
    "Утро и уход за собой": "banyo yapmak|dinlenmek|diş fırçalamak|duş almak|giymek|kalkmak|kaşımak|kurulanmak|oturmak|tıraş olmak|uyanmak|uyumak|yatmak|yıkanmak|giyinmek|soyunmak",
    "Домашние дела": "arıtmak|boyamak|düzenlemek|fırçalamak|kirletmek|onarmak|ovmek|silmek|söndürmek|süslemek|temizlemek|yakmak|yıkamak|çamaşır asmak|çamaşır yıkamak|ütülemek",
    "На кухне": "bekletmek|doğramak|ezmek|fırınlamak|hazırlamak|haşlamak|karıştırmak|kaynatmak|kızartmak|pişirmek|rendelemek|sotelemek|soymak|süzmek|sıkmak|çırpmak|ısıtmak|çay demlemek",
    "Еда и питьё": "beslemek|beslenmek|kahvaltı yapmak|servis etmek|susamak|yalamak|yalanmak|yemek|içmek|yemek yemek",
    "Учёба и работа": "dosyalamak|düzeltmek|eşleştirmek|hesaplamak|imzalamak|işaretlemek|kopyalamak|not almak|okumak|sergilemek|sıralamak|tekrar etmek|yazdırmak|yazmak|çalışmak|çizmek|öğrenmek|Okumak",
    "В дороге": "araba park etmek|binmek|dönüş yapmak|geç kalmak|indirmek|inmek|kalmak|kaybolmak|seyahat etmek|sinyal vermek|sürmek|varmak|yolculuk yapmak|yolda kalmak|yüklemek|Yolculuk etmek|araba kiralamak|yolda olmak",
    "Покупки и деньги": "borçlanmak|para yatırmak|para çekmek|satmak|satın almak|ödemek|alışveriş yapmak",
    "Спорт и увлечения": "dans etmek|eğlenmek|kazanmak|oynamak|spor yapmak|sörf yapmak|yüzmek|şarkı söylemek|basketbol oynamak|bisiklet sürmek|vücut geliştirmek|yarışmak|Futbol oynamak|kaybetmek",
    "Здоровье и жизнь": "ağrımak|doğmak|rahatsız olmak|tedavi etmek|yorulmak|ölmek|ısınılmak|yaşamak|sakatlanmak",
    "Природа и животные": "cıvıldamak|dinmek|yansımak|ötmek|donmak|yağmak",
    "Изменения": "artmak|azalmak|büyümek|dağılmak|değişmek|değiştirmek|genişlemek|eksilmek",
    "Цели и результат": "başarmak|başlamak|beklemek|bitirmek|korumak|olmak|sağlamak|tamamlamak|önlemek|bitmek|gerekmek",
    "Конфликты и опасность": "saldırmak|çalmak|öldürmek",
    "Кулинарные термины": "süzme|tadım"
  },
  "directions": {
    "Стороны света": "batı|doğu|güney|güneybatı|güneydoğu|kuzey|kuzeybatı|kuzeydoğu|pusula",
    "Направление движения": "arka|aşağı|düz|dışarı|içeri|sağ|sağa|sol|sola|yolda olmak|yukarı|yön|ön",
    "Положение предметов": "alt|altında|arasında|iç|içinde|karşı|karşısında|karşısındaki|peşinde|yan|yanında|yüzünde|üst|üstünde|üzerine|dışında",
    "Где и куда": "burada|nerede|nereden|nereye|orada|oraya|uzak|yer",
    "Предлоги": "hakkında|yerine"
  },
  "nature": {
    "Небо и свет": "ay|bulut|gök|gökkuşağı|gökyüzü|gölgen|güneş|yıldız|ışık",
    "Погода": "bulutlu|buz|damla|donmak|gök gürültüsü|güneşli|hava|kar|karlı|rüzgar|rüzgarlı|sağanak yağmur|sis|sisli|soğuk|yağmak|yağmur|yağmurlu|şimşek|don",
    "Стихия и катаклизмы": "deprem|fırtına|gayzer|heyelan|hortum|kasırga|kuraklık|sel|yanardağ",
    "Времена года": "güz|ilkbahar|kış|mevsim|sonbahar|yaz",
    "Море и побережье": "ada|dalga|deniz|kum|okyanus|plaj|sahil",
    "Реки и озёра": "nehir|ırmak|şelale|göl",
    "Ландшафт": "dağ|ormanlık|tarla|toprak|vadi|çöl|kır|orman",
    "Растительный мир": "ağaç|dal|palmiye|tohum|yaprak|zeytinlik|çalı|çim|çimen|ot",
    "Природа и жизнь": "doğa|hayat|leş|çevre"
  },
  "home": {
    "Дом и комнаты": "apartman|balkon|duvar|dış kapı|ev|kapı|koridor|merdiven|oda|oturma odası|pencere|tavan|yatak odası|zemin|çatı",
    "Мебель": "kanepe|komodin|masa|sandalye|sehpa|yatak|yatak başlığı",
    "Интерьер и техника": "abajur|halı|kapak|kilim|klima|lamba|perde|tablo|vazo|ütü",
    "Постель и текстиль": "battaniye|nevresim|yastık kılıfı|yatak takımı|yatak örtüsü|yorgan|şilte",
    "Удобства в номере": "Balkonlu|Banyolu|Denize bakan|Duşlu|Isıtmalı|İki kişilik yataklı|İki yataklı|Sıcak sulu|Telefonlu|Televizyonlu"
  },
  "kitchen": {
    "Посуда": "bardak|kase|kupa|sahan|tabak|tava|tencere|termos|şişe|sürahi|yarım şişe|fincan tabağı|fincan",
    "Столовые приборы": "bıçak|kaşık|çatal|kürdan",
    "Кухонная техника": "blender|bulaşık makinesi|buzdolabı|davlumbaz|dondurucu|fırın|mikrodalga|mutfak tartısı|su ısıtıcısı",
    "Инструменты повара": "folyo|fırın eldiveni|fırın tepsisi|kepçe|kesme tahtası|kevgir|rende|saklama kabı|spatula|süzgeç|tahta|çırpıcı|ölçü kabı",
    "Сервировка": "masa örtüsü|peçete|peçetelik|runner|kül tablası",
    "Обустройство кухни": "lavabo|mutfak|raf|tezgâh|çekmece",
    "Продукты": "hardal|sarmısak|küçük ekmek"
  },
  "bathroom": {
    "Ванная и сантехника": "ayna|banyo|duş|duş perdesi|duşakabin|küvet|musluk|paspas|rezervuar|tartı|çöp kovası",
    "Личный уход": "bornoz|diş macunu|havlu|sabun|sünger|tuvalet kağıdı|tıraş bıçağı|şampuan|diş fırçası|aseton|manikür takımı (pilo)",
    "Стирка": "deterjan|leke çıkarıcı|yumuşatıcı|çamaşır makinesi|çamaşır sepeti"
  },
  "professions": {
    "Медицина": "diş hekimi|doktor|eczacı|hemşire|veteriner|psikolog|çocuk doktoru|dahiliyeci|göz doktoru|jinekolog",
    "Образование и наука": "kütüphaneci|tercüman|çevirmen|öğretmen|arkeolog|bilim adamı",
    "Культура и медиа": "aktris|aktör|dansçı|gazeteci|grafik tasarımcı|oyuncu|sanatçı|şarkıcı|dekoratör|manken|müzisyen|kameraman|yazar|şair|heykeltıraş|fotoğrafçı",
    "Закон и безопасность": "avukat|cankurtaran|güvenlik görevlisi|hâkim|itfaiyeci|polis|asker|noter|politikacı|papaz",
    "Торговля и бизнес": "bankacı|danışman|emlakçı|iş insanı|katip|muhasebeci|müdür|pazarlamacı|kasiyer|reklamcı|sigortacı|banka memuru|iş adamı, iş kadını",
    "Техника и строительство": "marangoz|mimar|mühendis|müteahhit|tamirci|yazılımcı|programcı|işçi|teknisyen",
    "Ремесло и услуги": "florist|hademe|kuaför|kuyumcu|terzi|berber|çiçekçi|santral memuru|kapıcı",
    "Транспорт и путешествия": "kaptan|pilot|postacı|rehber|şoför|denizci|hamal",
    "Кафе и отель": "aşçı|barmen|fırıncı|garson|şef|resepsiyon görevlisi|oda temizlikçisi|kadın garson|komi",
    "Сельское хозяйство и промыслы": "avcı|balıkçı|çiftçi",
    "Работа и занятость": "deneyim|iş yeri|maaş|yetenek|çalışma saati|ev hanımı|emekli"
  },
  "transport": {
    "Наземный транспорт": "araba|bisiklet|motosiklet|metro|otobüs|taksi|tramvay|tren|minibüs|dolmuş|troleybüs|metrobüs|çift katlı otobüs|okul servisi|şehirler arası otobüs|arazi aracı|pikap|üstü açık araba|elektrikli araba|yarış arabası|limuzin|motokaravan|çekme karavan|kamyon|kamyonet|tır|panelvan|römork|elektrikli skuter|moped|üç tekerlekli bisiklet|dağ bisikleti|kaykay|hızlı tren|banliyö treni|yük treni|buharlı lokomotif|vagon|teleferik|füniküler|at arabası|fayton|kar motosikleti",
    "Воздушный транспорт": "uçak|helikopter|yolcu uçağı|kargo uçağı|pervaneli uçak|deniz uçağı|planör|sıcak hava balonu|zeplin|drone|yamaç paraşütü|paraşüt|özel jet|ambulans helikopter|yangın söndürme uçağı|çift kanatlı uçak",
    "Водный транспорт": "tekne|Araba vapuru|Vapur|Cankurtaran sandalı|Deniz otobüsü|gemi|yat|yelkenli|sandal|sürat teknesi|balıkçı teknesi|hava yastıklı tekne|deniz kanosu|şişme bot|sahil güvenlik botu|deniz bisikleti|katamaran|sal|gondol|denizaltı|buzkıran|kruvaziyer gemisi|konteyner gemisi|petrol tankeri|römorkör|mavna|jetski|kano",
    "Спецтехника": "itfaiye aracı|polis arabası|çöp kamyonu|yol süpürme aracı|kar küreme aracı|ekskavatör|buldozer|damperli kamyon|beton mikseri|yol silindiri|vinç|mobil vinç|forklift|tekerlekli yükleyici|greyder|asfalt serme makinesi|beton pompası|kazıcı yükleyici|sepetli vinç|paletli vinç|traktör|biçerdöver|balya makinesi|ilaçlama makinesi|çim biçme makinesi|su tankeri|yakıt tankeri|frigorifik kamyon|para nakil aracı|araç taşıyıcı|çekici|ambulans",
    "В дороге по Турции": "minibüs|dolmuş|metrobüs|şehirler arası otobüs|hızlı tren|banliyö treni|teleferik|füniküler|Vapur|Deniz otobüsü|tramvay|metro|taksi|bilet",
    "Городской транспорт": "metro|otobüs|taksi|tramvay|durak|otobüs durağı|minibüs|dolmuş|troleybüs|metrobüs|çift katlı otobüs|okul servisi|banliyö treni|teleferik|füniküler|Vapur",
    "Автобусы и маршрутки": "otobüs|minibüs|dolmuş|troleybüs|metrobüs|çift katlı otobüs|okul servisi|şehirler arası otobüs|otobüs durağı",
    "Личный транспорт": "araba|bisiklet|motosiklet|arazi aracı|pikap|üstü açık araba|elektrikli araba|limuzin|motokaravan|çekme karavan|elektrikli skuter|moped|üç tekerlekli bisiklet|dağ bisikleti|kaykay|kar motosikleti",
    "Виды автомобилей": "araba|taksi|arazi aracı|pikap|üstü açık araba|elektrikli araba|yarış arabası|limuzin|motokaravan",
    "Велосипеды, самокаты и ролики": "bisiklet|elektrikli skuter|üç tekerlekli bisiklet|dağ bisikleti|kaykay|paten|kask|Bisiklet yolu",
    "Грузовики и прицепы": "pikap|çekme karavan|kamyon|kamyonet|tır|panelvan|römork|damperli kamyon|su tankeri|yakıt tankeri|frigorifik kamyon|araç taşıyıcı",
    "Поезда и станции": "istasyon|tren|birinci mevki|turist mevki|hızlı tren|banliyö treni|yük treni|buharlı lokomotif|vagon|füniküler|bilet gişesi|bilet",
    "Самолёты и аэропорт": "biniş kartı|havalimanı|iniş|kalkış|uçak|uçuş|yolcu uçağı|kargo uçağı|pervaneli uçak|deniz uçağı|özel jet|yangın söndürme uçağı|çift kanatlı uçak",
    "Малая авиация и полёты": "helikopter|pervaneli uçak|deniz uçağı|planör|sıcak hava balonu|zeplin|drone|yamaç paraşütü|paraşüt|çift kanatlı uçak",
    "Корабли и паромы": "gemi|Araba vapuru|Vapur|Deniz otobüsü|hava yastıklı tekne|sahil güvenlik botu|denizaltı|buzkıran|kruvaziyer gemisi|konteyner gemisi|petrol tankeri|römorkör|mavna|liman",
    "Лодки и водный спорт": "tekne|yat|yelkenli|sandal|sürat teknesi|balıkçı teknesi|deniz kanosu|şişme bot|deniz bisikleti|katamaran|sal|gondol|kano|jetski",
    "На борту": "kamara|Güverte|Cankurtaran yeleği|Cankurtaran sandalı|kaptan",
    "Экстренные службы": "ambulans|çekici|ambulans helikopter|yangın söndürme uçağı|sahil güvenlik botu|itfaiye aracı|polis arabası",
    "Строительная техника": "ekskavatör|buldozer|damperli kamyon|beton mikseri|yol silindiri|vinç|mobil vinç|tekerlekli yükleyici|greyder|asfalt serme makinesi|beton pompası|kazıcı yükleyici|sepetli vinç|paletli vinç",
    "Краны и погрузчики": "vinç|mobil vinç|forklift|tekerlekli yükleyici|kazıcı yükleyici|sepetli vinç|paletli vinç",
    "Дорожная и коммунальная техника": "çöp kamyonu|yol süpürme aracı|kar küreme aracı|yol silindiri|greyder|asfalt serme makinesi|çim biçme makinesi|su tankeri",
    "Сельхозтехника": "traktör|biçerdöver|balya makinesi|ilaçlama makinesi|çim biçme makinesi",
    "Специальные перевозки": "su tankeri|yakıt tankeri|frigorifik kamyon|para nakil aracı|araç taşıyıcı|çekici",
    "Дорога и вождение": "araba kiralamak|benzin istasyonu|direksiyon|fren|hız|kaza|köprü|park yeri|trafik|tünel|yakıt|yol|şerit|otoban|ehliyet|şoför",
    "Багаж и документы": "bagaj|gümrük|rezervasyon|seyahat sigortası|valiz|vize|pasaport|bilet",
    "Рейсы и прибытие": "gecikme|gidiş|varış|sefer"
  },
  "sports": {
    "Игры с мячом": "amerikan futbolu|basketbol|basketbol oynamak|beyzbol|futbol|hentbol|kriket|rugby|softbol|voleybol|Futbol oynamak",
    "Ракетки и точность": "badminton|bilardo|bowling|dart|golf|masa tenisi|okçuluk|tenis",
    "Зимний спорт": "biatlon|buz hokeyi|buz pateni|curling|hokey|kayak|kayaklı koşu|kısa kulvar|kızak|snowboard",
    "На воде": "dalış|jetski|kano|kürek|rüzgar sörfü|su kayağı|su kaydırağı|su topu|sörf|yelkencilik|yüzme|yüzme havuzu|yüzme yarışması",
    "Единоборства": "boks|dövüş sporları|eskrim|güreş",
    "Бег и активный отдых": "at yarışı|atletizm|binicilik|bisiklet sürmek|dağcılık|koşu|motosiklet sporu|oryantiring|paten|triatlon|tırmanma duvarı|yürüyüş",
    "Фитнес и зал": "antrenman|dambil|esneme|halter|jimnastik|kondisyon bisikleti|koşu bandı|meditasyon|soğuma|tekrar|vücut geliştirmek|yoga|üyelik|ısınma",
    "Тело и движение": "adım|denge|dinlenme|duruş|dönüş|esneklik|hareket|ifade|koordinasyon|nefes|ritim|sakatlanmak|senkron|tempo|zıplama",
    "Инвентарь и форма": "alet|eldiven|forma|ip|kask|koruyucu|mat|raket|sopa|su şişesi|top",
    "Соревнования и счёт": "beraberlik|faul|madalya|maç|mağlubiyet|ofsayt|penaltı|rekor|set|skor|uzatma|yarışmak|şampiyon",
    "Настольные игры": "dama|kart oyunu|piyon|satranç|tavla|vezir|yapboz|zar|şah",
    "На площадке": "kaydırak|oyun parkı|piknik|salıncak|tahterevalli|trambolin|şezlong"
  },
  "emotions": {
    "Радость и любовь": "aşk|gülmek|hayran|heyecan|heyecanlı|mutlu|mutlu olmak|neşe|neşeli|rahat|sevinç|sevmek|mutluluk|sevgi",
    "Тревога и грусть": "endişeli|gergin|hayal kırıklığı|kızgın|stresli|üzgün|üzüntü|tehlike",
    "Самочувствие": "aç|tok|uykulu|yorgun",
    "Поддержка и доверие": "bağışlamak|dürüstlük|empati|güven|iyilik|yardım|dayanışma",
    "Чувства и реакции": "duygu|hissetmek|ilgi|kalp|kayıtsız kalmak|seçim|tepki|var|zarar|şaşkın|başarı"
  },
  "shopping": {
    "В магазине": "alışveriş|alışveriş listesi|alışveriş yapmak|deneme kabini|kasa|poşet|satıcı|sepet",
    "Магазины и услуги": "market|mağaza|şarküteri|antikacı dükkanı|bakkal dükkanı|halıcı|hediye dükkanı|kasap|ayakkabı mağazası|manav|gözlükçü|kuaför (dükkan)|postane|çamaşırhane|balıkçı dükkanı|spor mağazası|eskici dükkanı|ticaret merkezi (avm)|seyahat acentesi|fotoğraf dükkanı|kuru temizleyici|sanat galerisi|çiçekçi dükkanı|kuyumcu dükkanı",
    "В торговом центре": "asansör|danışma|giriş|otopark|yemek katı|yürüyen merdiven|çıkış",
    "Цена и товар": "fiyat|fiyat etiketi|indirim|kalite|marka|model|pazarlık|stok|tanıtım",
    "Деньги и бюджет": "banknot|borç|bozuk para|bütçe|cüzdan|gelir|gider|kâr|nakit|para|tasarruf",
    "Банк и карты": "bakiye|banka kartı|bankamatik|faiz|havale|kredi|kredi kartı|taksit|transfer|şifre",
    "Платежи и возврат": "değişim|fatura|fiş|hizmet ücreti|iade|iptal|işlem|onay|ödeme"
  },
  "city": {
    "Улицы и адреса": "adres|bulvar|harita|köy|sokak|şehir|Bisiklet yolu|Tek yollu cadde|bina|geçit|meydan",
    "Транспорт": "bilet gişesi|deniz feneri|durak|gemi|liman|otoban|otobüs durağı|sefer|vezne|Varış (Geliş)|Gidiş (Hareket)|Bekleme odası|liman (yer)",
    "Городские службы": "adliye|belediye|itfaiye|posta|tuvalet|parlamento binası|Büyükelçilik|Konsolosluk",
    "Учёба и наука": "anaokulu|ilkokul|kütüphane|lise|okul|ortaokul|üniversite|arkeoloji|kütüphane (yer)|botanik (bitkibilim)|jeoloji|tıp (yer)",
    "Отели и кафе": "kafe|otel|restoran|çay bahçesi",
    "Рынки и торговля": "alışveriş merkezi|dükkan|pazaryeri|çarşı|borsa (yer)|bit pazarı|ticaret merkezi|alışveriş bölgesi|pazar (yer)",
    "Парки и развлечения": "atlıkarınca|bahçe|bank|dönme dolap|dönme salıncak|hız treni|lunapark|oyun|park|spor salonu|stadyum|çarpışan arabalar|botanik bahçeleri|hayvanat bahçesi|park (yer)",
    "История и архитектура": "cami|tarihi yer|antika eşya|kule|saray|ev (yer)|şato|tarih (yer)|kale|anıt|manastır|abide|harabe|din",
    "Культура и искусство": "atölye|galeri|konser salonu|müze|sinema|tiyatro|çömlekçilik|güzel sanatlar|sanat (yer)|müzik (yer)|madeni paralar|opera binası|el sanatları|heykeltıraşlık",
    "Таблички и объявления": "Giriş serbest (bedava)|Köpek var|İçilmez|Meşgul|Lütfen zili çalınız|Çekiniz|İtiniz|Rezerve|Yer yok|Yalnızca Yetkili Personel Girişi",
    "Окрестности": "bağ|çağlayan|fabrika|kaynak (su)|çayır|deniz (yer)|mağara"
  },
  "shapes": {
    "Плоские фигуры": "daire|kare|dikdörtgen|üçgen|beşgen|altıgen|sekizgen|oval|eşkenar dörtgen|yamuk|paralelkenar|çember",
    "Объёмные фигуры": "küp|küre|silindir|koni|piramit|prizma",
    "Линии и углы": "çizgi|doğru parçası|açı|dik açı|paralel|dik",
    "Части фигуры": "merkez|kenar|köşegen|çap|yarıçap|eksen",
    "Свойства и измерения": "şekil|geometri|alan|hacim|simetri"
  },
  "driver": {
    "Документы": "ehliyet|plaka|ruhsat|sigorta",
    "Безопасность и правила": "emniyet kemeri|hız sınırı|kavşak|radar|trafik ışığı|yaya geçidi",
    "Поломка и помощь": "arıza|çekici|akü|buji|cam silecekleri|lastik|yedek lastiği|tekerlek",
    "Топливо и жидкости": "normal (benzin)|su (araba)|süper (benzin)|motorin|yağ (motor)|fren hidrolik yağı",
    "Устройство автомобиля": "vites|karbüratör|vites kutusu|motor|radyatör|vantilatör kayışı"
  },
  "food": {
    "В ресторане": "adisyon|afiyet olsun|ana yemek|ara sıcak|bahşiş|başlangıç|garnitür|hesap|kuver|menü|paket servis|servis ücreti|sipariş|spesiyal|yemek yemek|yiyecek|beslenme",
    "Завтрак": "kahvaltı|yumurta|jambon ve yumurta|rafadan yumurta|katı yumurta|kabuksuz haşlanmış yumurta|haşlanmış yumurtalar|omlet|mantarlı omlet|yeşillikli omlet|peynirli omlet|ispanaklı omlet|rafadan yumurtalar|tavada kızarmış yumurtalar|katı yumurtalar",
    "Молочные продукты": "beyaz peynir|kaymak|kaşar peyniri|krema|lor peyniri|peynir|süt|tereyağı|tulum peyniri|yoğurt",
    "Крупы и бобовые": "arpa|bulgur|buğday|kinoa|kırmızı mercimek|makarna|mısır|nohut|pirinç|tahıl|un|yeşil mercimek|yulaf|çavdar",
    "Орехи и семена": "antep fıstığı|badem|ceviz|fındık|kabuk|kaju|kestane|makademya|pekan cevizi|yer fıstığı|çekirdek",
    "Травы и специи": "baharat|karabiber|kekik|kimyon|kişniş|köri|maydanoz|pazı|reyhan|safran|sumak|tarçın|taze soğan|toz biber|tuz|yenibahar|zencefil|zerdeçal|kırmızı biber",
    "Масла и соусы": "ayçiçek yağı|sirke|sos|susam yağı|tahin|yağ|zeytinyağı",
    "Мясо и птица": "biftek|dana eti|domuz|et|hindi eti|jambon|kuzu eti|kıyma|pirzola|salam|sosis|sucuk|sığır|koyun eti|bonfile|sığır eti|dana pirzolalar|ciğer|böbrekler|fileto|dil (yemek)|tuzlanmış domuz eti|beyin|işkembe",
    "Рыба и морепродукты": "balık fileto|deniz ürünleri|karides|ançüez|havyar|deniz ürünleri kokteyli|kılıç balığı füme|som balığı füme|yılan balığı füme|pavurya|istakoz|sardalya",
    "Салаты и закуски": "meze|salata|zeytin|turşu|yeşil zeytinler|patlıcan salatası|beyin salatası|meyve salatası",
    "Супы": "çorba|bezelye çorbası|patates çorbası|tavuk suyu|soğan çorbası|sebze çorbası|pirinç çorbası|mısır çorbası|irmik çorbası|mercimek çorbası|havuç çorbası|kereviz çorbası|peynir çorbası|un çorbası|yılan balığı çorbası|fasulye çorbası|domates çorbası",
    "Горячие блюда": "hamburger|kebap|köfte|patates püresi|pilav|tandır|tavuk şiş|tas kebap|koyun kızartma|kuzu kızartma|sığır eti kızartma|koyun haşlama",
    "Способы готовки": "haşlama|buğulama|izgara|tavada kızarmış|fırında",
    "Хлеб и тесто": "börek|dilim|ekmek|yeşillikli börek|patatesli börek|mantı|kıymalı börek|gözleme",
    "Фрукты и ягоды": "ayva|kavun (meyve)|bektaşı üzümü|dut|kiraz|frenk üzümü",
    "Сладости": "bal|bitter çikolata|kek|pasta|pekmez|reçel|tatlı|şeker|marmelat|kahveli pasta|krem karamel|bademli kurabiye|dondurma|fındıklı pasta|kadın göbeği tatlısı|muhallebi|erikli pasta|sufle|pеynir pastası|turta|baharatlı pasta|elmalı pasta|meyveli turta|krem şokola",
    "Чай и кофе": "bitki çayı|kahve|çay|çay demlemek|buzlu çay|sütlü kakao|kahve kafeinsiz|çay limonlu|sütlü (çay)",
    "Вода и напитки": "ayran|enerji içeceği|gazlı içecek|içecek|içmek|maden suyu|meyve suyu|smoothie|soda|su|tonik|ısırgan suyu|greyfurt suyu|komposto|şurupla karıştırılmış süt|portakal suyu|limonata|elma suyu|koyu sütlü",
    "Вино и другие напитки": "bira|şampanya|şarap|alkol|konyak|vermut|beyaz (şarap)|köpüklü (şarap)|kırmızı (şarap)|oda ısısında|hafif (içki)|soğutulmuş|tatlı (içki)|sek|viski|votka|cin-tonik|sıcak alkollü içki|likör|porto|rom|elma şarabı|ispanyol şarabı"
  },
  "countries": {
    "Страны": "almanya|avustralya|brezilya|fransa|güney kore|hindistan|ingiltere|italya|japonya|kanada|meksika|rusya|türkiye|çin",
    "Национальности": "alman|avustralyalı|brezilyalı|fransız|hindistanlı|hintli|ingiliz|italyan|japon|kanadalı|koreli|meksikalı|mısırlı|portekizli|rus|sırp|türk|yunan|çinli|Amerikalı|İngiliz|İspanyol|İtalyan|Yunanlı",
    "Языки": "almanca|fransızca|hintçe|ispanyolca|italyanca|japonca|korece|portekizce|rusça|çince",
    "География и путешествия": "bayrak|milliyet|seyahat|uzakdoğu|ülke"
  },
  "adjectives": {
    "Размер и форма": "alçak|ağır|büyük|dar|derin|düşük|eğri|geniş|hafif|ince|kalın|kocaman|küçük|kısa|sivri|sığ|uzun|uzunca|yuvarlak|yüksek",
    "Внешность и возраст": "ela göz|eski moda|genç|gözlüklü|gözlüksüz|güzel|güzel olmak|karizmatik|kumral saç|kısa boy|modern|sevimli|süslü|yakışıklı|yaşlı|zarif|zayıf|çirkin|şirin|şişman|ihtiyar",
    "Характер и поведение": "aktif|akıllı|aptal|başarılı|cesur|ciddi|cimri|cömert|dikkatli|dikkatsiz|duygusal|dürüst|gerçekçi|hassas|kaba|kibirli|korkak|meraklı|mütevazı|nazik|sabırlı|sabırsız|sakin|saygılı|saygısız|sayın|sorumlu|sorumsuz|tembel|yalancı",
    "Чувства и желания": "eğlenceli|hoş|ilgili|ilgisiz|istekli|isteksiz|komik|sinirli|umutlu|umutsuz|yalnız|zavallı|şanslı|şanssız",
    "Состояние и здоровье": "ailesiz|cansız|güçlü|güçsüz|halsiz|hasta|rahatsız|meşgul|canlı|ölen",
    "Вкус и аромат": "acı|acısız|baharatlı|doyurucu|ekşi|kokulu|kokusuz|lezzetli|lezzetsiz|sulu|tuzlu",
    "Продукты и готовка": "bayat|donmuş|fırınlanmış|ham|haşlanmış|kızarmış|olgun|organik|pişmiş|sızma|taze|vejetaryen|yağlı|çiğ|ızgara",
    "Цвет и свет": "berrak|bulanık|parlak|pırıl pırıl|rengarenk|soluk|karanlık",
    "Поверхность и свойства": "dalgalı|doğal|esnek|katı|kuru|nemli|pürüzlü|pürüzsüz|sert|yapay|yumuşak|ıslak",
    "Температура и звук": "gürültülü|serin|sessiz|sıcak",
    "Пространство и порядок": "açık|dağınık|düzenli|kapalı|karma|kirli|temiz|tertemiz|arkadaki (diş)|aşağıdaki (diş)|öndeki (diş)|yukarıdaki (diş)|yakın",
    "Количество и степень": "az|bol|boş|dolu|eksik|oldukça|pek çok|yetersiz|çok|birçok|bol bol",
    "Сходство и сравнение": "aynı|benzer|böyle|daha|farklılık|gibi|şekilde|daha iyi/daha kötü|en|farklı",
    "Время и скорость": "erken|eski|geç|hızlı|nadir|yavaş|yeni|çabuk|hızla",
    "Цена и достаток": "fakir|pahalı|ucuz|zengin",
    "Оценка и качество": "doğru|faydalı|gerekli|gereksiz|iyi|kolay|kötü|olumlu|olumsuz|uygun|verimli|yanlış|zararlı|zor|zorlu|önemli",
    "Впечатления": "eşsiz|garip|nadide|sade|özel|ünlü|görkemli|etkileyici|şaşırtıcı|ilginç|tuhaf|müthiş",
    "Условия и ограничения": "gerçek|gerçekten|güvenli|hayalî|imkânsız|mümkün|sahte|serbest|tehlikeli|yasak|özgür",
    "Общие характеристики": "genel|kıtasal|milli|normal"
  },
  "body": {
    "Голова и лицо": "alın|ağız|baş|burun|dil|diş|dudak|göz|kafa|kakül|kulak|saç|çene|şakak|baş, kafa|diş etleri|yanak",
    "Руки и кисти": "başparmak|dirsek|el|el bileği|kol|parmak|tırnak|bilek",
    "Ноги": "ayak|ayak parmağı|bacak|diz|topuk|diz kapağı",
    "Туловище": "bel|boyun|göğüs|kalça|karın|omuz|sırt|cinsel organ|meme",
    "Внутренние органы и кости": "damar|bağırsak|kemik|akciğer|bademcik|eklem",
    "Тело и измерения": "ağırlık|beden|boy|kilo|vücut|yastık"
  },
  "school": {
    "Школьные предметы": "beden eğitimi|coğrafya|fen bilgisi|hayat bilgisi|ingilizce|matematik|müzik|türkçe",
    "Школа и учёба": "beceri|ders|eğitim|fakülte|kantin|kitaplık|konferans salonu|kurs|laboratuvar|meslek|mezuniyet|sınıf|sınıf defteri|sıra",
    "Письменные принадлежности": "cetvel|defter|kalem|kalem kutusu|kalemlik|kalemtıraş|kağıt|keçeli kalem|kırtasiye|okul çantası|silgi|tahta kalemi|tebeşir|yapıştırıcı|karbon kağıdı|seloteyp|tükenmez kalem|adres defteri|dolmakalem|bloknot|oyun kağıdı|kopya kağıdı",
    "Материалы художника": "akrilik boya|eskiz defteri|palet|pastel boya|sulu boya|tuval|yağlı boya|şövale|boya kutusu|mum boya",
    "Виды искусства": "desen|eskiz|heykel|kolaj|manzara|natürmort|portre|resim",
    "Книги и тексты": "ana fikir|başlık|boşluk|bölüm|cümle|günlük|harf|kelime|kitap|masal|metin|nokta|satır|sayfa|soru işareti|virgül|özet|ünlem işareti|dilbilgisi kitabı",
    "Письма и открытки": "davetiye|mektup zarfı|kartpostal|mektup kağıdı",
    "Задания и экзамены": "amaç|cevap|değerlendirme|görev|not|seçenek|sonuç|soru|sınav|talimat|ödev|örnek",
    "Анализ и обсуждение": "benzerlik|bilgi|detay|durum|etki|fark|fikir|görüş|kanıt|tahmin|öneri"
  },
  "calendar": {
    "Дни недели": "cuma|cumartesi|hafta|hafta içi|hafta sonu|pazar|pazartesi|perşembe|salı|çarşamba",
    "Месяцы": "aralık|ağustos|ekim|eylül|haziran|kasım|mart|mayıs|nisan|ocak|temmuz|şubat",
    "Время суток": "akşam|gece|sabah|öğle|Bu akşam",
    "Часы и минуты": "buçuk|dakika|geçiyor|saat|zaman|çeyrek",
    "Календарь и праздники": "doğum günü|doğum tarihi|gün|noel baba|resmî tatil|takvim|tarih|tatil|yaş|yıl|yılbaşı",
    "Вчера, сегодня, завтра": "bugün|dün|gelecek|geçen|yakında|yarın|şimdi|Pazardan önce",
    "Частота и длительность": "artık|bazen|bir süre|daima|genellikle|hâlâ|nadiren|çoktan|çoğu zaman",
    "Порядок событий": "birden|hemen|ilk önce|o sırada|son|sonra|önce|En kısa zamanda",
    "Уточнения": "aslında|ayrıca|belki|muhtemelen|yaklaşık"
  },
  "family": {
    "Близкие родственники": "abi|abla|anne|ağabey|baba|büyükanne|büyükbaba|kardeş|kız|nine|torun|çocuk|Ailem|Çocuklarım|Kızım|Oğlum|aile|aile bireyi",
    "Родня и поколения": "akraba|amca|dayı|hala|kan bağı|kuzen|nesil|soy|sülale|yenge",
    "Брак и супруги": "bekar|damat|dul|evlenmek|evli|gelin|kayınbirader|kayınpeder|kayınvalide|medeni hali|partner|sevgili|Karım|Kocam|Eşim",
    "Друзья и отношения": "anlaşmak|arkadaş|arkadaşlık|güvenmek|kavga etmek|komşu|yardım almak|Arkadaşım|birbirlerine|ilişki|topluluk",
    "Человек и личные данные": "ad|doğum yeri|erkek|göçmen|insan|kadın|soyadı",
    "Действия в быту": "bulmak|getirmek|götürmek|hatırlamak|istemek|kaybetmek|seçmek|unutmak|vermek|çözmek"
  },
  "objects": {
    "Камни и самоцветы": "akik|ametist|elmas|inci|kehribar|oniks|opal|safir|taş|topaz|turkuaz|yakut|yeşim|zirkon|zümrüt|firuze",
    "Металлы и материалы": "alüminyum|bakır|bronz|civa|demir|gümüş|kalay|krom|maden|nikel|platin|çelik|çinko|kesme cam|paslanmaz çelik|gümüş çatal bıçak kaşık|kristal|mine|altın kaplama|gümüş kaplama|fildişi|çatal bıçak takımı",
    "Украшения": "mücevher|bilezik|broş|iğne (mücevher)|kravat iğnesi|kol düğmesi|nişan yüzüğü|alyans yüzük|zincir|tespih|mücevher kutusu|pandantif",
    "Часы": "çalar saat|su geçirmez saat|cep saati|kuvars saat|kol saati|kol saati kayışı|dijital saat",
    "Техника и связь": "bilgisayar|cep telefonu|kulaklık|laptop|mesaj|telefon|telefon numarası|lcd ekran|hafıza kartı|32 MB hafıza|USB kablo",
    "Электрика": "ampul|sigorta (elektrik)|adaptör|uzatma kordonu|pil|pil şarj aleti",
    "Звук и видео": "ses|video kaseti|okunabilir yazabilir CD|boş kaset|DVD (okunabilir yazabilir)|MP3|video (cihaz)|hoparlör|oto radyosu|teyp|portatif televizyon|radyo|amplifikatör",
    "Фотография": "hızlı film|telemetre|kapak (fotoğraf)|kaset (fotoğraf)|objektif kapağı|objektif|gün ışığı tipi (film)|yapay ışık tipi (film)|dijital kamera yazıcısı|deklanşör|poz sayıcı|filtre (fotoğraf)|flaş|pozometre|renkli film|fotoğraf çantası|geniş açılı objektif|CCD sensor",
    "Музыка": "ıslık|şarkı|çok sesli müzik|caz|enstrumantal müzik|hafif müzik|oda müziği|klasik müzik|orkestra müziği|pop müzik|halk müziği",
    "Театр и зрители": "alkış|bilet|dinleyici|etkinlik|final|konser|kostüm|kulis|makyaj|performans|sahne|seans|sergi|seyirci",
    "Истории и тексты": "cadı|eser|hata|hikaye|kaynak|konu|liste|olay|paragraf|senaryo|şiir|akıl",
    "Документы и общество": "başvuru|ceza|dava|kimlik|pasaport|sertifika|sosyal yardım|vergi|üye|şikayet",
    "Письма и посылки": "hediye|kargo|kutu|mektup|posta kutusu|pul|torba",
    "Игрушки": "kum havuzu|kova (oyuncak)|oyuncak araba|kitap (oyuncak)|oyuncak bebek|kürek (oyuncak)|deniz topu|boyama kitabı",
    "В быту": "anahtar|arı kovanı|ağ|baca|fener|makas|oje|yangın|çöp kutusu|şemsiye|koyu",
    "Табачные изделия": "uzun sigara|sigara ağızlığı|filtresiz sigara|mentolu sigara|filtreli sigara|kibrit|pipo|pipo tütünü|tütün|sigara"
  },
  "function-words": {
    "Вопросы": "kaçta|kim|nasıl|ne|ne kadar|ne zaman|neden|niye|niçin|hangi",
    "Местоимения": "ben|ben de|benim|bir şey|bu|herhangi|herkes|hiçbir şey|kendi kendine|kendisi|o|ona|şu|kimisi",
    "Союзы и предлоги": "ama|aynı zamanda|bu yüzden|fakat|hatta|hem|ise|için|sanki|ve|çünkü",
    "Согласие и отрицание": "değil|evet|hiç|tabii ki|tamam|yok",
    "Уточнение смысла": "birlikte|düşünce|her yer|ne olursa olsun|sadece|özellikle",
    "Обращения и посетители": "hoş bulduk|hoş geldin|Öğrenciler|Özürlüler"
  },
  "cosmetics": {
    "Макияж лица": "allık|aydınlatıcı|bronzer|fondöten|kapatıcı|makyaj bazı|makyaj sabitleyici|pudra|yüz pudrası",
    "Глаза и брови": "cımbız|eyeliner|göz farı|kaş jeli|kaş kalemi|maskara|rimel|göz kalemi|far",
    "Губы": "dudak balzamı|dudak parlatıcısı|ruj",
    "Кисти и спонжи": "fırça|makyaj fırçaları|makyaj süngeri",
    "Уход за лицом": "göz kremi|güneş kremi|kil maskesi|micellar su|nemlendirici|peeling|retinol|serum|temizleme jeli|yüz kremi|yüz maskesi|nemlendirici krem|krem|yüz losyonu",
    "Тело и ароматы": "ayak kremi|banyo tuzu|deodorant|duş jeli|el kremi|parfüm|vücut losyonu|vücut peelingi|vücut spreyi|vücut sütü|vücut yağı|kolonya",
    "Бритьё и эпиляция": "epilatör|tıraş makinesi|tıraş kremi|tıraş losyonu|tıraş fırçası",
    "Волосы и уход": "kuru şampuan|saç kremi|saç maskesi|saç serumu|saç yağı|şampuan (yağlı saç için)|şampuan (kuru saç için)",
    "Укладка и окрашивание": "düzleştirici|köpük|maşa|saç kurutma makinesi|saç spreyi|saç tokası|tarak|saç fırçası|bigudi|saç jölesi|saç boyası|boyama (saç)|renk açma|mizanpli|fönleme|perma",
    "Маникюр": "oje çıkarıcı|takma tırnak|törpü|tırnak kremi|tırnak makası|manikür"
  },
  "office": {
    "Канцтовары": "ataç|bant|delgeç|düzeltme bandı|fosforlu kalem|kalemtraş|klips|kurşun kalem|mürekkep|not defteri|raptiye|yapışkan not|zımba",
    "Офисная техника": "dizüstü bilgisayar|fotokopi makinesi|harici disk|hesap makinesi|kablo|tarayıcı|usb bellek|uzatma kablosu|yazıcı",
    "Презентации и встречи": "beyaz tahta|flipchart|lazer işaretçi|pano|projeksiyon|sunum|toplantı odası",
    "Мебель и хранение": "arşiv|askılık|dosya|dosya dolabı|klasör|koltuk",
    "Люди и контакты": "e-posta|kartvizit|resepsiyon|sekreter|stajyer|yönetici|çalışan|Soyadı – adı|Pasaport numarası|mahalle",
    "Почтовые отправления": "zarf|uçak postası|taahhütlü|şehir içi|adi posta|ekspres"
  },
  "health": {
    "Скорая помощь": "acil durum|ambulans|dikkat|ilk yardım|kayıp|yoğun bakım",
    "В клинике": "ameliyat|ameliyathane|aşı|eczane|geçmiş olsun|hastane|kontrol|muayene|poliklinik|tedavi|sağlık",
    "Анализы и обследования": "idrar|kan|rapor|röntgen|tahlil|tansiyon|termometre|teşhis|ultrason",
    "Симптомы": "alerji|ateş|ağrı|baş ağrısı|baş dönmesi|boğaz|burun akıntısı|cilt|karıncalanma|kaşıntı|kuruluk|kızarıklık|mide|mide bulantısı|yorgunluk|öksürük|uykusuzluk",
    "Заболевания": "enfeksiyon|nezle|ishal|peklik|mide bozukluğu|apandisit|astım|zatürree|grip|sarılık|kızamık|apse|bademcik iltihabı|ülser",
    "Лекарства": "antibiyotik|ağrı kesici|ilaç|reçete|aspirin|vitamin|boğaz pastili|göz damlası|burun damlası|kulak damlası|gargara|müshil|uyku ilacı",
    "Аптечка и гигиена": "şırınga|yara merhemi|biberon|dezenfektan|böcek ilacı|bebek maması|tentürdiyot|plaster|prezervatif|kağıt mendil|talk pudrası",
    "В поездке": "güneş çarpması|deniz tutması|içki mahmurluğu|güneş yanığı|yol tutması|böcek sokması|güneş yanığı (hastalık)"
  },
  "business": {
    "Маркетинг": "hedef kitle|reklam|kampanya|pazar payı|rekabet|içerik|marka bilinirliği|müşteri sadakati|ticari marka|pazarlama|dijital pazarlama|müşteri|potansiyel müşteri|rakip|rakip analizi|pazar araştırması|konumlandırma|marka kimliği|içerik üretimi|ürün tanıtımı|marka|pazarlamacı",
    "SEO и поиск": "arama motoru|anahtar kelime|bağlantı|web sitesi|site haritası|mobil uyumluluk|arama motoru optimizasyonu|SEO|arama sorgusu|arama sonuçları|organik trafik|ücretli trafik|arama hacmi|arama amacı|sıralama|görünürlük|tarama|dizine ekleme|geri bağlantı|dahili bağlantı|alan adı|ana sayfa|açılış sayfası|sayfa başlığı|meta açıklaması|sayfa hızı|teknik SEO|yerel SEO|anahtar kelime araştırması",
    "Сайт и страницы": "bağlantı|web sitesi|site haritası|mobil uyumluluk|tarama|dizine ekleme|geri bağlantı|dahili bağlantı|alan adı|ana sayfa|açılış sayfası|sayfa başlığı|meta açıklaması|sayfa hızı|sayfa",
    "Реклама и продвижение": "dijital pazarlama|tıklama|gösterim|organik trafik|ücretli trafik|açılış sayfası|reklam bütçesi|reklam grubu|reklam metni|hedefleme|yeniden pazarlama|erişim|ürün tanıtımı|hedef kitle|reklam|kampanya|reklamcı",
    "Аналитика и конверсии": "tıklama|gösterim|organik trafik|ücretli trafik|erişim|etkileşim|etkileşim oranı|tıklama oranı|tıklama başına maliyet|dönüşüm|dönüşüm oranı|dönüşüm izleme|edinme başına maliyet|reklam harcamalarının getirisi|hedef kitle|bütçe",
    "Соцсети и контент": "sosyal medya|takipçi|beğeni|yorum|paylaşım|içerik takvimi|içerik pazarlaması|sosyal medya yönetimi|erişim|etkileşim|etkileşim oranı|içerik üretimi|içerik",
    "Продажи и клиенты": "satış hunisi|e-ticaret|müşteri|satış grafiği|potansiyel müşteri|müşteri adayı|müşteri kazanımı|müşteri ilişkileri yönetimi|satış teklifi|satış hedefi|satış kanalı|satış sonrası hizmet|müşteri sadakati|satış|teklif|ürün",
    "Бренд и конкуренты": "rakip|rakip analizi|pazar araştırması|konumlandırma|marka kimliği|marka|ticari marka|marka bilinirliği|pazar payı|rekabet",
    "Менеджмент": "proje|görev listesi|son tarih|yönetim|proje yönetimi|planlama|iş planı|iş süreci|iş bölümü|sorumluluk|yetki devri|ekip lideri|iş performansı|performans göstergesi|faaliyet raporu|toplantı|gündem|iş takibi|insan kaynakları|yönetici|ekip|liderlik|geri bildirim",
    "Управление проектами": "proje|görev listesi|son tarih|proje yönetimi|planlama|iş planı|iş süreci|iş bölümü|sorumluluk|yetki devri|ekip lideri|performans göstergesi|faaliyet raporu|toplantı|gündem|iş takibi|öncelik|ekip|toplantı odası|sunum",
    "Развитие бизнеса": "rakip|rakip analizi|pazar araştırması|konumlandırma|iş planı|tedarikçi|iş ortağı|girişimci|iş geliştirme|şirket|büyüme|strateji",
    "Экономика и рынок": "borsa|ithalat|enflasyon|miktar|satın alma|tüketim|arz|satış|ürün|yüzde, faiz|değer|talep|oran|mal|ihracat|fiyat artışı|ekonomi|piyasa|dış ticaret|işsizlik|ekonomik büyüme|satın alma gücü|hayat pahalılığı|asgari ücret|millî gelir|merkez bankası|durgunluk|gayrisafi yurt içi hasıla",
    "Финансы компании": "satış grafiği|ciro|hasılat|net kâr|net zarar|kâr marjı|sabit gider|değişken gider|birim maliyet|başa baş noktası|mali yıl|nakit akışı|bilanço|masraf|maliyet|bütçe|gelir|gider|kâr",
    "Налоги": "vergi beyannamesi|vergi denetimi|vergi teşviki|vergi matrahı|gecikme cezası|çifte vergilendirme|katma değer vergisi|gelir vergisi|kurumlar vergisi|vergi",
    "Команда": "personel|işe alım|terfi|motivasyon|geri bildirim|ekip|liderlik|iş yükü|ekip lideri|iş performansı|insan kaynakları|çalışan|yönetici|müdür|maaş",
    "Банк для бизнеса": "kurumsal bankacılık|ticari hesap|toplu ödeme|maaş ödemesi|vergi ödemesi|işlem onayı|onay yetkisi|yetkili kullanıcı|tedarikçi ödemesi|tahsilat|vergi|fatura",
    "Производство": "şirket|üretim|verimlilik|emek, iş gücü|maliyet",
    "Переговоры": "sözleşme|teklif|karşı teklif|anlaşma|taviz|uzlaşma|son teklif|taraf|imza|müzakereci",
    "Инвестиции": "hisse senedi|yatırım|ipotek|sermaye|yatırımcı|risk|getiri|portföy|durum tespiti|değerleme|fon|temettü|likidite|hissedar",
    "Стратегия": "strateji|politika (şirket)|hedef (iş)|öncelik|vizyon|büyüme|yönetim kurulu|karar (iş)|risk yönetimi",
    "Бухгалтерия": "bilanço|masraf|muhasebe|envanter|alacak|borç (mali)|nakit akışı|mali tablo|denetçi|raporlama dönemi",
    "Договор и право": "madde (sözleşme)|fesih|zamanaşımı|hukuki görüş|mevzuat|yaptırım|gizlilik maddesi"
  },
  "finance": {
    "Банкомат · первые шаги": "bankamatik|banka kartı|kart yuvası|para haznesi|tuş takımı|para çekme|para yatırma|bakiye sorgulama|makbuz|kart şifresi|kartlı işlemler|kartsız işlemler|ana menü|diğer işlemler|hızlı para çekme|tutar|diğer tutar|bilgi fişi|kart iadesi|nakit|banknot|para çekmek|para yatırmak",
    "Кнопки и команды": "ana menü|diğer işlemler|diğer tutar|devam|geri|düzeltme|çıkış yap|onayla|vazgeç|tekrar dene|şifremi unuttum|iptal|onay|giriş|çıkış",
    "Снятие и внесение наличных": "kart yuvası|para haznesi|tuş takımı|para çekme|para yatırma|bakiye sorgulama|makbuz|hızlı para çekme|tutar|diğer tutar|para birimi|kullanılabilir bakiye|yetersiz bakiye|işlem ücreti|günlük limit|kalan limit|bilgi fişi|kart iadesi|vadesiz hesap|para çekmek|para yatırmak|banknot|nakit|bakiye",
    "Мобильный банк": "mobil bankacılık|internet bankacılığı|hesap hareketleri|hesap özeti|sanal kart|karekod|tek kullanımlık şifre|parmak izi|para gönderme|dekont|hesaplarım|işlem geçmişi|bildirim|kart ayarları|kartlarım|giriş yap|ayarlar|şifre oluştur|güvenli çıkış",
    "Счета и выписки": "banka hesabı|hesap hareketleri|hesap özeti|dekont|kullanılabilir bakiye|hesaplarım|hesap numarası|işlem tarihi|işlem geçmişi|referans numarası|vadesiz hesap|vadeli hesap|döviz hesabı|maaş hesabı|ortak hesap|hesap açma|hesap kapatma|bakiye",
    "Переводы · IBAN, EFT и FAST": "para gönderme|alıcı|gönderen|dekont|tutar|işlem ücreti|hesap numarası|IBAN|EFT|FAST|kayıtlı alıcı|açıklama|işlem tarihi|işlem geçmişi|referans numarası|onay bekliyor|bekleyen işlemler|transfer|havale|transfer limiti",
    "Платежи и квитанции": "makbuz|temassız ödeme|dekont|otomatik ödeme|ödeme takvimi|POS cihazı|elektrik faturası|su faturası|doğal gaz faturası|kira ödemesi|bağış|ödeme talimatı|fatura ödeme|son ödeme tarihi|ödeme|ödemek|fatura|fiş|iade|hizmet ücreti",
    "Карты и лимиты": "banka kartı|kredi kartı|sanal kart|temassız ödeme|kart şifresi|kart limiti|kayıp kart|kart yenileme|kartı bloke etme|nakit avans|günlük limit|kalan limit|kart ayarları|internet alışverişi|yurt dışı işlemleri|kartlarım",
    "Безопасность и вход": "şifre|kart şifresi|tek kullanımlık şifre|parmak izi|kimlik doğrulama|şifremi unuttum|müşteri numarası|güvenlik kodu|doğrulama kodu|bildirim|oturum süresi|şifre değişikliği|geçici bloke",
    "Отказы и блокировки": "kayıp kart|kartı bloke etme|müşteri hizmetleri|yetersiz bakiye|kalan limit|tekrar dene|şifremi unuttum|harcama itirazı|şüpheli işlem|geçici bloke|başarısız işlem|müşteri temsilcisi|işlem iptali|onay bekliyor|bekleyen işlemler|hata|iptal",
    "В отделении банка": "banka|banka şubesi|banka hesabı|kiralık kasa|müşteri hizmetleri|sıra numarası|kimlik doğrulama|imza örneği|müşteri numarası|şube kodu|hesap açma|hesap kapatma|müşteri temsilcisi|vezne|banka memuru|kimlik|imza|başvuru",
    "Деньги и бюджет": "para|nakit|banknot|bozuk para|cüzdan|gelir|gider|bütçe|tasarruf|maaş|borç|kumbara|kira ödemesi",
    "Обмен валюты": "döviz|döviz bürosu|döviz kuru|para birimi|döviz hesabı|alış kuru|satış kuru|döviz alım satımı",
    "Кредиты и рассрочка": "kredi|kredi kartı|taksit|faiz|ödeme takvimi|konut kredisi|taşıt kredisi|faiz oranı|nakit avans|son ödeme tarihi|asgari ödeme tutarı|dönem borcu|kredi kartı borcu|vade|kredi başvurusu|ihtiyaç kredisi|ödeme planı|gecikme faizi|hesap kesim tarihi|anapara",
    "Вклады и проценты": "mevduat|faiz oranı|vadesiz hesap|vadeli hesap|döviz hesabı|maaş hesabı|ortak hesap|vade|faiz|tasarruf|yatırım|getiri",
    "Банк для бизнеса": "kurumsal bankacılık|ticari hesap|toplu ödeme|maaş ödemesi|vergi ödemesi|işlem onayı|onay yetkisi|yetkili kullanıcı|tedarikçi ödemesi|tahsilat|hesaplarım|IBAN|EFT|işlem geçmişi|ödeme talimatı|bekleyen işlemler"
  }
};
  const links = {"bektaşı üzümü":["крыжовник","Еда и напитки","noun"],"dut":["тутовая ягода","Еда и напитки","noun"],"frenk üzümü":["черная смородина","Еда и напитки","noun"],"ayva":["айва","Еда и напитки","noun"],"kiraz":["черешня","Еда и напитки","noun"],"sardalya":["сардина","Еда и напитки","noun"],"karides":["креветки","Еда и напитки","noun"],"istakoz":["раки / омар","Еда и напитки","noun"],"kaz":["гусь","Животные","noun"],"leylek":["журавль","Животные","noun"],"penguen":["пингвин","Животные","noun"],"ördek":["утка","Животные","noun"],"yaban ördeği":["дикая утка","Животные","noun"],"devekuşu":["страус","Животные","noun"],"güvercin":["голубь","Животные","noun"],"hindi":["индейка","Животные","noun"],"horoz":["петух","Животные","noun"],"tavuk":["курица","Животные","noun"],"keklik":["куропатка","Животные","noun"],"bıldırcın":["перепел","Животные","noun"],"sülün":["фазан","Животные","noun"],"akrep":["скорпион","Животные","noun"],"ağaç":["дерево","Природа и погода","noun"],"palmiye":["пальма","Природа и погода","noun"],"dereotu":["укроп","Овощи","noun"],"roka":["руккола","Овощи","noun"],"dal":["ветвь","Природа и погода","noun"],"tohum":["семя","Природа и погода","noun"],"yaprak":["лист","Природа и погода","noun"],"vermek":["давать","Семья и отношения","verb"],"getirmek":["приносить","Семья и отношения","verb"],"götürmek":["отвезти","Семья и отношения","verb"],"bağışlamak":["прощать","Эмоции и чувства","verb"],"gülmek":["смеяться","Эмоции и чувства","verb"],"hissetmek":["чувствовать","Эмоции и чувства","verb"],"kayıtsız kalmak":["оставаться равнодушным","Эмоции и чувства","verb"],"mutlu olmak":["быть счастливым","Эмоции и чувства","verb"],"sevmek":["любить","Эмоции и чувства","verb"],"güvenmek":["доверять","Семья и отношения","verb"],"istemek":["хотеть","Семья и отношения","verb"],"hatırlamak":["вспоминать","Семья и отношения","verb"],"unutmak":["забыть","Семья и отношения","verb"],"seçmek":["выбирать","Семья и отношения","verb"],"çözmek":["решать","Семья и отношения","verb"],"bulmak":["найти","Семья и отношения","verb"],"anlaşmak":["договориться","Семья и отношения","verb"],"evlenmek":["жениться","Семья и отношения","verb"],"kavga etmek":["ссориться","Семья и отношения","verb"],"yardım almak":["получить помощь","Семья и отношения","verb"],"giyinmek":["одеваться","Одежда и аксессуары","verb"],"soyunmak":["раздеваться","Одежда и аксессуары","verb"],"çay demlemek":["заваривать чай","Еда и напитки","verb"],"içmek":["пить","Еда и напитки","verb"],"yemek yemek":["есть еду","Еда и напитки","verb"],"araba kiralamak":["аренда автомобиля","Транспорт и вождение","verb"],"yolda olmak":["быть в пути","Направления и предлоги","verb"],"alışveriş yapmak":["делать покупки","Покупки и магазины","verb"],"basketbol oynamak":["играть в баскетбол","Спорт и игры","verb"],"bisiklet sürmek":["кататься на велосипеде","Спорт и игры","verb"],"vücut geliştirmek":["заниматься бодибилдингом","Спорт и игры","verb"],"yarışmak":["соревноваться","Спорт и игры","verb"],"Futbol oynamak":["играть в футбол","Спорт и игры","noun"],"kaybetmek":["потерять","Семья и отношения","verb"],"sakatlanmak":["травмироваться","Спорт и игры","verb"],"donmak":["замерзать","Природа и погода","verb"],"yağmak":["идет дождь","Природа и погода","verb"],"durak":["остановка","Город и места","noun"],"otobüs durağı":["автобусная остановка","Город и места","noun"],"gemi":["корабль","Город и места","preposition"],"civciv":["цыплёнок","Птицы","noun"],"ördek yavrusu":["утёнок","Птицы","noun"],"kaz yavrusu":["гусёнок","Птицы","noun"],"jako papağanı":["жако","Птицы","noun"],"cennet papağanı":["неразлучник","Птицы","noun"],"tavus kuşu":["павлин","Птицы","noun"],"yeşil papağan":["ожереловый попугай","Птицы","noun"],"emu":["эму","Птицы","noun"],"kakadu":["какаду","Птицы","noun"],"muhabbet kuşu":["волнистый попугай","Птицы","noun"],"sultan papağanı":["корелла","Птицы","noun"],"siyah kuğu":["чёрный лебедь","Птицы","noun"],"ara papağanı":["ара","Птицы","noun"],"sinek kuşu":["колибри","Птицы","noun"],"tukan":["тукан","Птицы","noun"],"kar baykuşu":["полярная сова","Птицы","noun"],"albatros":["альбатрос","Птицы","noun"],"imparator penguen":["императорский пингвин","Птицы","noun"],"beç tavuğu":["цесарка","Птицы","noun"],"arı kovanı":["улей","Предметы и вещи","noun"],"çalı":["куст","Природа и погода","noun"],"ot":["трава","Природа и погода","noun"],"flat":["фенхель","Овощи","noun"],"maydanoz":["петрушка","Еда и напитки","noun"],"kişniş":["кинза, кориандр","Еда и напитки","noun"],"kekik":["орегано","Еда и напитки","noun"],"buğday":["пшеница","Еда и напитки","noun"],"arpa":["ячмень","Еда и напитки","noun"],"yulaf":["овес","Еда и напитки","noun"],"çavdar":["рожь","Еда и напитки","noun"],"mısır":["кукуруза","Еда и напитки","noun"],"jetski":["гидроцикл","Спорт и игры","noun"],"kano":["каноэ","Спорт и игры","noun"],"çekici":["эвакуатор","Водитель","noun"],"ambulans":["скорая помощь","Здоровье","noun"],"bilet gişesi":["билетная касса","Город и места","noun"],"bilet":["билет","Предметы и вещи","noun"],"liman":["порт","Город и места","noun"],"kaptan":["капитан (корабля)","Профессии","noun"],"otoban":["автострада","Город и места","noun"],"ehliyet":["водительские права","Водитель","noun"],"şoför":["водитель","Профессии","noun"],"pasaport":["паспорт","Предметы и вещи","noun"],"sefer":["рейс","Город и места","noun"],"paten":["ролики","Спорт и игры","noun"],"kask":["шлем","Спорт и игры","noun"],"Bisiklet yolu":["дорожка для велосипедистов","Город и места","noun"],"bankamatik":["банкомат","Покупки и магазины","noun"],"banka kartı":["банковская карта","Покупки и магазины","noun"],"nakit":["наличные","Покупки и магазины","noun"],"banknot":["банкнота","Покупки и магазины","noun"],"para çekmek":["снимать деньги","Глаголы — действия","verb"],"para yatırmak":["вносить деньги","Глаголы — действия","verb"],"iptal":["отмена","Покупки и магазины","noun"],"onay":["подтверждение","Покупки и магазины","noun"],"giriş":["вход","Покупки и магазины","noun"],"çıkış":["выход","Покупки и магазины","noun"],"bakiye":["баланс (счёта)","Покупки и магазины","noun"],"transfer":["перевод (денежный)","Покупки и магазины","noun"],"havale":["банковский перевод","Покупки и магазины","noun"],"ödeme":["оплата","Покупки и магазины","noun"],"ödemek":["платить","Глаголы — действия","verb"],"fatura":["счёт, квитанция","Покупки и магазины","noun"],"fiş":["чек (кассовый)","Покупки и магазины","noun"],"iade":["возврат","Покупки и магазины","noun"],"hizmet ücreti":["плата за услуги","Покупки и магазины","noun"],"kredi kartı":["кредитная карта","Покупки и магазины","noun"],"şifre":["пароль","Покупки и магазины","noun"],"hata":["ошибка","Предметы и вещи","noun"],"vezne":["касса (в учреждении)","Город и места","noun"],"banka memuru":["банковский служащий","Профессии","noun"],"kimlik":["удостоверение личности","Предметы и вещи","noun"],"imza":["подпись","Бизнес","noun"],"başvuru":["заявление","Предметы и вещи","noun"],"para":["деньги","Покупки и магазины","noun"],"bozuk para":["мелочь, монеты","Покупки и магазины","noun"],"cüzdan":["кошелёк","Покупки и магазины","noun"],"gelir":["доход","Покупки и магазины","noun"],"gider":["расход","Покупки и магазины","noun"],"bütçe":["бюджет","Покупки и магазины","noun"],"tasarruf":["сбережения","Покупки и магазины","noun"],"maaş":["зарплата","Профессии","noun"],"borç":["долг","Покупки и магазины","noun"],"kredi":["кредит","Покупки и магазины","noun"],"taksit":["рассрочка, платёж частями","Покупки и магазины","noun"],"faiz":["процент (банковский)","Покупки и магазины","noun"],"yatırım":["инвестиции","Бизнес","noun"],"getiri":["доходность","Бизнес","noun"],"marka":["бренд","Покупки и магазины","noun"],"pazarlamacı":["маркетолог","Профессии","noun"],"sayfa":["страница","Школа и канцтовары","noun"],"reklamcı":["рекламный агент","Профессии","noun"],"yönetici":["руководитель","Офис","noun"],"toplantı odası":["переговорная","Офис","noun"],"sunum":["презентация","Офис","noun"],"kâr":["прибыль","Покупки и магазины","noun"],"vergi":["налог","Предметы и вещи","noun"],"çalışan":["сотрудник","Офис","noun"],"müdür":["директор","Профессии","noun"],"kurumsal bankacılık":["банк для бизнеса","Финансы и банки","noun"],"ticari hesap":["расчётный счёт фирмы","Финансы и банки","noun"],"toplu ödeme":["массовый платёж","Финансы и банки","noun"],"maaş ödemesi":["выплата зарплаты","Финансы и банки","noun"],"vergi ödemesi":["уплата налога","Финансы и банки","noun"],"işlem onayı":["подтверждение операции","Финансы и банки","noun"],"onay yetkisi":["право подтверждать операции","Финансы и банки","noun"],"yetkili kullanıcı":["уполномоченный пользователь","Финансы и банки","noun"],"tedarikçi ödemesi":["оплата поставщику","Финансы и банки","noun"],"tahsilat":["получение оплаты","Финансы и банки","noun"]};
  const normalize = s => s.trim().normalize('NFC').toLocaleLowerCase('tr-TR');
  const searchable = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').trim();
  const compiled = {};
  for(const [slug,list] of Object.entries(groups)) {
    compiled[slug] = Object.entries(list).map(([title,line]) => ({title,keys:line.split('|')}));
  }
  const titles = slug => compiled[slug]?.map(g => g.title) || [];
  // До загрузки словаря в индекс уже входят ключи из смежных тем.
  const keys = slug => compiled[slug]?.flatMap(g=>g.keys) || [];
  // Ссылка на слово из другой темы не требует загрузки всей темы и второй записи в базе.
  function resolve(slug,local,all) {
    const exact=all instanceof Map ? all : new Map(all.map(w=>[w.tr,w]));
    const localKeys=new Set(local.map(w=>w.tr));
    const covered=new Set();
    const result=[];
    for(const {title,keys} of compiled[slug] || []){
      const words=[];
      for(const key of keys){
        covered.add(normalize(key));
        if(localKeys.has(key)) words.push(exact.get(key));
        else if(links[key] && CATEGORY_SLUG[links[key][1]]!==slug){
          const [ru,theme,pos]=links[key];
          words.push(exact.get(key) || {tr:key,ru,theme,pos,linked:true});
        }
      }
      if(words.length)result.push({title,words});
    }
    const other=local.filter(w=>!covered.has(normalize(w.tr)) || !compiled[slug]?.some(g=>g.keys.includes(w.tr)));
    if(other.length) result.push({title:'Свои слова',words:other});
    return result;
  }
  function combine(sections,names){
    const byKey=new Map();
    for(const section of sections){
      if(names.size && !names.has(section.title)) continue;
      for(const w of section.words) byKey.set(w.tr,w);
    }
    return Array.from(byKey.values());
  }
  return {titles,keys,resolve,combine,searchable};
})();

// Новая тема хранит слова в собственной категории, а старые записи берёт по ссылкам.
// Файл загружается между словарём и основным экраном игры.
if (typeof CATEGORIES!=="undefined" && typeof CATEGORY_SLUG!=="undefined") {
  const title = "Финансы и банки";
  if (!CATEGORIES.includes(title)) CATEGORIES.push(title);
  CATEGORY_SLUG[title] = "finance";

  if (typeof document!=="undefined") document.addEventListener("DOMContentLoaded", () => {
    if (typeof CATEGORY_EMOJI!=="undefined") CATEGORY_EMOJI[title] = "🏦";
    const catalog = document.getElementById("catalog-grid");
    const heading = document.getElementById("category-title");
    const portrait = document.getElementById("category-portrait");
    if (!catalog || !heading || !portrait) return;
    // У новой темы своя миниатюра вне сетки 6 × 6 исходного каталога.
    function decorate(picture) {
      picture.style.backgroundImage='url("assets/iznik/mini-56.webp")';
      picture.style.backgroundSize="500% 500%";
      picture.style.backgroundPosition="0% 0%";
    }
    function updateCatalog(){
      for (const card of catalog.querySelectorAll(".iz-theme")) {
        if (card.querySelector(".name")?.textContent===title) decorate(card.querySelector(".topic-picture"));
      }
    }
    const start=document.createElement("button");
    const label="Практика · Банкомат и мобильный банк →";
    start.id="bank-launch";
    start.type="button";
    start.style.cssText="width:100%;white-space:normal;min-height:48px;padding:12px 15px;background:linear-gradient(125deg,#ffe9ac,#eab969);color:#11373c;border:1px solid #fff1b8;border-radius:14px;font-size:16px;font-weight:700";
    start.addEventListener("click",async()=>{
      start.disabled=true;
      try{
        const {startPractice}=await import("./bank-practice.js");
        if(start.isConnected && document.body.dataset.screen==="category")startPractice(speak);
      }catch(error){start.textContent="Практика не загрузилась · Попробовать снова";console.warn(error)}
      finally{start.disabled=false}
    });
    function updateCategory() {
      if (heading.textContent===title) {
        decorate(portrait);
        start.textContent=label;
        heading.closest(".category-header-row").after(start);
      } else if(start.isConnected) {
        start.remove();
        // Размер и позицию при смене темы уже пересчитал основной каталог.
        portrait.style.removeProperty("background-image");
      }
    }
    new MutationObserver(updateCatalog).observe(catalog,{childList:true});
    new MutationObserver(updateCategory).observe(heading,{childList:true});
    updateCatalog();
    updateCategory();
  },{once:true});
}
