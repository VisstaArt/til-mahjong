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
    'soyunmak bekletmek borçlanmak boşanmak bırakmak dağılmak demek değişmek dinmek dolaşmak doğmak düzenlemek ezberlemek genişlemek gevelemek gezmek geçmek hareket_etmek hatırlatmak heyecanlanmak hoşlanmak ilerlemek izin_vermek kabul_etmek karar_vermek katılmak kaybolmak kırılmak merak_etmek pişman_olmak rahatlamak söz_vermek tamamlamak tekrar_etmek temas_etmek varmak yaklaşmak yalan_söylemek yolculuk_yapmak yolda_kalmak çalmak çıkarmak önlemek öpüşmek övmek özür_dilemek şaka_yapmak bitmek destek_olmak eksilmek yolda_olmak araba_kiralamak sakatlanmak vücut_geliştirmek yarışmak alışveriş_yapmak bulmak evlenmek getirmek götürmek kavga_etmek seçmek vermek çözmek',
    "adliye alışveriş_merkezi anaokulu atlıkarınca atölye bahçe bank belediye bilet_gişesi bulvar cami deniz_feneri dönme_dolap dönme_salıncak galeri hız_treni itfaiye kafe konser_salonu köy kütüphane liman lunapark müze okul otel otoban park pazaryeri posta restoran sinema sokak spor_salonu stadyum tarihi_yer tiyatro tuvalet çarpışan_araba çay_bahçesi üniversite şehir bisiklet_yolu bekleme_odası kule botanik_bahçesi bağ saray ticaret_merkezi fabrika şato bina hayvanat_bahçesi kaynak_(su) kale manastır opera_binası abide geçit mağara meydan harabe parlamento_binası büyükelçilik",
    "alışveriş alışveriş_listesi asansör banka_kartı bankamatik banknot bozuk_para cüzdan deneme_kabini fatura fiyat_etiketi fiş kasa kredi_kartı market mağaza nakit poşet satıcı sepet tasarruf yemek_katı yürüyen_merdiven şarküteri antikacı_dükkanı bakkal_dükkanı halıcı hediye_dükkanı ayakkabı_mağazası manav gözlükçü kuaför_(dükkan) çamaşırhane balıkçı_dükkanı spor_mağazası eskici_dükkanı seyahat_acentesi fotoğraf_dükkanı kuru_temizleyici sanat_galerisi çiçekçi_dükkanı kuyumcu_dükkanı cadı antika_eşya arkeoloji bit_pazarı jeoloji çömlekçilik anıt madeni_para el_sanatı heykeltıraşlık ağ eser konser kostüm senaryo sergi sertifika okunabilir_yazabilir_cd amplifikatör kaset_(fotoğraf) objektif_kapağı fotoğraf_çantası",
    "aktris aktör avukat aşçı balıkçı bankacı barmen cankurtaran dansçı __ danışman diş_hekimi doktor emlakçı florist fırıncı garson gazeteci grafik_tasarımcı güvenlik_görevlisi hademe hemşire hâkim itfaiyeci kaptan kuaför kuyumcu kütüphaneci marangoz mimar mühendis pilot polis postacı rehber sanatçı tamirci terzi veteriner yazılımcı çiftçi öğretmen şarkıcı şoför kasiyer manken denizci müzisyen hamal berber yazar işçi heykeltıraş arkeolog bilim_adamı fotoğrafçı resepsiyon_görevlisi oda_temizlikçisi santral_memuru kadın_garson kapıcı çocuk_doktoru göz_doktoru sekreter",
    "at_yarışı atletizm biatlon binicilik buz_pateni dalış dağcılık dövüş_sporu eskrim esneme güreş halter hentbol hokey jimnastik kayaklı_koşu koşu kriket kürek kısa_kulvar kızak meditasyon motosiklet_sporu okçuluk oyun_parkı piknik piyon raket rugby rüzgar_sörfü salıncak satranç snowboard sopa su_kayağı su_kaydırağı su_topu su_şişesi sörf tahterevalli tavla tenis top trambolin tırmanma_duvarı vezir voleybol yapboz yelkencilik yoga yüzme yüzme_havuzu zar şah şampiyon şezlong futbol_oynamak adım antrenman dönüş faul kart_oyunu penaltı zıplama",
    "alın ayak ayak_parmağı ağız bacak baş başparmak boyun burun dil dirsek diz diş dudak el el_bileği göz kakül kulak omuz parmak saç topuk tırnak yastık çene diş_eti kemik akciğer yanak ambulans ameliyathane ateş aşı baş_ağrısı baş_dönmesi burun_akıntısı eczane hastane ilaç ilk_yardım kan mide reçete röntgen tahlil tansiyon termometre ultrason öksürük şırınga biberon vitamin dezenfektan böcek_ilacı bebek_maması tentürdiyot göz_damlası burun_damlası kulak_damlası plaster kağıt_mendil böcek_sokması astım",
    "aç aşk bağışlamak empati endişeli gergin güven hayal_kırıklığı hayran heyecanlı ilgi iyilik kalp kızgın mutlu mutlu_olmak neşe neşeli rahat seçim stresli tok uykulu yardım yorgun üzgün üzüntü şaşkın başarı dayanışma mutluluk tehlike abi abla anlaşmak anne arkadaş arkadaşlık baba büyükanne büyükbaba erkek evli insan kadın kardeş kaybetmek komşu kız nesil partner sülale torun unutmak çocuk aile karı koca oğul topluluk alkış ad akraba sevgili",
    "acı __ aktif akıllı __ ağır bayat boş bulanık büyük ciddi cömert dalgalı dar dağınık derin __ dolu donmuş ekşi ela_göz ihtiyar esnek geniş genç gözlüklü gözlüksüz gürültülü güzel güçlü hafif ham hasta hızlı ince kalın kapalı kirli kocaman kumral_saç kuru küçük kısa lezzetli meraklı nemli olgun pahalı pırıl_pırıl rengarenk serin sessiz sulu süslü taze temiz uzun yakışıklı yavaş yaşlı yumuşak yüksek zengin ıslak",
    "akşam gece sabah öğle doğum_günü yılbaşı tatil zaman dakika gün tarih en_kısa_zamanda resmî_tatil yıl aile_bireyi birbirlerine gecikme gümrük rezervasyon uçuş birinci_mevki varış turist_mevki ruhsat motorin fren_hidrolik_yağı ısıtmalı sıcak_sulu çıkış giriş otopark indirim değişim şifre maç oryantiring softbol desen coğrafya davetiye fen_bilgisi masal matematik sayfa sınav ödev dilbilgisi_kitabı adres_defteri baca kaynak çok_sesli_müzik telemetre flaş kitap_(oyuncak) lcd_ekran e-posta çalışan acil_durum poliklinik yorgunluk grip sağlık ağırlık çiğ",
    "ana_yemek ara_sıcak başlangıç dilim garnitür kaymak meze tahıl yağ yiyecek haşlama buğulama __ izgara tavada_kızarmış fırında mesaj koyun_kızartma kuzu_kızartma koyun_haşlama oje_çıkarıcı işkembe __ irmik_çorbası sıcak_alkollü_içki kahve_kafeinsiz kereviz_çorbası yılan_balığı_çorbası fasulye_çorbası beslenme muhasebeci psikolog borsa sözleşme ithalat yatırım enflasyon ipotek üretim mal anlaşma imza yatırımcı hedef_kitle reklam pazar_payı strateji büyüme yönetim_kurulu işe_alım terfi ekip vergi_beyannamesi muhasebe envanter denetçi paslanmaz_çelik mp3 hızlı_film dijital_kamera_yazıcısı deklanşör filtre_(fotoğraf) pozometre renkli_film",
    "eczacı avcı iş_insanı iş_yeri katip maaş müdür müteahhit pazarlamacı tercüman çevirmen asker dekoratör ev_hanımı noter kameraman emekli __ şair reklamcı papaz sigortacı iş_adamı,_iş_kadını teknisyen komi dahiliyeci jinekolog stajyer yönetici mahalle taahhütlü ekspres alüminyum civa demir kalay krom maden nikel platin çelik çinko caz klasik_müzik orkestra_müziği pop_müzik kapak_(fotoğraf) geniş_açılı_objektif ccd_sensor su_geçirmez_saat kuvars_saat patiska gabardin poplin pamuklu mum_boya balkonlu banyolu duşlu iki_kişilik_yataklı telefonlu televizyonlu düzenli eski",
    "meşgul alçak aynı az açık baharatlı başarılı benzer berrak bol cesur cimri dikkatli dikkatsiz doğru duygusal düşük eksik erken eski_moda eğri farklılık fırınlanmış geç güvenli halsiz haşlanmış ilgisiz karma katı kokulu kokusuz komik korkak kısa_boy kızarmış lezzetsiz modern nazik parlak pişmiş pürüzlü pürüzsüz rahatsız sabırlı sabırsız sakin sert sinirli sivri soluk sıcak sızma sığ tehlikeli tembel tertemiz tuzlu ucuz yalnız yanlış yapay yasak yağlı",
    "yeni yuvarlak zarif özgür ızgara şanslı şanssız karanlık canlı farklı adisyon içecek kabuk sipariş spesiyal tatlı tulum_peyniri alkol oda_ısısında soğutulmuş tatlı_(içki) koyu_sütlü bir_tutam gram litre paket eleştirmek kullanmak rahatsız_olmak saldırmak tadım takdir_etmek şükretmek heyecan kayıtsız_kalmak çalışma_saati şef politikacı seyahat_sigortası gidiş alet denge dinlenme duruş esneklik koordinasyon mağlubiyet nefes rekor ritim senkron soğuma tekrar triatlon yürüyüş yüzme_yarışması üyelik ısınma bakiye bütçe danışma faiz fiyat gelir",
    "gider havale iade iptal kredi kâr onay para pazarlık stok taksit tanıtım ödeme adres oyun sefer varış_(geliş) gidiş_(hareket) tek_yollu_cadde rezerve botanik_(bitkibilim) sanat_(yer) müzik_(yer) konsolosluk almanya avustralya bayrak brezilya fransa güney_kore hindistan ingiltere italya japonya kanada meksika rusya türkiye uzakdoğu çin ülke beden bel boy göğüs kalça karın kilo sırt vücut damar şakak bağırsak diz_kapağı bademcik eklem amaç beden_eğitimi cevap değerlendirme eğitim fakülte fikir görev",
    "sınıf_defteri karbon_kağıdı mektup_kağıdı kopya_kağıdı noel_baba bu_akşam başvuru dava dinleyici final hata kulis liste paragraf performans seans ses seyirci telefon_numarası ıslık şarkı şiir enstrumantal_müzik oda_müziği gün_ışığı_tipi_(film) yapay_ışık_tipi_(film) poz_sayıcı sigara_ağızlığı pipo mine altın_kaplama gümüş_kaplama koyu sigara ben birlikte öğrenci engelli sigorta normal_(benzin) su_(araba) süper_(benzin) retinol saç_maskesi saç_serumu saç_yağı tırnak_kremi vücut_peelingi vücut_sütü kolonya şampuan_(yağlı_saç_için) şampuan_(kuru_saç_için) saç_jölesi krem tıraş_losyonu yüz_losyonu boyama_(saç) renk_açma mizanpli şehir_içi adi_posta alerji ameliyat antibiyotik",
    "ağrı ağrı_kesici boğaz cilt dikkat enfeksiyon güneş_çarpması idrar karıncalanma kaşıntı kuruluk kızarıklık mide_bulantısı muayene nezle rapor yoğun_bakım yara_merhemi aspirin boğaz_pastili deniz_tutması mide_bozukluğu gargara prezervatif uyku_ilacı güneş_yanığı talk_pudrası yol_tutması apandisit uykusuzluk zatürree sarılık kızamık apse bademcik_iltihabı ülser hisse_senedi bilanço sermaye şirket satın_alma satış ürün yüzde,_faiz emek,_iş_gücü uzlaşma müzakereci risk portföy temettü kampanya rekabet müşteri_sadakati hedef_(iş) personel geri_bildirim liderlik iş_yükü nakit_akışı mali_tablo raporlama_dönemi fesih ticari_marka gizlilik_maddesi"
  ];
  const pictures = new Map();
  sheets.forEach((line, sheet) => line.split(' ').forEach((key, cell) => {
    if(key!=='__') pictures.set(key.replace(/_/g,' '), {sheet, cell});
  }));
  // Лист 41 — девять рядов по девять иллюстраций с белыми полями.
  [
    ["eşek","deve","tay","oğlak","köpek yavrusu","fare","köstebek","yarasa","su samuru"],
    ["gelincik","kanguru","koala","tembel hayvan","karıncayiyen","oklu kirpi","kutup ayısı","ren geyiği","bizon"],
    ["dağ keçisi","alpaka","panter","kar leoparı","lemur","surikat","orangutan","hamsi","levrek"],
    ["çipura","somon","alabalık","sazan","uskumru","kalkan","yılan balığı","japon balığı","palyaço balığı"],
    ["balon balığı","deniz kaplumbağası","denizkestanesi","kalamar","bukalemun","iguana","kobra","semender","iribaş"],
    ["tavus kuşu","kuğu","pelikan","balıkçıl","turna","kırlangıç","saksağan","kızılgerdan","saka"],
    ["yalıçapkını","muhabbet kuşu","kakadu","sinek kuşu","akbaba","kuzgun","civciv","ördek yavrusu","karabatak"],
    ["ibibik","ispinoz","tırtıl","güve","eşek arısı","bombus arısı","peygamberdevesi","ağustos böceği","cırcır böceği"],
    ["hamam böceği","geyik böceği","mayıs böceği","yaprak biti","kene","tarantula","kırkayak","çıyan","solucan"],
  ].flat().forEach((key,cell)=>pictures.set(key,{sheet:41,cell}));
  // Листы 42–58. Каждая миниатюра с собственным белым полем.
  [
    ["çekiç balığı","balina köpek balığı","büyük beyaz köpek balığı","manta vatozu","uçan balık","kürk foku","deniz aslanı","katil balina","mavi balina","ispermeçet balinası","turna balığı","yayın balığı","tatlı su levreği","mersin balığı","pirana","ringa balığı","morina","barbunya balığı","palamut","kefal","deniz süngeri","deniz tarağı","denizşakayığı","kerevit","müren"],
    ["ara papağanı","jako papağanı","sultan papağanı","cennet papağanı","yeşil papağan","şakrak kuşu","tarla kuşu","baştankara","sığırcık","guguk kuşu","alakarga","karatavuk","kuyruksallayan","kumru","ebabil","puhu","atmaca","çaylak","albatros","deniz papağanı","arı kuşu","emu","kivi kuşu","beç tavuğu","kaz yavrusu"],
    ["vombat","tasmanya canavarı","opossum","ornitorenk","ekidne","puma","jaguar","kapibara","kokarca","tatu","kutup tilkisi","sığın","misk öküzü","boz ayı","kutup tavşanı","ceylan","babun","firavun faresi","çöl tilkisi","gnu","kızıl panda","yak","makak","tapir","uçan sincap"],
    ["evcil domuz","domuz yavrusu","midilli","katır","lama","kısrak","aygır","teke","öküz","alman kurdu","kangal","kaniş","daksund","siyam kedisi","iran kedisi","çinçilla","evcil gelincik","dağ sıçanı","çizgili sincap","sansar","piton","engerek","boa yılanı","su yılanı","kara kurbağası"],
    ["sudak","havuz balığı","çapak balığı","kızılgöz","pisi balığı","istavrit","lüfer","mezgit","lepistes","koi balığı","deniz samuru","beyaz balina","deniz fili","narval","manati","kar baykuşu","siyah kuğu","kaya güvercini","saz tavuğu","imparator penguen","sibirya kurdu","labrador retriever","dalmaçyalı köpek","ankara kedisi","van kedisi"],
    ["bal arısı","kraliçe arı","marangoz arısı","orman karıncası","bal peteği","gergedan böceği","patates böceği","kabuk böceği","bok böceği","teke böceği","termit","kulağakaçan","danaburnu","gümüş böceği","yeşil kokarca","kırlangıçkuyruk","lahana kelebeği","kral kelebeği","gece kelebeği","ipek kozası","larva","pupa","örümcek ağı","meyve sineği","at sineği"],
    ["ladin","köknar","sedir ağacı","servi","ardıç","kavak","ıhlamur ağacı","kayın","dişbudak","karaağaç","akasya","okaliptüs","mimoza","defne ağacı","at kestanesi","elma ağacı","armut ağacı","kiraz ağacı","erik ağacı","kayısı ağacı","zeytin ağacı","limon ağacı","portakal ağacı","incir ağacı","ceviz ağacı"],
    ["leylak","yasemin","ortanca","zakkum","begonvil","açelya","kamelya","şimşir","alıç","kuşburnu","mürver","hanımeli","funda","forsitya","kadıntuzluğu","karahindiba","ısırgan otu","yonca","sinir otu","kuzukulağı","adaçayı","melisa","rezene","tarhun","civanperçemi"],
    ["şakayık","nergis","sümbül","süsen","glayöl","kasımpatı","yıldız çiçeği","gerbera","petunya","begonya","gelincik çiçeği","peygamber çiçeği","kardelen","inci çiçeği","unutmabeni","hercai menekşe","çuha çiçeği","kadife çiçeği","çan çiçeği","çiğdem","nilüfer","lotus","anemon","frezya","aslanağzı"],
    ["aloe vera","devetabanı","paşa kılıcı","kauçuk bitkisi","benjamin çiçeği","barış çiçeği","flamingo çiçeği","kurdele çiçeği","para çiçeği","aşk merdiveni","sardunya","siklamen","yılbaşı çiçeği","afrika menekşesi","difenbahya","eğrelti otu","saz","bambu","sarı kantaron","kamış","fidan","filiz","kozalak","meşe palamudu","karınca yuvası"],
    ["minibüs","dolmuş","troleybüs","metrobüs","çift katlı otobüs","okul servisi","şehirler arası otobüs","arazi aracı","pikap","üstü açık araba","elektrikli araba","yarış arabası","limuzin","motokaravan","çekme karavan","kamyon","kamyonet","tır","panelvan","römork","elektrikli skuter","moped","üç tekerlekli bisiklet","dağ bisikleti","kaykay"],
    ["helikopter","yolcu uçağı","kargo uçağı","pervaneli uçak","deniz uçağı","planör","sıcak hava balonu","zeplin","drone","yamaç paraşütü","paraşüt","özel jet","ambulans helikopter","yangın söndürme uçağı","çift kanatlı uçak","hızlı tren","banliyö treni","yük treni","buharlı lokomotif","vagon","teleferik","füniküler","at arabası","fayton","kar motosikleti"],
    ["yat","yelkenli","sandal","sürat teknesi","balıkçı teknesi","hava yastıklı tekne","deniz kanosu","şişme bot","sahil güvenlik botu","deniz bisikleti","katamaran","sal","gondol","denizaltı","buzkıran","kruvaziyer gemisi","konteyner gemisi","petrol tankeri","römorkör","mavna","itfaiye aracı","polis arabası","çöp kamyonu","yol süpürme aracı","kar küreme aracı"],
    ["ekskavatör","buldozer","damperli kamyon","beton mikseri","yol silindiri","vinç","mobil vinç","forklift","tekerlekli yükleyici","greyder","asfalt serme makinesi","beton pompası","kazıcı yükleyici","sepetli vinç","paletli vinç","traktör","biçerdöver","balya makinesi","ilaçlama makinesi","çim biçme makinesi","su tankeri","yakıt tankeri","frigorifik kamyon","para nakil aracı","araç taşıyıcı"],
    ["banka","banka şubesi","kart yuvası","para haznesi","tuş takımı","para çekme","para yatırma","bakiye sorgulama","makbuz","banka hesabı","mobil bankacılık","internet bankacılığı","hesap hareketleri","hesap özeti","sanal kart","temassız ödeme","karekod","kart şifresi","tek kullanımlık şifre","parmak izi","döviz","döviz bürosu","döviz kuru","kumbara","kiralık kasa"],
    ["para gönderme","alıcı","gönderen","dekont","otomatik ödeme","kart limiti","kayıp kart","kart yenileme","kartı bloke etme","müşteri hizmetleri","sıra numarası","kimlik doğrulama","imza örneği","ödeme takvimi","konut kredisi","taşıt kredisi","mevduat","faiz oranı","nakit avans","pos cihazı","elektrik faturası","su faturası","doğal gaz faturası","kira ödemesi","bağış"],
    ["pazarlama","dijital pazarlama","arama motoru","anahtar kelime","bağlantı","web sitesi","site haritası","mobil uyumluluk","tıklama","gösterim","sosyal medya","takipçi","beğeni","yorum","paylaşım","içerik takvimi","satış hunisi","e-ticaret","müşteri","satış grafiği","proje","görev listesi","son tarih","ihracat","fiyat artışı"]
  ].forEach((names,i)=>names.forEach((key,cell)=>pictures.set(key,{sheet:42+i,cell})));
  pictures.set('uçmak',{sheet:40,cell:0});
  pictures.set('kukumav',pictures.get('baykuşcuk'));
  pictures.set('frambuaz',pictures.get('ahududu'));
  for(const [alias,original] of [['gökyüzü','gök'],['ırmak','nehir'],['ormanlık','orman'],['güz','sonbahar']]){
    pictures.set(alias,pictures.get(original));
  }
  for(const [alias,original] of [
    ["bant", "seloteyp"],
    ["kalemtraş", "kalemtıraş"],
    ["kurşun kalem", "kalem"],
    ["not defteri", "bloknot"],
    ["rimel", "maskara"],
    ["yüz pudrası", "pudra"],
    ["far", "göz farı"],
    ["nemlendirici krem", "nemlendirici"],
    ["laptop", "dizüstü bilgisayar"],
    ["firuze", "turkuaz"],
    ["uzatma kordonu", "uzatma kablosu"],
    ["koyun eti", "kuzu eti"],
    ["bonfile", "biftek"],
    ["sığır eti", "dana eti"],
    ["sığır", "dana eti"],
    ["yolculuk etmek", "yolculuk yapmak"],
    ["şakalamak", "şaka yapmak"],
    ["yardım almak", "yardım etmek"]
  ])pictures.set(alias,pictures.get(original));
  for(const [alias,original] of [
    ["sevgi","aşk"],
    ["postane","posta"],
    ["vezne","bilet gişesi"],
    ["borsa (yer)","borsa"],
    ["alışveriş bölgesi","alışveriş merkezi"],
    ["hızla","hızlı"],
    ["bilek","el bileği"],
    ["kafa","baş"],
    ["baş, kafa","baş"],
    ["nine","büyükanne"],
    ["dvd (okunabilir yazabilir)","okunabilir yazabilir cd"],
    ["akıl","akıllı"],
    ["ağabey","abi"],
    ["sevinç","neşe"],
    ["oyuncu","aktör"],
    ["programcı","yazılımcı"],
    ["banka memuru","bankacı"],
    ["çiçekçi","florist"],
    ["kasap","şarküteri"],
    ["ticaret merkezi (avm)","alışveriş merkezi"],
    ["dükkan","mağaza"],
    ["çarşı","pazaryeri"],
    ["kütüphane (yer)","kütüphane"],
    ["çağlayan","şelale"],
    ["çayır","kır"],
    ["deniz (yer)","deniz"],
    ["park (yer)","park"],
    ["liman (yer)","liman"],
    ["pazar (yer)","pazaryeri"],
    ["ilkokul","okul"],
    ["lise","okul"],
    ["ortaokul","okul"],
    ["seyahat","seyahat etmek"],
    ["vejetaryen","salata"],
    ["çabuk","hızlı"],
    ["eğlenceli","neşeli"]
  ])pictures.set(alias,pictures.get(original));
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
    'havale':['банковский перевод','перевод внутри банка'],
    'araba vapuru':['паром','автомобильный паром'],'vapur':['пароход','пассажирский паром'],
    'deniz otobüsü':['судно на подводных крыльях','морской автобус'],
    'araba kiralamak':['аренда автомобиля','арендовать машину'],
    'uçak':['самолет','самолёт'],'trafik':['трафик','дорожное движение'],
    'ayak':['нога','стопа'],'el':['рука','кисть руки'],
    'abla':['сестра','старшая сестра'],'ocak':['январь / плита, очаг','январь'],
    'serin':['холодный','прохладный'],'eklem':['связка (сустав)','сустав'],
    'pazardan önce':['к воскресенью','до воскресенья'],
    'şarküteri':['мясной магазин','гастроном'],'market':['рынок','продуктовый магазин'],
    'gözleme':['блины','лепёшка с начинкой'],'mantı':['равиоли','манты'],
    'haşlama':['варенное на медленном огне / тушеное мясо с овощами','отварное блюдо'],
    'buğulama':['варенное на пару','приготовленное на пару'],'tavada kızarmış':['жаренное на сковороде','жареное на сковороде'],
    'ızgara':['жаренное на решетке (гриль)','гриль'],
    'kek':['пирог','кекс'],'kaymak':['крем / скользить','каймак, густые сливки'],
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
  // Границы белых промежутков исходных листов. Размеры рядов отличаются.
  const rows = [
    [0,121,237,354,471,600], // 0
    [0,121,242,352,473,600], // 1
    [0,124,241,360,477,600], // 2
    [0,121,242,355,473,600], // 3
    [0,126,249,365,483,600], // 4
    [0,120,242,360,471,600], // 5
    [0,107,218,336,447,555,657,759,864], // 6
    [0,122,231,343,452,559,668,760,864], // 7
    [0,108,223,338,445,554,659,760,864], // 8
    [0,112,230,344,460,565,666,765,864], // 9
    [0,110,220], // 10
    [0,110,219,338,457,567,670,769,864], // 11
    [0,122,247,372,479,606,689,782,864], // 12
    [0,111,222,337,453,564,669,771,864], // 13
    [0,101,199,301,400,499,600,700,800], // 14
    [0,101,200,302,400,501,597,701,800], // 15
    [0,100,200,303,400,502,600,695,800], // 16
    [0,105,215,322,411,518,619,715,800], // 17
    [0,101,202,301,401,503,601,701,800], // 18
    [0,112,217,325,430,532,625,718,800], // 19
    [0,102,202,301,401,502,602,700,800], // 20
    [0,102,199,300,403,503,600,701,800], // 21
    [0,110,216,318,420,521,618,710,800], // 22
    [0,104,202,307,415,513,610,704,800], // 23
    [0,100,201,303,402,501,599,700,800], // 24
    [0,104,209,313,410,510,603,693,800], // 25
    [0,104,202,305,410,506,603,707,800], // 26
    [0,98,198,299,400,501,601,700,800], // 27
    [0,103,200,301,401,500,599,699,800], // 28
    [0,103,200,302,400,500,601,700,800], // 29
    [0,101,200,301,401,500,600,700,800], // 30
    [0,100,202,301,401,503,598,697,800], // 31
    [0,105,206,307,412,513,607,703,800], // 32
    [0,102,201,300,401,500,598,698,800], // 33
    [0,101,200,299,402,496,600,701,800], // 34
  ];
  // Границы рисунков в пикселях исходного листа. На листе с городом
  // ширина столбцов меняется в каждом ряду.
  const cityColumns = [
    [0,112,205,309,403,502,599,701,800],
    [0,104,204,306,405,501,602,699,800],
    [0,107,208,306,402,503,600,702,800],
    [0,111,210,305,402,502,600,700,800],
    [0,106,206,305,405,503,601,700,800],
    [0,108,203,305,402,500,600,699,800],
    [0,106,203,306,400,499,600,699,800],
    [0,106,203,304,401,500,599,701,800],
  ];
  // Лист → ячейка → [левый край, правый край, при необходимости верх].
  const cropBounds = {
    6: {
      15:[759,861,115], 25:[111,206], 26:[211,318], 27:[321,430], 28:[423,547],
      29:[526,647], 35:[327,418], 36:[420,530], 37:[536,643], 38:[646,753],
      43:[327,423], 44:[425,539], 50:[218,318], 51:[321,432], 56:[1,85],
      57:[86,215], 61:[543,640], 62:[643,748], 63:[754,862],
    },
    7: {
      6:[655,763], 7:[766,861], 16:[2,112], 17:[114,217], 27:[327,428],
      28:[429,535], 45:[543,644], 46:[647,751], 59:[324,435], 60:[438,531],
      61:[535,647], 62:[648,760], 63:[764,862],
    },
    9: {
      19:[327,427], 20:[429,536], 21:[539,644], 22:[646,762], 23:[765,861],
      29:[557,644], 38:[649,750], 39:[752,862], 60:[433,532], 61:[538,643],
      62:[644,755],
    },
    12: {
      6:[651,750], 7:[752,863], 14:[651,748], 15:[751,863], 24:[1,113],
      25:[115,217], 42:[219,316], 43:[319,435], 46:[656,753], 56:[1,114],
      57:[118,214],
    },
    15: {
      49:[105,198], 55:[707,798],
    },
    17: {
      1:[107,205], 2:[207,298], 33:[107,210], 34:[213,297],
    },
    18: {
      20:[401,504], 21:[506,598], 29:[503,593], 30:[596,698], 52:[403,494],
      53:[495,599],
    },
    19: {
      7:[706,798], 44:[405,493], 45:[496,600], 62:[602,692], 63:[695,799],
    },
    24: {
      1:[103,204], 2:[206,298], 44:[403,491], 45:[493,597], 46:[601,704],
      47:[708,797], 54:[600,695], 55:[697,798],
    },
    27: {
      11:[302,390], 12:[394,487], 13:[490,593], 14:[595,697], 16:[2,108],
      17:[111,196], 18:[199,299], 19:[300,394], 20:[398,497], 34:[201,310],
      35:[311,398], 60:[401,510], 61:[514,596],
    },
    28: {
      49:[105,192], 50:[195,298], 57:[103,192], 58:[195,297],
    },
    31: {
      26:[203,295], 27:[298,397], 29:[501,624], 30:[609,699],
    },
    32: {
      50:[203,296], 51:[297,398], 62:[603,693], 63:[695,799],
    },
    33: {
      9:[106,199], 58:[203,295], 59:[298,397],
    },
    35: {
      62:[601,692],
    },
    37: {
      56:[1,100], 57:[106,199],
    },
    38: {
      61:[502,593],
    },
  };
  // В двух рядах рисунки заходят друг за друга по диагонали.
  // Вершины заданы на листе, чтобы маска совпадала при любом масштабе.
  const contours = {
    6: {
      27:[[321,339],[430,339],[430,382],[421,399],[421,444],[321,444]],
      28:[[431,339],[547,339],[547,379],[525,390],[525,444],[423,444],[423,399],[431,383]],
      29:[[548,339],[647,339],[647,444],[526,444],[526,391],[548,380]],
    },
    31: {
      29:[[501,304],[624,304],[624,366],[607,385],[607,398],[501,398]],
      30:[[625,304],[699,304],[699,398],[609,398],[609,386],[625,367]],
    },
  };
  function tileRect(sheet,cell){
    if(sheet>=42 && sheet<=58)return [((cell%5)*112+3)/560,(Math.floor(cell/5)*112+3)/560,106/560,106/560];
    if(sheet===41)return [((cell%9)*112+3)/1008,(Math.floor(cell/9)*112+3)/1008,106/1008,106/1008];
    if(sheet===40)return [0,0,1,1];
    const edges=rows[sheet] || [0,100,200,300,400,500,600,700,800];
    const side=edges.length-1, col=cell%side, row=Math.floor(cell/side);
    const total=edges[side], unit=total/side;
    const pad=sheet>=35?1:Math.max(2,Math.round(unit*.032));
    const cuts=sheet===25?cityColumns[row]:null;
    const [x0,x1,y0=edges[row]+pad]=cropBounds[sheet]?.[cell] ||
      (cuts ? [cuts[col]+1,cuts[col+1]-1] : [col*unit+pad,(col+1)*unit-pad]);
    return [x0/total,y0/total,(x1-x0)/total,(edges[row+1]-pad-y0)/total];
  }
  // Один декодер на одновременные запросы. Не держим все полные листы в памяти.
  const pendingSheets=new Map();
  function readSheet(url){
    if(!pendingSheets.has(url)){
      const request=new Promise(resolve=>{
        const probe=new Image();
        probe.onload=()=>resolve(probe);
        probe.onerror=()=>resolve(null);
        probe.src=url;
      });
      pendingSheets.set(url,request);
      request.then(()=>pendingSheets.delete(url));
    }
    return pendingSheets.get(url);
  }
  function paintMiniature(a,src,sheet,cell,large){
    // На экран передаём только вырезанный фрагмент. Масштаб стола не влияет на обрезку.
    const canvas=document.createElement('canvas');
    const size=large?192:104;
    canvas.width=canvas.height=size;
    canvas.style.cssText='display:block;width:100%;height:100%';
    const [left,top,width,height]=tileRect(sheet,cell);
    const w=src.naturalWidth,h=src.naturalHeight;
    const sw=width*w,sh=height*h,scale=(size-4)/Math.max(sw,sh);
    const ctx=canvas.getContext('2d');
    if(!ctx)return false;
    ctx.imageSmoothingQuality='high';
    const dx=(size-sw*scale)/2,dy=(size-sh*scale)/2;
    const outline=contours[sheet]?.[cell];
    if(outline){
      ctx.beginPath();
      for(const [x,y] of outline)ctx.lineTo(dx+(x-left*w)*scale,dy+(y-top*h)*scale);
      ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(src,left*w,top*h,sw,sh,dx,dy,sw*scale,sh*scale);
    a.appendChild(canvas);
    return true;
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
    'bilezik broş zincir bilardo bowling öpmek'
  ).split(' '));
  for(const key of ["eşek","deve","fare","yarasa","kanguru","koala","tembel hayvan","oklu kirpi","kutup ayısı","panter","japon balığı","bukalemun","kobra","tavus kuşu","kuğu","pelikan","kırlangıç","sinek kuşu","civciv","ördek yavrusu","tırtıl","peygamberdevesi","hamam böceği","solucan"]) clearArt.add(key);
  for(const key of 'balina|fok|köpek balığı|kılıç balığı|vatoz|balık|papağan|kuş|güvercin|kuğu|penguen|ayı|boğa|at|keçi|yılan|baykuş|sincap|gelincik|köpek|kedi|geyik|ardıç kuşu|şahin'.split('|'))captioned.add(key);
  for(const key of 'arı|böcek|karınca|sinek|kelebek|güve|eşek arısı|bombus arısı|ipek böceği|ağaç|çam ağacı|ot|çalı|çiçek|menekşe|papatya|orkide|sukulent|gül|nane|fesleğen|biberiye|kekik|dal|tohum|gövde'.split('|'))captioned.add(key);
  for(const key of 'araba|bisiklet|motosiklet|metro|otobüs|tramvay|tren|uçak|tekne|gemi|vapur|araba vapuru|cankurtaran sandalı|deniz otobüsü|çekici|ambulans|jetski|kano'.split('|'))captioned.add(key);
  const shortCaption=new Map(Object.entries({
    "biçerdöver":"комбайн",
    "kar küreme aracı":"снегоочиститель",
    "araba vapuru":"автопаром","ambulans helikopter":"санитарный вертолёт",
    "baharatlı":"пряный","eksik":"неполный","eski moda":"старомодный","halsiz":"без сил","karma":"комби-кожа","katı":"твёрдый","pişmiş":"готовый","sığ":"мелкий","tertemiz":"чистейший","ızgara":"на гриле","adisyon":"счёт в кафе","spesiyal":"фирм. блюдо","alkol":"алкоголь","oda ısısında":"комнатной t°","tatlı (içki)":"сладкий","koyu sütlü":"с молоком","paket":"упаковка","rahatsız olmak":"ощущать дискомфорт","kayıtsız kalmak":"быть равнодушным","seyahat sigortası":"турстраховка","alet":"тренажёр","duruş":"осанка","tekrar":"повтор","yüzme yarışması":"заплыв","üyelik":"абонемент","bakiye":"баланс","danışma":"справочная","faiz":"процент","havale":"перевод","taksit":"рассрочка","tek yollu cadde":"улица в одну сторону","rezerve":"бронь","sanat (yer)":"искусство","müzik (yer)":"музыка","kilo":"вес в кг","bağırsak":"кишечник","diz kapağı":"надколенник","eğitim":"образование","sınıf defteri":"журнал","karbon kağıdı":"копирка","bu akşam":"сегодня вечером","dinleyici":"слушатель","performans":"выступление","telefon numarası":"№ телефона","enstrumantal müzik":"без вокала","oda müziği":"камерная музыка","gün ışığı tipi (film)":"плёнка для солнца","yapay ışık tipi (film)":"плёнка для ламп","poz sayıcı":"счётчик кадров","normal (benzin)":"бензин 82","su (araba)":"вода для авто","süper (benzin)":"бензин супер","saç maskesi":"маска для волос","saç serumu":"сыворотка для волос","saç yağı":"масло для волос","tırnak kremi":"крем для ногтей","vücut peelingi":"скраб","vücut sütü":"молочко","şampuan (yağlı saç için)":"для жирных волос","şampuan (kuru saç için)":"для сухих волос","saç jölesi":"гель для волос","krem":"крем","tıraş losyonu":"после бритья","yüz losyonu":"лосьон","renk açma":"осветление","mizanpli":"мытьё и укладка","şehir içi":"письмо по городу","ameliyat":"операция","dikkat":"внимание","kuruluk":"сухость","kızarıklık":"покраснение","muayene":"осмотр","rapor":"медсправка","yoğun bakım":"реанимация","yara merhemi":"мазь для ран","boğaz pastili":"пастилки","mide bozukluğu":"несварение","gargara":"полоскание","zatürree":"пневмония","apse":"нарыв","portföy":"портфель","kampanya":"рекламная кампания","müşteri sadakati":"лояльность","iş yükü":"нагрузка","mali tablo":"финотчёт","raporlama dönemi":"период отчёта","fesih":"расторжение","gizlilik maddesi":"пункт о тайне","arkadaki (diş)":"задний зуб","aşağıdaki (diş)":"нижний зуб","öndeki (diş)":"передний зуб","yukarıdaki (diş)":"верхний зуб","skor":"счёт","uzatma":"доп. время","boşluk":"пропуск","nokta":"точка","seçenek":"вариант","soru işareti":"знак вопроса","ünlem işareti":"знак «!»","gelecek":"будущий","32 mb hafıza":"память 32 МБ","amca":"дядя по отцу","dayı":"дядя по маме","hala":"тётя по отцу","kan bağı":"родство","kuzen":"кузен, кузина","yenge":"жена дяди","eş":"супруг(а)",
    'bekletmek':'выдерживать','bırakmak':'оставлять','vücut geliştirmek':'качать мышцы',
    'ezberlemek':'заучивать','dönüş yapmak':'поворачивать',
    'şaka yapmak':'шутить','rahat':'удобный','hayran':'поклонник','dönüş':'поворот',
    'halter':'штанга','jimnastik':'гимнастика','eldiven':'перчатки','yumuşatıcı':'кондиционер',
    'aseton':'ацетон','oje çıkarıcı':'смывка лака','saç kremi':'кондиционер','takma tırnak':'накладные ногти',
    'banka memuru':'сотрудник банка',
    'berber':'барбер','santral memuru':'телефонист','resepsiyon görevlisi':'администратор',
    'iş adamı, iş kadını':'бизнесмен',
    'market':'магазин','seyahat acentesi':'турагентство','sanat galerisi':'галерея',
    'bisiklet yolu':'велодорожка','vezne':'касса','parlamento binası':'парламент','lise':'лицей',
    'alışveriş bölgesi':'торговая зона','paket servis':'еда навынос','buğulama':'на пару',
    'tavada kızarmış':'на сковороде','ızgara':'гриль','kıymalı börek':'пирог с фаршем',
    'kuzu kızartma':'ягнятина','pekmez':'пекмез','kadın göbeği tatlısı':'пончики',
    'gazlı içecek':'газировка','yakışıklı':'красивый','ihtiyar':'пожилой',
    'pastel boya':'пастель','mücevher':'украшение','mücevher kutusu':'шкатулка',
    'lcd ekran':'ЖК-экран','sigorta (elektrik)':'предохранитель','pil şarj aleti':'зарядка',
    'okunabilir yazabilir cd':'компакт-диск','dvd (okunabilir yazabilir)':'DVD-диск',
    'portatif televizyon':'телевизор','kapak (fotoğraf)':'затвор','dijital kamera yazıcısı':'фотопринтер',
    'klasik müzik':'классика','kostüm':'костюм','eser':'экспонат','düzeltme bandı':'корректор',
    'klips':'зажим','raptiye':'кнопка','dosya':'файл','klasör':'папка','mahalle':'квартал',
    'tahlil':'анализ','tansiyon':'давление','biberon':'бутылочка','terfi':'повышение',
    'dezenfektan':'антисептик','vergi beyannamesi':'декларация','sıcak sulu':'с горячей водой',
    'ocak':'январь','dolu':'град','ayak':'стопа','el':'кисть руки',
    'merkez':'центр','kenar':'сторона','açı':'угол','şekil':'фигура','hacim':'объём',
    'güvenlik görevlisi':'охранник','şoför':'водитель','balıkçı':'рыбак','hademe':'уборщик',
    'kumral saç':'русые волосы','yaşlı':'пожилой','kaymak':'сливки','acı':'острый',
    'akciğer':'лёгкое','şah':'король','vezir':'ферзь','piyon':'пешка','ateş':'жар',
    'sopa':'клюшка','yılbaşı':'Новый год','buçuk':'половина','çeyrek':'четверть',
    'yüz pudrası':'пудра','yüzük':'кольцо','mesaj':'сообщение','sıralamak':'упорядочивать',
    'bilet gişesi':'билетная касса','dövüş sporu':'единоборство',
    'şarküteri':'гастроном','öğle':'полдень','şırınga':'шприц','hava':'воздух',
    'düzenlemek':'организовать','hesaplamak':'вычислять','incelemek':'изучать','indirmek':'выгружать',
    'ezmek':'толочь','beğenmek':'одобрять','eşleştirmek':'сопоставлять','temas etmek':'касаться',
    'önlemek':'предотвращать','kirletmek':'пачкать','silmek':'вытирать',
    'yıkanmak':'мыться','artmak':'возрастать','deniz (yer)':'море','deniz feneri':'маяк',
    'kırmızı (şarap)':'красное вино','beyaz (şarap)':'белое вино','köpüklü (şarap)':'игристое вино',
    'patiska':'полотно','vantilatör kayışı':'ремень','diş eti':'десна','küre':'сфера',
    'dizüstü bilgisayar':'ноутбук','gözlükçü':'оптика','kol düğmesi':'запонки','tadına bakmak':'пробовать',
    binmek:'садиться',inmek:'высаживаться',yemek:'есть',yatmak:'ложиться',ağrımak:'болеть',
    söylemek:'сказать',susamak:'хотеть пить',sarmak:'оборачивать',tatmak:'пробовать',
    seyretmek:'смотреть',sürmek:'водить',doğramak:'нарезать',söndürmek:'тушить',yakmak:'зажигать',
    kırtasiye:'канцтовары',kek:'кекс',börek:'пирог',karides:'креветка',pirzola:'отбивная',
    'katı yumurta':'вкрутую','rafadan yumurta':'всмятку','kabuksuz haşlanmış yumurta':'яйцо-пашот',
    'spor yapmak':'тренироваться','yemek yemek':'есть','çalışmak':'работать',kalkmak:'вставать',
    pişirmek:'готовить',soymak:'чистить',sıra:'парта',bilet:'билет',defter:'тетрадь',sınıf:'класс',
    düzleştirici:'утюжок',maskara:'тушь',rimel:'тушь','göz farı':'тени','saç kurutma makinesi':'фен'
  }));
  // Точные чертежи остаются чёткими при любом масштабе игрового поля.
  const arrowTurns=new Map(Object.entries({
    yukarı:-90,aşağı:90,sola:180,sağa:0,düz:-90,ön:-90,arka:90,sol:180,sağ:0
  }));
  const markers = new Set(["alt","üst","burada","iç","içeri","dışarı","uzak","yakın","üstüne","üzerine","yan"]);
  function direction(k){
    if(arrowTurns.has(k)){
      const angle=arrowTurns.get(k);
      return '<g transform="rotate('+angle+' 27 27)"><path d="M5 21H29V10L49 27L29 44V33H5Z" fill="#136969" stroke="#bb872a" stroke-width="2.5" stroke-linejoin="round"/><path d="M9 24H34L33 19L43 27" fill="none" stroke="#a3e7d9" stroke-width="2"/></g>';
    }
    if(!markers.has(k))return;
    const bar='<rect x="6" y="23" width="42" height="8" rx="3" fill="#165e6b" stroke="#bb872a" stroke-width="2"/>';
    if(k==="burada")return '<path d="M27 48C-6 12 18 4 27 4S60 12 27 48Z" fill="#bd3442" stroke="#a37b2a" stroke-width="2"/><circle cx="27" cy="20" r="7" fill="#fff5d1"/>';
    if(k==="uzak"||k==="yakın")return jewel(9,27,7)+jewel(k==="uzak"?45:26,27,7);
    if(k==="üst"||k==="üzerine"||k==="alt")return bar+jewel(27,k==="alt"?41:13,7);
    const outline='<rect x="5" y="6" width="32" height="42" rx="4" fill="none" stroke="#126062" stroke-width="3"/>';
    if(k==="yan"||k==="iç")return outline+jewel(k==="yan"?46:21,27,6);
    return outline+'<path d="M17 27H50M40 18L50 27L40 36" fill="none" stroke="#ad3042" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" transform="rotate('+(k==="içeri"?180:0)+' 33 27)"/>';
  }
  const diagramKeys=new Set(["daire","kare","dikdörtgen","üçgen","beşgen","altıgen","sekizgen","oval","eşkenar dörtgen","yamuk","paralelkenar","küp","küre","silindir","koni","piramit","prizma","çizgi","çember","şekil","geometri","merkez","alan","hacim","doğru parçası","açı","dik açı","kenar","köşegen","çap","yarıçap","simetri","paralel","eksen","dik"]);
  const monthKeys="ocak şubat mart nisan mayıs haziran temmuz ağustos eylül ekim kasım aralık".split(" ");
  const dayKeys="pazartesi salı çarşamba perşembe cuma cumartesi pazar".split(" ");
  let drawingIndex=0;
  const learningSigns=new Map(["arkadaki (diş)","aşağıdaki (diş)","öndeki (diş)","yukarıdaki (diş)","beraberlik","skor","uzatma","başlık","boşluk","harf","kelime","metin","nokta","satır","seçenek","soru","soru işareti","virgül","ünlem işareti","bazen","daima","doğum tarihi","gelecek","genellikle","geçen","nadiren","son","sonra","çoğu zaman","önce","şimdi","pazardan önce","32 mb hafıza","kaçta","pasaport numarası","batı","doğu","güney","güneybatı","güneydoğu","karşı","karşısında","kuzey","kuzeybatı","kuzeydoğu","nereden","nereye","peşinde","yön","amca","damat","dayı","doğum yeri","gelin","hala","kan bağı","kayınbirader","kayınpeder","kayınvalide","kuzen","soy","yenge","eş"].map((k,i)=>[k,i]));
  function hasIllustration(tr){
    const k=lower(tr);
    return pictures.get(k)?.sheet>=35 || learningSigns.has(k);
  }
  function learningSign(i){
    const teal="#135b67",red="#bf3640",gold="#b27c29",ivory="#fff9e5",mint="#9fd6ca";
    const p=(d,fill="none",stroke=teal,width=2)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
    const circle=(x,y,r,c,edge=gold)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="1.6"/>';
    const rect=(x,y,w,h,c,edge=gold,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="1.6"/>';
    const type=(value,y,size,c=teal,x=27)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="bold" fill="'+c+'" text-anchor="middle">'+value+'</text>';
    let f="";
    if(i<4){
      f=rect(3,11,48,32,"#963b46","#ac6431",14);
      for(let j=0;j<10;j++){
        const x=7+j%5*8.4,y=j<5?12:28;
        f+=rect(x,y,7,14,(i===3?j<5:i===1?j>=5:i===0?j===0:j===2)?"#ffbe36":ivory,gold,2);
      }
      if(i===0||i===2)f+=p(i===0?"M11 3V10M8 7L11 10L14 7":"M27 3V10M24 7L27 10L30 7","none",red,3);
    }else if(i<7){
      f=rect(3,10,48,34,teal)+p("M12 6V12M42 6V12","none",gold,3)+type(["1:1","3:2","+5′"][i-4],35,24,ivory);
    }else if(i<19){
      const marks={9:"A",12:".",16:"?",17:",",18:"!"};
      if(marks[i])f=circle(27,27,22,ivory)+type(marks[i],i===17?33:39,37,red);
      else if(i===15)f=p("M12 6H42Q50 6 50 14V32Q50 40 42 40H25L12 49V40Q4 40 4 32V14Q4 6 12 6",teal,gold)+type("?",34,30,ivory);
      else{
        f=rect(8,4,38,46,ivory);
        if(i===14){
          for(let j=0;j<3;j++)f+=circle(16,15+12*j,3.5,j===1?red:ivory)+rect(23,13+12*j,17,4,j===1?red:teal,"none");
        }else{
          f+=rect(14,10,26,6,i===7?red:teal,"none");
          for(let j=0;j<4;j++){
            const on=i===11||i===13&&j===1;
            f+=rect(13,21+j*6,9,3,on?red:mint,"none",1);
            f+=rect(24,21+j*6,16,3,i===8&&j===1?ivory:on||i===10&&j===1?red:mint,i===8&&j===1?red:"none",1);
          }
        }
      }
    }else if(i<32){
      f=rect(4,8,46,40,ivory)+rect(4,8,46,11,teal)+p("M15 5V13M39 5V13","none",gold,4);
      if(i===21)f+=p("M16 35H38V43H16ZM22 34V28M32 34V28",red,gold)+jewel(22,25,2.6)+jewel(32,25,2.6);
      else{
        const mask=["0100010","1111111","","0000100","1110111","0010000","0000001","0000001","0000111","1101110","1110000","0001000","1111110"][i-19];
        for(let j=0;j<7;j++){
          const x=9+j*6;
          f+=circle(x,32,2.55,mask[j]==="1"?red:mint,"none");
          if([22,24,27,29,30].includes(i)&&j===3||i===31&&j===6)f+=p("M"+(x-2)+" 24l2 4 2-4Z",teal,teal);
        }
        f+=p("M9 40H45","none",gold,1.6);
      }
    }else if(i===32)f=p("M9 14L19 4H44V50H9Z",teal,gold)+p("M22 8V15M29 8V15M36 8V15","none","#ffcf5d",4)+type("32",33,18,ivory)+type("MB",45,11,ivory);
    else if(i===33)f=circle(26,27,21,ivory)+p("M26 12V27L15 33","none",teal,4)+circle(39,37,12,red)+type("?",44,20,ivory,39);
    else if(i===34)f=rect(3,10,48,34,ivory)+circle(15,22,5,teal)+p("M8 34Q15 22 22 34Z",teal)+p("M27 18H44M27 24H41","none",teal)+type("№",39,15,red,35);
    else if(i<45 && i!==40 && i!==41){
      const angle=[-90,90,180,225,135,0,0,0,-45,45][i-35];
      f=circle(27,27,23,ivory)+circle(27,27,18,"none",mint)+p("M27 5V9M27 45V49M5 27H9M45 27H49","none",teal,2.5);
      f+='<g transform="rotate('+angle+' 27 27)">'+p("M27 6L33 28H21Z",red,red)+p("M27 47L33 28H21Z",teal)+circle(27,27,3,ivory)+'</g>';
    }else if(i===40||i===41){
      f=rect(23,4,8,46,mint,teal)+jewel(11,27,7)+jewel(43,27,7);
    }else if(i===47){
      f=p("M5 18L20 27L5 36Z",red,red)+p("M25 12L50 27L25 42Z",teal,gold);
    }else if(i===48){
      f=p("M27 6V48","none",gold,5)+p("M6 10H41L49 17L41 24H6Z",teal,gold)+p("M48 27H13L5 34L13 41H48Z",red,gold);
    }else if(i<47){
      f=p("M9 37Q27 4 45 37M36 34L45 37L46 28","none",teal,3)+jewel(i===45?9:45,39,6)+type("?",21,19,red,i===45?9:45);
    }else if(i===52){
      f=direction("burada")+p("M23 20H31M27 16V24","none",teal,2);
    }else{
      const portrait=(x,y,c=teal,letter="")=>circle(x,y,8,c)+(letter?type(letter,y+4,11,ivory,x):
        circle(x,y-2,2.5,ivory,"none")+p("M"+(x-4)+" "+(y+4)+"q4 -6 8 0",ivory,ivory,1));
      const couple=(x,y)=>p("M"+x+" "+y+"c-12 -8 -5 -13 0 -8c5 -5 12 0 0 8Z",red,gold,1);
      if(i===55)f=p("M27 4C20 15 10 25 10 35A17 16 0 0 0 44 35C44 25 34 15 27 4Z",red,gold)+p("M18 33Q17 39 23 42","none",ivory,3);
      else if(i===62)f=portrait(13,21)+portrait(41,21,red)+couple(27,45);
      else if(i===50||i===53)f=p("M12 11V40H42","none",gold,3)+portrait(12,11,teal,"Я")+portrait(12,40,teal,i===50?"Д":"С")+portrait(42,40,red)+couple(27,44);
      else if(i===57||i===58||i===56){
        f=p("M14 11H40M27 11V25H43V42M27 25V42H10","none",gold,2.5)+portrait(14,11,i===57?red:teal,"П")+portrait(40,11,i===58?red:teal,"М")+portrait(10,42,teal,"Я")+portrait(27,42)+portrait(44,42,i===56?red:teal)+couple(18,33);
      }else{
        const right=i===51;
        f=p("M27 9V18M10 26V18H44V26M10 26V44M44 26V44","none",gold,2.5)+portrait(27,9)+portrait(right?44:10,26,teal,right?"М":"П")+portrait(right?10:44,26,[59,60,61].includes(i)?teal:red,i===54?"Ж":i===60?"":"М")+portrait(right?44:10,44,teal,i===60?"":"Я");
        if(i===61)f+=portrait(44,44,red)+couple(31,42);
        else if(i===59||i===60)f+=portrait(44,44,i===59?red:teal);
      }
    }
    return {svg:'<svg viewBox="0 0 54 54" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">'+f+'</svg>',caption:true};
  }
  function diagram(k){
    if(learningSigns.has(k))return learningSign(learningSigns.get(k));
    const arrow=direction(k);
    if(arrow)return {svg:'<svg viewBox="0 0 54 54" aria-hidden="true">'+arrow+'</svg>',caption:true};
    if(!diagramKeys.has(k) && !monthKeys.includes(k) && !dayKeys.includes(k) &&
       !['hafta','hafta içi','hafta sonu','bugün','dün','yarın','buçuk','çeyrek','takvim','pusula'].includes(k))return;
    const id="gem"+(++drawingIndex),gold="#aa7124",teal="#14586a",red="#b52f37",pale="#e8f3ee";
    const fill="url(#"+id+")";
    const path=(d,c="none",edge=teal,w=1.6)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
    const oval=(x,y,rx,ry=rx,c=fill,edge=gold)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+edge+'" stroke-width="1.6"/>';
    const line=d=>path(d,"none",red,3.4);
    const dot=(x,y)=>oval(x,y,2.8,2.8,red,"#fff7dc");
    const box="M7 9H47V45H7Z",frame=path(box,pale),ring=oval(27,27,20,20,pale,teal);
    const poly=(n)=>path(Array.from({length:n},(_,i)=>{
      const a=2*Math.PI*i/n-Math.PI/2+(n%2?0:Math.PI/n);
      return (i?"L":"M")+(27+22*Math.cos(a)).toFixed(2)+" "+(27+22*Math.sin(a)).toFixed(2);
    }).join("")+"Z",fill,gold);
    let figure, caption=false;
    switch(k){
      case "daire": figure=oval(27,27,20);break;
      case "kare": figure=path("M8 8H46V46H8Z",fill,gold);break;
      case "dikdörtgen": figure=path("M4 14H50V40H4Z",fill,gold);break;
      case "üçgen": figure=path("M27 5L50 45H4Z",fill,gold);break;
      case "beşgen": figure=poly(5);break;
      case "altıgen": figure=poly(6);break;
      case "sekizgen": figure=poly(8);break;
      case "oval": figure=oval(27,27,23,14);break;
      case "eşkenar dörtgen": figure=path("M27 3L44 27L27 51L10 27Z",fill,gold);break;
      case "yamuk": figure=path("M15 11H39L50 43H4Z",fill,gold);break;
      case "paralelkenar": figure=path("M17 12H51L37 42H3Z",fill,gold);break;
      case "küp":
      case "hacim":
        figure=path("M27 4L47 14V38L27 50L7 38V14Z",fill,gold)+path("M7 14L27 25L47 14L27 4Z","#8cd8c5",gold)+path("M27 25V50L47 38V14Z",teal,gold);
        if(k==="hacim"){caption=true;figure+=path("M17 20V44M37 20V44M7 26L27 38L47 26M17 9L37 20M17 20L37 9","none","#ffe3ac",1)}
        break;
      case "küre": figure=oval(27,27,21)+oval(20,16,6,4,"#effff4","none")+path("M7 30Q27 43 47 30","none","#93dacf",1);break;
      case "silindir": figure=path("M10 12V42C10 52 44 52 44 42V12Z",fill,gold)+oval(27,12,17,7,"#74d1c6");break;
      case "koni": figure=path("M27 4L8 42Q27 55 46 42Z",fill,gold)+oval(27,42,19,6,teal);break;
      case "piramit": figure=path("M27 4L4 38L31 49L50 37Z",fill,gold)+path("M27 4L31 49L50 37Z",teal,gold);break;
      case "prizma": figure=path("M4 44L17 17L39 6L51 32L30 44Z",fill,gold)+path("M17 17L30 44L51 32L39 6Z",teal,gold);break;
      case "çizgi":figure=path("M4 39L50 15","none",teal,3);break;
      case "çember":figure=oval(27,27,20,20,"none",teal);break;
      case "şekil":figure=oval(18,19,13)+path("M24 20H48V44H24Z","#f3bd58",gold)+path("M16 25L28 48H4Z",red,gold);caption=true;break;
      case "geometri":figure=path("M6 46V8L46 46ZM14 38V27L25 38Z","#f5ce7c",gold)+path("M19 41L34 9L49 41M23 30Q34 36 45 30","none",teal,3)+dot(34,9);caption=true;break;
      case "merkez":figure=ring+dot(27,27);caption=true;break;
      case "alan":figure=frame+path("M17 9V45M27 9V45M37 9V45M7 18H47M7 27H47M7 36H47","none",teal,1);caption=true;break;
      case "doğru parçası":figure=path("M8 37L46 17","none",teal,3)+dot(8,37)+dot(46,17);caption=true;break;
      case "açı":figure=path("M45 9L6 43H50","none",teal,3)+line("M20 31Q25 36 25 43");break;
      case "dik açı":figure=path("M8 6V46H49","none",teal,3)+line("M8 34H20V46");break;
      case "kenar":figure=frame+line("M7 45H47");caption=true;break;
      case "köşegen":figure=frame+line("M7 9L47 45");break;
      case "çap":figure=ring+line("M7 27H47")+dot(27,27);break;
      case "yarıçap":figure=ring+line("M27 27L43 15")+dot(27,27);break;
      case "simetri":figure=path("M22 14L6 27L22 40ZM32 14L48 27L32 40Z",fill,gold)+line("M27 5V49");caption=true;break;
      case "paralel":figure=path("M5 28L41 9M13 45L49 26","none",teal,3);break;
      case "eksen":figure=oval(27,27,15,19,"none",teal)+line("M27 3V51");caption=true;break;
      case "dik":figure=path("M5 31H49","none",teal,3)+line("M24 5V49")+path("M24 22H33V31");break;
      case "buçuk":
      case "çeyrek":figure=ring+path(k==="buçuk"?"M27 7A20 20 0 0 1 27 47Z":"M27 27V7A20 20 0 0 1 47 27Z",fill)+dot(27,27);caption=true;break;
      case "pusula":figure=ring+oval(27,27,16,16,"none",gold)+path("M36 10L31 30L23 25Z",red,red)+path("M18 44L23 25L31 30Z",teal)+dot(27,27);break;
      default:{
        const m=monthKeys.indexOf(k),weekday=dayKeys.indexOf(k);
        caption=true;
        figure=path("M5 10H49V48H5Z","#fffaf0",gold)+path("M5 10H49V20H5Z",fill,teal)+path("M15 6V14M39 6V14","none",gold,4);
        if(m>=0){
          figure+='<text x="27" y="42" font-family="Arial,sans-serif" font-size="23" font-weight="bold" text-anchor="middle" fill="'+teal+'">'+String(m+1).padStart(2,"0")+'</text>';
        }else{
          const rel=["dün","bugün","yarın"].indexOf(k);
          for(let j=0;j<21;j++){
            const d=j%7,x=9+d*6,y=26+Math.floor(j/7)*8;
            const on=(rel>=0?j===9+rel:weekday>=0?d===weekday:k==="hafta sonu"?d>4:k==="hafta içi"?d<5:k==="hafta"?j>=7&&j<14:false);
            figure+=oval(x,y,on?2.6:1.8,on?2.6:1.8,on?red:"#a2bfbd","none");
          }
          if(rel>=0)figure+=path("M24 39H30","none",teal,2);
        }
      }
    }
    const svg='<svg viewBox="0 0 54 54" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs><radialGradient id="'+id+'" cx="32%" cy="22%" r="80%"><stop stop-color="#86ddce"/><stop offset=".5" stop-color="#19817f"/><stop offset="1" stop-color="#103e56"/></radialGradient></defs>'+figure+'</svg>';
    return {svg,caption};
  }
  function art(el,tile,large=false,onMissing){
    const k=lower(tile.tr),pic=pictures.get(k);
    if(tile.icon && custom.has(k))return false;
    const drawing=diagram(k);
    if(drawing){
      const a=node(el,"iz-art");
      a.innerHTML=drawing.svg;
      if(!large && drawing.caption){
        a.classList.add("iz-art-captioned");
        label(el,shortCaption.get(k)||tile.ru,"ru");
      }
      return true;
    }
    if(pic && !(k==='domuz' && !/свинья|порос/.test(tile.ru))){
      const {sheet,cell}=pic;
      const a=node(el,'iz-art');
      const caption=!large && (captioned.has(k) || (sheet>=15 && !clearArt.has(k)));
      if(caption){
        a.classList.add("iz-art-captioned");
        label(el,shortCaption.get(k)||tile.ru,'ru');
      }
      const url='assets/iznik/mini-'+sheet+(sheet>=35 && sheet<=40?'.jpg':'.webp');
      if(typeof Image!=="undefined") readSheet(url).then(src=>{
        if(!a.parentNode)return;
        if(src && paintMiniature(a,src,sheet,cell,large))return;
        a.remove();
        if(onMissing)onMissing();
        else if(large) el.style.display="none";
        else {if(!caption)label(el,tile.ru,'ru');fit(el)}
      });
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
      const max=picture?29:el.querySelector('.iz-trace')?41:60;
      const word=text.textContent.replace(/\u00ad/g,"");
      if(text.textContent!==word)text.textContent=word;
      text.style.overflowWrap="normal";
      text.style.fontSize=(picture?14:16)+"px";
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
        if(size<=12 && picture && item.max===29){
          picture.classList.add("iz-compact");
          item.max=41;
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
    sw.controller?.postMessage("iznik-status-v59",[channel.port2]);
  }
  return {deck,art,hasIllustration,label,fit,fitAll,checkOffline,preferCustom};
})();
