// Представление колоды для маджонга. Не записывает ничего в IndexedDB.
const Iznik = (() => {
  const sheets = [
    'nar limon üzüm çilek armut lale ayçiçeği lavanta gül kaktüs kedi at tilki kelebek arı baykuş martı papağan flamingo kartal anahtar hediye elmas inci fener',
    'çay kahve ekmek bal peynir ev kitap saat şemsiye çanta bisiklet tren araba uçak tekne okumak yazmak koşmak uyumak yüzmek içmek yürümek gülmek ağlamak dans_etmek',
    'ananas avokado elma hindistan_cevizi karpuz kivi mandalina mango muz portakal vişne yaban_mersini şeftali ahududu böğürtlen erik feijoa incir kavun kayısı trabzon_hurması acı_biber balkabağı brokoli domates',
    'fasulye havuç mantar patates patlıcan salatalık sarımsak soğan şalgam bamya beyaz_lahana bezelye tatlı_biber dereotu enginar kabak karnabahar kereviz kuşkonmaz kırmızı_lahana marul pancar pırasa turp ıspanak',
    'diş_fırçalamak ütülemek bisiklet_sürmek şarkı_söylemek dinlemek doğramak rendelemek karıştırmak soymak sıkmak koklamak sarılmak beslemek yemek_yemek temizlemek oturmak itmek taşımak sıçramak sörf_yapmak çamaşır_asmak çizmek bağırmak uyanmak basketbol_oynamak',
    'fil aslan ayı köpek tavşan kaplan zebra zürafa panda maymun inek keçi koyun kurt domuz balina yunus balık ahtapot kaplumbağa kurbağa yılan ördek horoz güvercin',
    'akrep antilop boğa bufalo dana deniz_salyangozu deniz_yıldızı denizanası denizatı devekuşu evcil_hayvan fok gergedan geyik goril kobay hamster hindi hipopotam istiridye karaca kaz kedi_yavrusu kertenkele kirpi koç kunduz köpek_balığı kılıç_balığı leopar leylek mercan midye mors mürekkep_balığı penguen porsuk rakun salyangoz sincap sürü sırtlan sıçan tavuk timsah ton_balığı vatoz vaşak yaban_domuzu yengeç çakal çita şempanze yaban_ördeği yaban_tavşanı keklik bıldırcın sülün kuzu ardıç_kuşu ağaçkakan baykuşcuk bülbül doğan',
    'kanarya karga serçe tukan şahin kuş ateş_böceği bit böcek ipek_böceği karınca pire sinek sivrisinek tahta_kurusu uğur_böceği yusufçuk çekirge örümcek akçaağaç biberiye bitki diken fesleğen gövde huş_ağacı karanfil kök menekşe meşe nane orkide papatya sarmaşık sukulent söğüt tomurcuk zambak çam_ağacı çiçek çiçek_yaprağı çınar biber lahana roka yeşil_biber havuç_salatası domates_salatası çalı_fasulye mercimek taze_fasulye sakız_kabağı kapuska semizotu patates_salatası rezene ada ay ağaç bulut buz dal dalga damla',
    'atkı atlet ayakkabı bere bileklik bluz bot boxer ceket cep düğme elbise etek eşofman fermuar fular gömlek gözlük hırka kaban kazak kemer kolye kot kravat kapüşon küpe maske mont pelerin sandalet saç_bandı spor_ayakkabı sweatshirt sırt_çantası takım_elbise tayt taç terlik tişört tunik yağmurluk yüzük çizme çorap önlük şapka şort el_çantası sabahlık düz_ayakkabı topuklu_ayakkabı gece_elbisesi uzun_çorap yelek kasket külotlu_çorap tayyör mayo anorak gecelik pijama erkek_mayosu toka',
    'metro motosiklet otobüs taksi tramvay köprü tünel valiz havalimanı benzin_istasyonu vapur araba_vapuru cankurtaran_yeleği cankurtaran_sandalı trafik_ışığı direksiyon yaya_geçidi lastik akü buji emniyet_kemeri kalkış iniş __ aramak atmak bağlamak açmak beklemek boyamak dokunmak doldurmak duymak duş_almak düşmek fısıldamak bakmak gülümsemek imzalamak izlemek haşlamak kesmek kazanmak korkmak kırmak kızartmak okşamak onarmak pişirmek servis_etmek sevinmek susmak söndürmek sürmek süzmek tadına_bakmak tıraş_olmak utanmak yakalamak yakmak yalanmak yıkamak çalışmak çırpmak',
    'sardalya __ karides ıstakoz',
    'bektaşı_üzümü dut frenk_üzümü ayva kiraz palmiye tohum yaprak bardak blender bulaşık_makinesi buzdolabı bıçak davlumbaz dondurucu folyo fırın fırın_eldiveni fırın_tepsisi hardal kase kaşık kepçe kesme_tahtası kevgir kupa lavabo masa_örtüsü mikrodalga mutfak mutfak_tartısı peçete peçetelik raf rende runner sahan saklama_kabı spatula su_ısıtıcısı süzgeç tabak tahta tava tencere termos tezgâh çatal çekmece çırpıcı ölçü_kabı küçük_ekmek şişe sürahi kül_tablası yarım_şişe fincan_tabağı fincan kürdan pantolon palto spor_ceket bone tenis_ayakkabısı',
    'abajur apartman balkon battaniye duvar dış_kapı halı kanepe kapak kapı kilim klima komodin koridor lamba masa merdiven oturma_odası pencere perde sandalye sehpa tablo vazo yatak yatak_başlığı yatak_odası yorgan zemin çatı ütü şilte ayna banyo bornoz deterjan diş_macunu duş duş_perdesi duşakabin havlu küvet musluk paspas rezervuar sabun sünger tartı tuvalet_kağıdı tıraş_bıçağı çamaşır_makinesi çamaşır_sepeti çöp_kovası şampuan diş_fırçası manikür_takımı_(pilo) deri ipek kadife keten pamuk yün blucin_kumaşı dantel',
    'kıyafet takım erkek_elbisesi kösele_tabanlı kauçuk_tabanlı fanila iç_çamaşırı külot sütyen çarşaf erkek_külotu bayan_külotu korse çorap_(kadın) erkek_çorabı süet kauçuk kumaş fitilli_kadife havlu_kumaş saten şifon numara iki_yataklı oda yastık_kılıfı yatak_takımı yatak_örtüsü denize_bakan aseton leke_çıkarıcı yumuşatıcı bagaj biniş_kartı fren istasyon kaza park_yeri trafik yakıt yol kamara güverte deniz_otobüsü ehliyet hız_sınırı kavşak plaka vites çekici cam_sileceği yedek_lastiği tekerlek yağ_(motor) motor radyatör karbüratör harita güneş dağ gökkuşağı yanardağ şelale şimşek',
    'gök gölge yıldız ışık bulutlu donmak gök_gürültüsü güneşli kar karlı rüzgar rüzgarlı sağanak_yağmur sis sisli soğuk yağmak yağmur yağmurlu don deprem fırtına gayzer heyelan hortum kasırga kuraklık sel ilkbahar yaz sonbahar kış mevsim deniz kum okyanus plaj sahil nehir göl orman tarla toprak vadi çöl kır zeytinlik çalı çim çimen ot doğa durak otobüs_durağı gemi hız şerit radar arıza vites_kutusu vantilatör_kayışı tavan nevresim vize',
    'antep_fıstığı badem ceviz fındık kaju kestane makademya pekan_cevizi yer_fıstığı arpa bulgur buğday kinoa kırmızı_mercimek mısır nohut pilav pirinç yeşil_mercimek yulaf çavdar ayran ayçiçek_yağı beyaz_peynir kaşar_peyniri krema lor_peyniri süt tereyağı yoğurt yumurta zeytin zeytinyağı baharat karabiber kekik kimyon kişniş köri maydanoz reyhan safran sumak tarçın toz_biber tuz yenibahar zencefil zerdeçal un şeker reçel pekmez sirke sos tahin taze_soğan çekirdek marmelat turşu yeşil_zeytin susam_yağı pazı kırmızı_biber',
    'balık_fileto biftek dana_eti deniz_ürünü domuz_eti et hindi_eti jambon kebap kuzu_eti köfte kıyma pirzola salam sosis sucuk tandır tavuk_şiş tas_kebap dana_pirzola ciğer böbrek sığır_eti_kızartma fileto dil_(yemek) ançüez tuzlanmış_domuz_eti havyar kılıç_balığı_füme som_balığı_füme yılan_balığı_füme pavurya börek hamburger kahvaltı kek makarna pasta patates_püresi salata çorba jambon_ve_yumurta rafadan_yumurta katı_yumurta kabuksuz_haşlanmış_yumurta haşlanmış_yumurta omlet mantarlı_omlet yeşillikli_omlet peynirli_omlet ispanaklı_omlet tavada_yumurta patlıcan_salatası yeşillikli_börek patatesli_börek mantı kıymalı_börek gözleme bezelye_çorbası tavuk_suyu soğan_çorbası mercimek_çorbası domates_çorbası sebze_çorbası',
    'bira bitki_çayı bitter_çikolata enerji_içeceği gazlı_içecek maden_suyu meyve_suyu smoothie soda su tonik ısırgan_suyu şampanya şarap greyfurt_suyu komposto kahveli_pasta krem_karamel bademli_kurabiye şurupla_karıştırılmış_süt dondurma fındıklı_pasta kadın_göbeği_tatlısı muhallebi erikli_pasta sufle pеynir_pastası turta baharatlı_pasta elmalı_pasta meyve_salatası meyveli_turta krem_şokola portakal_suyu konyak vermut beyaz_(şarap) köpüklü_(şarap) kırmızı_(şarap) viski votka cin-tonik likör limonata elma_suyu porto rom elma_şarabı buzlu_çay sütlü_kakao çay_limonlu sütlü_(çay) menü hesap paket_servis kuver bahşiş çay_demlemek patates_çorbası pirinç_çorbası mısır_çorbası havuç_çorbası peynir_çorbası un_çorbası',
    'akrilik_boya cetvel defter eskiz eskiz_defteri günlük heykel kalem kalem_kutusu kalemlik kalemtıraş kantin kağıt keçeli_kalem kitaplık kolaj konferans_salonu kırtasiye laboratuvar manzara mezuniyet müzik natürmort not okul_çantası palet pastel_boya portre resim silgi sulu_boya sınıf sıra tahta_kalemi tebeşir tuval yapıştırıcı yağlı_boya şövale mektup_zarfı boya_kutusu kartpostal seloteyp __ tükenmez_kalem dolmakalem bloknot oyun_kağıdı arşiv askılık ataç beyaz_tahta delgeç dizüstü_bilgisayar dosya dosya_dolabı düzeltme_bandı flipchart fosforlu_kalem fotokopi_makinesi harici_disk hesap_makinesi kablo kartvizit',
    'klasör klips koltuk lazer_işaretçi mürekkep pano projeksiyon raptiye resepsiyon sunum tarayıcı toplantı_odası usb_bellek uzatma_kablosu yapışkan_not yazıcı zarf zımba uçak_postası arı_kovanı __ bilet bilgisayar cep_telefonu kargo kimlik kulaklık kum_havuzu kutu makas mektup pasaport posta_kutusu pul sahne taş telefon torba yangın çöp_kutusu video_kaseti boş_kaset video_(cihaz) hoparlör ampul oto_radyosu teyp sigorta_(elektrik) adaptör portatif_televizyon radyo pil pil_şarj_aleti hafıza_kartı objektif __ usb_kablo kibrit kova_(oyuncak) oyuncak_araba oyuncak_bebek kürek_(oyuncak) deniz_topu boyama_kitabı',
    'allık ayak_kremi aydınlatıcı banyo_tuzu bronzer cımbız deodorant dudak_balzamı dudak_parlatıcısı duş_jeli düzleştirici el_kremi epilatör eyeliner fondöten fırça göz_farı göz_kremi güneş_kremi kapatıcı kaş_jeli kaş_kalemi kil_maskesi köpük makyaj_bazı makyaj_fırçası makyaj_sabitleyici makyaj_süngeri maskara maşa micellar_su nemlendirici parfüm peeling pudra ruj saç_kremi saç_kurutma_makinesi saç_spreyi saç_tokası serum takma_tırnak tarak temizleme_jeli törpü tıraş_makinesi tırnak_makası vücut_losyonu vücut_yağı yüz_kremi yüz_maskesi saç_fırçası bigudi göz_kalemi tıraş_kremi saç_boyası tıraş_fırçası manikür fönleme perma oje makyaj vücut_spreyi kuru_şampuan',
    'akik ametist kehribar mücevher oniks opal safir topaz turkuaz yakut yeşim zirkon zümrüt gümüş bakır bronz bilezik broş iğne_(mücevher) kravat_iğnesi kesme_cam kol_düğmesi nişan_yüzüğü alyans_yüzük gümüş_çatal_bıçak_kaşık kristal zincir tespih mücevher_kutusu pandantif çatal_bıçak_takımı çalar_saat cep_saati kol_saati kol_saati_kayışı dijital_saat amerikan_futbolu badminton basketbol beyzbol bilardo boks bowling buz_hokeyi curling dama dambil dart eldiven forma futbol golf ip jetski kano kask kayak kaydırak kondisyon_bisikleti koşu_bandı madalya masa_tenisi mat paten',
    'kapatmak konuşmak binmek öğrenmek söylemek sohbet_etmek sormak açıklamak kapanmak açılmak girmek çıkmak inmek kalkmak yatmak dinlenmek almak koymak toplamak tutmak göstermek görmek işitmek not_almak giyinmek giymek banyo_yapmak kurulanmak yıkanmak çamaşır_yıkamak silmek fırçalamak kahvaltı_yapmak yemek tatmak kaynatmak fırınlamak sotelemek ezmek ısıtmak araba_park_etmek durmak dönmek geç_kalmak gitmek gelmek seyahat_etmek uçmak satın_almak satmak ödemek para_çekmek para_yatırmak paket_yapmak oynamak spor_yapmak kızmak şaşırmak üzülmek yorulmak hayal_etmek susamak tanışmak yardım_etmek',
    'alçalmak anlatmak araştırmak artmak arıtmak azalmak ağrımak başarmak başlamak beslenmek beğenmek bitirmek buluşmak büyümek cevap_vermek cıvıldamak davet_etmek denemek değiştirmek dilemek dosyalamak dönüş_yapmak düzeltmek eğlenmek eşleştirmek gezinmek hazırlamak hesaplamak hızlanmak incelemek indirmek işaretlemek karşılaştırmak kaşımak kirletmek kokmak kopyalamak korumak ovmak paylaşmak planlamak saklamak sarmak sergilemek seyretmek sinyal_vermek süslemek sıralamak tartışmak tedavi_etmek teşekkür_etmek vurmak yalamak yansımak yavaşlamak yazdırmak yüklemek yükselmek çağırmak çevirmek öpmek ötmek ısınmak karşılamak',
    'soyunmak bekletmek borçlanmak boşanmak bırakmak dağılmak demek değişmek dinmek dolaşmak doğmak düzenlemek ezberlemek genişlemek gevelemek gezmek geçmek hareket_etmek hatırlatmak heyecanlanmak hoşlanmak ilerlemek izin_vermek kabul_etmek karar_vermek katılmak kaybolmak kırılmak merak_etmek pişman_olmak rahatlamak söz_vermek tamamlamak tekrar_etmek temas_etmek varmak yaklaşmak yalan_söylemek yolculuk_yapmak yolda_kalmak çalmak çıkarmak önlemek öpüşmek övmek özür_dilemek şaka_yapmak bitmek destek_olmak eksilmek yolda_olmak araba_kiralamak sakatlanmak vücut_geliştirmek yarışmak alışveriş_yapmak bulmak evlenmek getirmek götürmek kavga_etmek seçmek vermek çözmek'
  ];
  const pictures = new Map();
  sheets.forEach((line, sheet) => line.split(' ').forEach((key, cell) => {
    if(key!=='__') pictures.set(key.replace(/_/g,' '), {sheet, cell});
  }));
  pictures.set('kukumav',pictures.get('baykuşcuk'));
  pictures.set('frambuaz',pictures.get('ahududu'));
  for(const [alias,original] of [['gökyüzü','gök'],['ırmak','nehir'],['ormanlık','orman'],['güz','sonbahar']]){
    pictures.set(alias,pictures.get(original));
  }
  for(const [alias,original] of [
 [
  "bant",
  "seloteyp"
 ],
 [
  "kalemtraş",
  "kalemtıraş"
 ],
 [
  "kurşun kalem",
  "kalem"
 ],
 [
  "not defteri",
  "bloknot"
 ],
 [
  "rimel",
  "maskara"
 ],
 [
  "yüz pudrası",
  "pudra"
 ],
 [
  "far",
  "göz farı"
 ],
 [
  "nemlendirici krem",
  "nemlendirici"
 ],
 [
  "laptop",
  "dizüstü bilgisayar"
 ],
 [
  "firuze",
  "turkuaz"
 ],
 [
  "uzatma kordonu",
  "uzatma kablosu"
 ],
 [
  "koyun eti",
  "kuzu eti"
 ],
 [
  "bonfile",
  "biftek"
 ],
 [
  "sığır eti",
  "dana eti"
 ],
 [
  "sığır",
  "dana eti"
 ],
 [
  "yolculuk etmek",
  "yolculuk yapmak"
 ],
 [
  "şakalamak",
  "şaka yapmak"
 ],
 [
  "yardım almak",
  "yardım etmek"
 ]
]){
    pictures.set(alias,pictures.get(original));
  }
  const lower = s => s.trim().normalize('NFC').toLocaleLowerCase('tr-TR');
  // Проверенные формы. Не срезаем -lar и -ler у произвольных слов (например fular).
  const forms = new Map([
    ['ayakkabı düz ökçeli','düz ayakkabı','туфли без каблука'],
    ['ökçeli','topuklu ayakkabı','туфли на каблуке'],['sutyen','sütyen','бюстгальтер'],
    ['deri (materyal)','deri','кожа'],['süet (materyal)','süet','замша'],['kauçuk (materyal)','kauçuk','резина'],
    ['kumaş (materyal)','kumaş','ткань'],['kot, blucin','kot','джинсы'],['manto, palto','palto','пальто'],
    ['istakoz','ıstakoz','омар'],['baykuşcuk','kukumav','сыч'],
    ['ovmek','ovmak','растирать'],['ısınılmak','ısınmak','греться'],['flat','rezene','фенхель'],
    ['gölgen','gölge','тень'],['guinea pig','kobay','морская свинка'],['filler','fil','слон'],['elbiseyi','elbise','платье'],['diş etleri','diş eti','десна'],
    ['çarpışan arabalar','çarpışan araba','машинка на автодроме'],
    ['botanik bahçeleri','botanik bahçesi','ботанический сад'],['madeni paralar','madeni para','монета'],
    ['el sanatları','el sanatı','ремесло'],['makyaj fırçaları','makyaj fırçası','кисть для макияжа'],
    ['cam silecekleri','cam sileceği','стеклоочиститель'],['deniz ürünleri','deniz ürünü','морепродукт'],
    ['haşlanmış yumurtalar','haşlanmış yumurta','варёное яйцо'],['rafadan yumurtalar','rafadan yumurta','яйцо всмятку'],
    ['tavada kızarmış yumurtalar','tavada yumurta','яичница'],['katı yumurtalar','katı yumurta','яйцо вкрутую'],
    ['dana pirzolalar','dana pirzola','телячья отбивная'],['böbrekler','böbrek','почка'],
    ['yeşil zeytinler','yeşil zeytin','зелёная оливка'],['öğrenciler','öğrenci','студент'],
    ['özürlüler','engelli','человек с инвалидностью'],['dövüş sporları','dövüş sporu','единоборство'],
    ['şakalar yapmak','şaka yapmak','шутить'],['ailem','aile','семья'],['arkadaşım','arkadaş','друг'],
    ['çocuklarım','çocuk','ребёнок'],['karım','karı','жена'],['kocam','koca','муж'],['eşim','eş','супруг или супруга'],
    ['kızım','kız','дочь, девочка'],['oğlum','oğul','сын'],['demiş','demek','сказать'],
    ['geçiyor','geçmek','проходить'],['ispanak','ıspanak','шпинат'],['pantalon','pantolon','брюки'],
    ['sarmısak','sarımsak','чеснок'],['kavun (meyve)','kavun','дыня'],['ev (yer)','ev','дом'],
  ].map(([from,tr,ru]) => [from,{tr,ru}]));
  // Фразы и устойчивые термины с внутренним множественным числом не упрощаем механически.
  const skip = new Set(['güzel sanatlar','deniz ürünleri kokteyli','lütfen zili çalınız','çekiniz','itiniz',
    'hoş bulduk','hoş geldin','yüzünde','ona','benim','karşısındaki',
    'üzümsü','persimmon','giriş serbest (bedava)','köpek var','içilmez','yer yok','yalnızca yetkili personel girişi']);
  const corrections = new Map([['yemek','еда / есть'],['kavun','дыня'],['yiyecek','еда'],['tadım','дегустация'],
    ['kivi','киви'],['beyaz lahana','белокочанная капуста'],['çay','чай'],['saat','часы, час']]);
  const fixes={
    'binmek':['садиться','садиться в транспорт'],'söylemek':['говорить','сказать'],
    'demek':['сказать','сказать, значить'],'giymek':['одевать','надевать'],'durmak':['останавливать','останавливаться'],
    'anlatmak':['рассказывать, объяснять','рассказывать'],'yazdırmak':['печать','распечатывать'],
    'dönüş yapmak':['поворот делать','совершать поворот'],'pilav':['рис','плов'],
    'pirinç':['рис / латунь','рис'],'pavurya':['крабы','краб'],'salam':['салам','колбаса'],
    'antep fıstığı':['фисташки','фисташка'],'mektup zarfı':['конверты','конверт для письма'],
    'baca':['труба','дымоход'],'flaş':['флэш','фотовспышка'],'boş kaset':['пустую кассету','чистая кассета'],
    'çim':['травa','трава'],
    'leylek':['журавль','аист'],'sürü':['сарая','стадо'],'yengeç':['рак','краб'],
    'sıçan':['крыса, мышь','крыса'],'mürekkep balığı':['кальмар','каракатица'],
    'ardıç kuşu':['сойка','дрозд'],'şahin':['сокол','канюк'],'kızmak':['злить','сердиться'],
    'yalanmak':['обманывать','облизываться'],'kapuska':['капуста','тушёная капуста'],
    'pamuklu':['хлопок','хлопчатобумажный'],'karides':['креветки','креветка'],
    'fincan tabağı':['соусница','блюдце'],'apartman':['квартира','многоквартирный дом'],
    'ceket':['куртка','пиджак'],'kupa':['чашка','кружка'],'kazanmak':['выигрывать','выигрывать'],
    'fular':['палантин','шейный платок'],'patiska':['батист','хлопчатобумажное полотно'],
  };
  function deck(source, all=source) {
    const known=new Map(all.map(w=>[lower(w.tr),w])), chosen=new Map();
    for(const w of source){
      const key=lower(w.tr);
      if(skip.has(key))continue;
      let base=forms.get(key);
      if(key==="kubbe" && w.ru==="капюшон") base={tr:"kapüşon",ru:w.ru};
      if(key==="domuz" && w.ru==="свинина") base={tr:"domuz eti",ru:"свинина"};
      if(!base && w.pos==='noun' && /(?:lar|ler)$/.test(key)){
        const one=known.get(key.slice(0,-3));
        if(one && one.pos==='noun')base=one;
      }
      const id=lower(base?base.tr:w.tr);
      if(chosen.has(id)&&base)continue;
      const canonical=known.get(id);
      const word=base ? {...w,...base,icon:canonical?.icon||null} : {...w};
      if(corrections.has(id)&&['едая','дыни','еду','пробовать','чай / речка','час, часы'].includes(word.ru))word.ru=corrections.get(id);
      if(fixes[id]?.[0]===word.ru)word.ru=fixes[id][1];
      if(id==='okumak')word.tr=id;
      // Статистика остаётся у записи, из которой игрок выбрал слово.
      word.progressKey=w.tr;
      chosen.set(id,word);
    }
    return [...chosen.values()];
  }
  const poses={
    'arasında':[[27,27],[[2,18,12,18],[40,18,12,18]]],
    'altında':[[27,37],[[5,14,44,8]]],
    'üstünde':[[27,15],[[5,23,44,9]]],
    'yanında':[[11,29],[[23,16,25,25]]],
    'içinde':[[27,27],[[6,6,42,42]]],
    'dışında':[[45,11],[[3,16,32,33]]]
  };
  const traces={
    hissetmek:'M1 12H13L16 7L21 17L26 2L31 22L35 12H53',
    düşünmek:'M5 19Q0 10 11 11Q10 1 20 5Q26 -1 32 5Q45 0 44 10Q56 14 46 19H13M13 22L10 23',
    hatırlamak:'M9 10Q14 1 25 2Q41 3 39 13Q39 22 26 22Q17 21 17 14Q18 7 26 9Q31 10 28 14M8 4L9 11L16 10',
    sevmek:'M27 22C-2 5 20 -5 27 7C34 -5 56 5 27 22Z',
    anlamak:'M15 12L24 21L40 3',
    güvenmek:'M27 2L40 6Q40 17 27 22Q14 17 14 6Z',
    özlemek:'M2 15Q10 2 18 15T34 15T50 15'
  };
  const jewel=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#cf3344" stroke="#8b3623" stroke-width="1"/><circle cx="'+(x-2)+'" cy="'+(y-2)+'" r="1.9" fill="#ffe3be"/>';
  function node(parent,cls){
    const el=document.createElement('span');el.className=cls;parent.appendChild(el);return el
  }
  const sheetsReady = new Map();
  function verifySheet(url){
    if(!sheetsReady.has(url)){
      sheetsReady.set(url,new Promise(resolve=>{
        const probe=new Image();
        probe.onload=()=>resolve(true);
        probe.onerror=()=>{sheetsReady.delete(url);resolve(false)};
        probe.src=url;
      }));
    }
    return sheetsReady.get(url);
  }
  const custom=new Set();
  try { for(const k of JSON.parse(localStorage.getItem("iz-custom")||"[]"))custom.add(k) } catch {}
  function preferCustom(tr){
    custom.add(lower(tr));
    localStorage.setItem("iz-custom",JSON.stringify([...custom]));
  }
  // Эти понятия трудно различить на маленьком рисунке без подписи.
  const captioned = new Set([
    'açmak','oturmak','dinlemek','duymak','izlemek','bakmak','çalışmak','yazmak','okumak',
    'sürmek','kazanmak','beklemek','bağlamak','söndürmek','yakmak','dokunmak','taşımak','aramak',
    'yakalamak','sevinmek','utanmak','gülmek','gülümsemek','susmak','pişirmek','temizlemek',
    'yıkamak','soymak','doğramak','kesmek','haşlamak','kızartmak','tadına bakmak','uyanmak',
    'koklamak','atmak','doldurmak','çizmek','servis etmek','onarmak','imzalamak','bağırmak','fısıldamak',
    'gök','gökyüzü','gölge','ışık','bulutlu','donmak','gök gürültüsü','güneşli',
    'kar','karlı','rüzgar','rüzgarlı','sağanak yağmur','sis','sisli','soğuk',
    'yağmak','yağmur','yağmurlu','don','deprem','fırtına','heyelan','hortum','kasırga',
    'kuraklık','sel','ilkbahar','yaz','sonbahar','güz','kış','mevsim','deniz','okyanus',
    'plaj','sahil','tarla','toprak','kır','zeytinlik','çim','çimen','ot','doğa',
    'durak','otobüs durağı','hız','şerit','arıza','vites kutusu','vantilatör kayışı','tavan','nevresim','vize',
    'vişne','kiraz','dut','böğürtlen','frenk üzümü','yaban mersini',
    'kupa','fincan','tabak','fincan tabağı','tava','sahan','tezgâh',
    'halı','kilim','lamba','abajur','kapı','dış kapı','banyo','küvet',
    'ipek','kadife','keten','deri','pamuk','yün','dantel','blucin kumaşı',
    'süet','kauçuk','kumaş','fitilli kadife','havlu kumaş','saten','şifon',
    'takım','kıyafet','fanila','iç çamaşırı','çarşaf','numara','oda','yatak örtüsü',
    'aseton','leke çıkarıcı','yumuşatıcı','plaka','vites','yakıt','trafik','kaza'
  ]);
  // Сходные действия, блюда и материалы требуют подписи. Для однозначных
  // изображений оставляем всю лицевую сторону свободной.
  const clearArt=new Set((
    'mısır süt yumurta tereyağı zeytin hamburger makarna salata çorba bira su dondurma '+
    'cetvel kalem kalemtıraş kitaplık palet silgi tebeşir yapıştırıcı şövale ataç delgeç '+
    'projeksiyon tarayıcı yazıcı zarf zımba kulaklık makas telefon ampul pil kibrit '+
    'cımbız parfüm ruj tarak bigudi oje koltuk kask dambil madalya dart kano '+
    'bilezik broş zincir bilardo bowling uçmak öpmek'
  ).split(' '));
  const shortCaption=new Map(Object.entries({
    binmek:'садиться',inmek:'высаживаться',yemek:'есть',yatmak:'ложиться',ağrımak:'болеть',
    söylemek:'сказать',susamak:'хотеть пить',sarmak:'оборачивать',tatmak:'пробовать',
    seyretmek:'смотреть',sürmek:'водить',doğramak:'нарезать',söndürmek:'тушить',yakmak:'зажигать',
    kırtasiye:'канцтовары',kek:'кекс',börek:'пирог',karides:'креветка',pirzola:'отбивная',
    'katı yumurta':'вкрутую','rafadan yumurta':'всмятку','kabuksuz haşlanmış yumurta':'яйцо-пашот',
    'spor yapmak':'тренироваться','yemek yemek':'есть','çalışmak':'работать',kalkmak:'вставать',
    pişirmek:'готовить',soymak:'чистить',sıra:'парта',bilet:'билет',defter:'тетрадь',sınıf:'класс',
    düzleştirici:'утюжок',maskara:'тушь',rimel:'тушь','göz farı':'тени','saç kurutma makinesi':'фен'
  }));
  function art(el,tile,large=false,onMissing){
    const k=lower(tile.tr),pic=pictures.get(k);
    if(tile.icon && custom.has(k))return false;
    if(pic && !(k==='domuz' && !/свинья|порос/.test(tile.ru))){
      const {sheet,cell}=pic;
      const cuts={
        0:[0,251,497,735,982,1254],1:[0,251,504,738,989,1248],4:[0,262,520,762,1007,1254],
        6:[0,158,318,487,648,804,955,1104,1254],7:[0,164,333,496,655,810,960,1103,1254],
        8:[0,158,324,491,644,804,955,1104,1254],9:[0,164,334,500,667,820,967,1110,1254],
        11:[0,159,319,489,663,822,973,1116,1254],
        12:[0,176,358,540,694,879,999,1135,1254],
        13:[0,162,321,489,657,818,973,1118,1254]
      };
      const side=sheet===10?2:sheet>=6?8:5;
      const cut=cuts[sheet]||Array.from({length:side+1},(_,i)=>i);
      const row=Math.floor(cell/side), height=cut[row+1]-cut[row];
      const a=node(el,'iz-art');
      const caption=!large && (captioned.has(k) || (sheet>=15 && !clearArt.has(k)));
      if(caption){
        a.classList.add("iz-art-captioned");
        label(el,shortCaption.get(k)||tile.ru,'ru');
      }
      const url='assets/iznik/mini-'+sheet+'.webp';
      a.style.backgroundImage='url("'+url+'")';
      if(typeof Image!=="undefined") verifySheet(url).then(ok=>{
        if(ok || !a.isConnected) return;
        a.remove();
        if(onMissing)onMissing();
        else if(large) el.style.display="none";
        else {if(!caption)label(el,tile.ru,'ru');fit(el)}
      });
      a.style.backgroundSize=side*100+'% '+100*cut[side]/height+'%';
      a.style.backgroundPosition=(cell%side)*100/(side-1)+'% '+100*cut[row]/(cut[side]-height)+'%';
      return true;
    }
    if(Object.prototype.hasOwnProperty.call(poses,k)){
      const [[x,y],rects]=poses[k];
      const frame=rects.map(([a,b,w,h])=>'<rect x="'+a+'" y="'+b+'" width="'+w+'" height="'+h+'" rx="3" fill="'+(k==='içinde'||k==='dışında'?'none':'#156569')+'" stroke="#bb872a" stroke-width="2.5"/>').join('');
      node(el,'iz-art').innerHTML='<svg viewBox="0 0 54 54">'+frame+jewel(x,y,7)+'</svg>';
      return true;
    }
    if(Object.prototype.hasOwnProperty.call(traces,k)){
      node(el,'iz-trace').innerHTML='<svg viewBox="0 0 54 24"><path d="'+traces[k]+'" stroke="#a93a35" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" fill="none"/></svg>';
      if(!large)label(el,tile.ru,'ru');
      return true;
    }
    return false;
  }
  // Мягкие переносы добавляются только в подпись. Словарь, поиск, пары и озвучка
  // получают исходное слово. На телефоне системных словарей переносов может не быть.
  const breaks = new Map([
    "мно-же-ство","мень-ше","боль-ше","коли-чество","сколь-ко","немно-го",
    "кото-рый","сле-ду-ю-щий","ще-пот-ка","упа-ков-ка","шту-ка","кар-тон",
    "че-ло-век","дей-ствие","чув-ство-вать","транс-порт","ис-кус-ство"
  ].map(s=>[s.replace(/-/g,""),s]));
  function wrapWord(word,lang){
    if(word.length<5)return word;
    const letters=word.toLocaleLowerCase(lang);
    const preferred=breaks.get(letters);
    const points=[];
    if(preferred){
      let p=0;
      for(const part of preferred.split("-").slice(0,-1))points.push(p+=part.length);
    }else{
      const vowels=lang==="tr"?/[aeıioöuü]/g:/[аеёиоуыэюя]/g;
      const positions=Array.from(letters.matchAll(vowels),m=>m.index);
      for(let i=1;i<positions.length;i++){
        const left=positions[i-1],right=positions[i];
        // В турецком последняя согласная перед гласной начинает новый слог.
        let p=Math.max(left+1,right-1);
        if(lang==="ru" && /[йьъ]/.test(letters[p]))p++;
        if(p>=2 && p<=word.length-2)points.push(p);
      }
    }
    for(const p of points.reverse())word=word.slice(0,p)+"\u00ad"+word.slice(p);
    return word;
  }
  function label(el,word,lang){
    const span=node(el,'iz-label');
    span.textContent=word;span.lang=lang;
    span.style.fontSize="16px";
  }
  // Одинаковые замеры до масштабирования стола. Сначала используем высоту кости,
  // затем уменьшаем только те подписи, которые по-прежнему не помещаются.
  function fitAll(elements){
    let labels=[];
    for(const el of elements){
      const text=el.querySelector('.iz-label');
      if(!text)continue;
      const picture=el.querySelector('.iz-art-captioned');
      const max=picture?26:el.querySelector('.iz-trace')?41:60;
      const word=text.textContent.replace(/\u00ad/g,"");
      if(text.textContent!==word)text.textContent=word;
      text.style.overflowWrap="normal";
      text.style.fontSize=(max===26?13:16)+"px";
      labels.push({text,max,word,picture});
    }
    const overflows=({text,max})=>text.scrollHeight>max||text.scrollWidth>54;
    labels=labels.filter(overflows);
    for(const {text,word} of labels){
      text.textContent=word.replace(/[а-яё]+|[a-zçğıöşüİ]+/giu,w=>wrapWord(w,text.lang));
    }
    for(let step=0;step<23 && labels.length;step++){
      labels=labels.filter(overflows);
      for(const item of labels){
        const {text,picture}=item;
        const size=parseFloat(text.style.fontSize);
        if(size<=11 && picture && item.max===26){
          picture.classList.add("iz-compact");
          item.max=38;
        }else if(size<=10 && text.style.overflowWrap!=="anywhere"){
          text.style.overflowWrap="anywhere";
        }else if(size>6){
          text.style.fontSize=(size-.5)+"px";
        }
      }
    }
  }
  function fit(el){fitAll([el])}
  let statusPort;
  function checkOffline(){
    const el=document.getElementById("iz-ready");
    if(!el) return;
    el.hidden=false;
    const sw=navigator.serviceWorker;
    if(!sw || typeof MessageChannel==="undefined"){
      el.textContent="В этом режиме нельзя проверить доступ без сети";
      return;
    }
    sw.addEventListener("controllerchange",checkOffline);
    el.textContent="Проверяю доступ без сети…";
    statusPort?.close();
    const channel=new MessageChannel();
    statusPort=channel.port1;
    const wait=setTimeout(()=>{
      if(statusPort===channel.port1) el.textContent="Открой игру с интернетом и дождись обновления";
    },8000);
    statusPort.onmessage=({data})=>{
      clearTimeout(wait);
      if(statusPort!==channel.port1) return;
      el.textContent=data===true ? "✓ Маджонг доступен без интернета" : "Для загрузки слов и картинок нужен интернет";
      channel.port1.close();
    };
    sw.controller?.postMessage("iznik-status-v47",[channel.port2]);
  }
  return {deck,art,label,fit,fitAll,checkOffline,preferCustom};
})();
