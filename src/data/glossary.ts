export type GlossaryCategory =
  | "Temel"
  | "Güç"
  | "Sinyal"
  | "Parça"
  | "Araç";

export interface GlossaryTerm {
  term: string;
  short: string;
  detail: string;
  category: GlossaryCategory;
}

export const glossary: GlossaryTerm[] = [
  {
    term: "Anakart",
    short: "Bilgisayarın bütün parçalarının üzerine takıldığı büyük devre kartı.",
    detail:
      "CPU, RAM, ekran, fan ve güç girişi bu kart üzerinden birbirine bağlanır. Kartın yolları bakır izlerdir; elektrik bu izlerden akar.",
    category: "Temel",
  },
  {
    term: "GND (Toprak)",
    short: "Elektriğin geri döndüğü ortak yol.",
    detail:
      "Multimetrenin siyah ucu genelde GND'ye bağlanır. Kartın metal vidalama delikleri ve geniş bakır alanları çoğu zaman GND'dir.",
    category: "Temel",
  },
  {
    term: "Voltaj (V)",
    short: "Elektriğin 'itme gücü'. Suyun basıncı gibi düşün.",
    detail:
      "19V adaptörün girişidir; 3.3V ve 5V kartın küçük parçalarını besler; VCORE CPU'nun çekirdeğini besler. Voltaj yoksa o parça çalışmaz.",
    category: "Temel",
  },
  {
    term: "Akım (A)",
    short: "Bir hattan saniyede geçen elektrik miktarı. Suyun debisi gibi.",
    detail:
      "Standby akımı normalde birkaç miliamperdir. 500 mA üstü akım genelde kısa devre veya aşırı yük işaretidir.",
    category: "Temel",
  },
  {
    term: "Direnç (Ω)",
    short: "Bir hattın elektriği ne kadar zor geçirdiği.",
    detail:
      "Kısa devrede direnç sıfıra yakındır. VCORE gibi güçlü hatlarda düşük direnç normaldir; bu yüzden diyot modu daha güvenli bir hızlı kontroldür.",
    category: "Temel",
  },
  {
    term: "Kısa devre",
    short: "Elektriğin kestirme yoldan toprağa gitmesi.",
    detail:
      "Kısa devre olan hatta akım çok yükselir, kart ısınır ve korumaya geçer. Fanın dönüp durması sık sık kısa devre korumasıdır.",
    category: "Güç",
  },
  {
    term: "19V hattı",
    short: "Adaptörden gelen ana güç yolu.",
    detail:
      "DC jak üzerinden girer; şarj devresi, 3.3V/5V regülatörleri ve VRM'leri besler. 19V hattındaki kısa devre kartı açılmadan kapatır.",
    category: "Güç",
  },
  {
    term: "3.3V standby",
    short: "Kart kapalıyken bile açık kalan küçük güç rayı.",
    detail:
      "EC ve BIOS bu hat olmadan çalışamaz. Adaptör takılıyken BIOS çipinin 8. bacağında 3.3V görmelisin.",
    category: "Güç",
  },
  {
    term: "5V standby",
    short: "USB, fan ve bazı çevre birimlerinin güç rayı.",
    detail:
      "Bazı kartlarda 3.3V'den sonra üretilir. 5V yoksa fan dönmez veya USB çalışmaz.",
    category: "Güç",
  },
  {
    term: "VCORE",
    short: "CPU'nun çekirdeğini besleyen ana voltaj.",
    detail:
      "Yüke göre yaklaşık 0.55–1.20V arasında değişir. VCORE yoksa CPU çalışmaz; VCORE kısa devreyse kart korumaya geçer.",
    category: "Güç",
  },
  {
    term: "VRM",
    short: "Voltajı CPU/GPU'nun istediği seviyeye indiren güç devresi.",
    detail:
      "Bobin, MOSFET ve PWM entegresinden oluşur. Bobinin üstündeki metal yüzey, çıkış voltajını ölçmek için uygun bir noktadır.",
    category: "Güç",
  },
  {
    term: "Bobin",
    short: "VRM'in enerji depolayan metal sarımı.",
    detail:
      "Kart üzerinde gri/kare gövde olarak görünür; üzerinde 1R0, 2R2, R39 gibi kodlar olabilir. Üst yüzeyi genelde çıplak lehimdir.",
    category: "Parça",
  },
  {
    term: "MOSFET",
    short: "Elektriği hızlı açıp kapatan elektronik anahtar.",
    detail:
      "VRM'de voltajı kıyıp düşürmek için kullanılır. Kısa devre olursa VCORE hattı toprağa bağlanır ve kart korumaya geçer.",
    category: "Parça",
  },
  {
    term: "Kondansatör",
    short: "Kısa süreli enerji depolayan küçük parça.",
    detail:
      "Voltaj dalgalanmalarını yumuşatır. MLCC tipi küçük kondansatörler sık sık kısa devreye düşer; enjeksiyon testinde ısınarak kendini belli eder.",
    category: "Parça",
  },
  {
    term: "Diyot modu",
    short: "Multimetrenin güçsüz kartta kısa devre aradığı mod.",
    detail:
      "Siyah uç GND'ye, kırmızı uç ölçülecek hatta değdirilir. 0.000V tam kısa devre, OL açık hat demektir. Kart mutlaka güçsüz olmalı.",
    category: "Araç",
  },
  {
    term: "Standby",
    short: "Kart kapalıyken de çalışan küçük uyanık devre.",
    detail:
      "EC, BIOS ve güç butonu standby'da beslenir. Standby akımı normalde 0–50 mA aralığındadır.",
    category: "Güç",
  },
  {
    term: "EC (Embedded Controller)",
    short: "Kartın açma/kapama ve fan gibi işlerini yöneten küçük beyin.",
    detail:
      "Power butonunu izler, 3.3V/5V raylarını açar, fanı kontrol eder ve PCH'e RSMRST# sinyali verir. EC'nin kendi firmware'i vardır.",
    category: "Parça",
  },
  {
    term: "PCH",
    short: "CPU ile çevre birimleri arasındaki trafik polisi.",
    detail:
      "SATA, USB, ses ve görüntü yollarını yönetir. PCH 1.05V beslemesi yoksa kart POST'a başlayamaz.",
    category: "Parça",
  },
  {
    term: "BIOS",
    short: "Kartın açılış talimatlarının saklandığı küçük çip.",
    detail:
      "Bilgisayar açılırken CPU'ya 'şu parçaları kontrol et, şuradan başla' der. Bozulursa kart hiç görüntü vermeyebilir. Çip genelde 8 bacaklı SOIC-8'dir.",
    category: "Parça",
  },
  {
    term: "CMOS pil",
    short: "BIOS ayarlarını ve saati kart kapalıyken koruyan 3V pil.",
    detail:
      "Genelde CR2032'dir. 2.8V altına düşerse ayarlar kaybolur; bazı Samsung kartlarda fanın kısa süre dönüp durmasına yol açabilir.",
    category: "Parça",
  },
  {
    term: "RSMRST#",
    short: "EC'nin PCH'e 'güç hazır' dediği sinyal.",
    detail:
      "3.3V seviyesinde olması beklenir. Yoksa PCH uyanmaz; sorun EC, BIOS veya 3.3V beslemesindedir. # işareti sinyalin düşükken aktif olduğunu anlatır.",
    category: "Sinyal",
  },
  {
    term: "DDR / RAM",
    short: "Bilgisayarın kısa süreli hafızası.",
    detail:
      "DDR3 genelde 1.5V, DDR3L 1.35V ister. VTT voltajı DDR'nin yaklaşık yarısıdır. Bozuk veya kirli RAM görüntüsüzlük yapar.",
    category: "Parça",
  },
  {
    term: "VTT",
    short: "DDR sinyalleri için sonlandırma voltajı.",
    detail:
      "Genelde DDR voltajının yarısıdır: 1.5V DDR için 0.75V, 1.35V DDR için 0.675V. Yoksa RAM eğitimi tamamlanamaz.",
    category: "Sinyal",
  },
  {
    term: "POST",
    short: "Kartın açılışta kendini test etme süreci.",
    detail:
      "Power-on self-test. CPU, RAM, ekran ve çevre birimlerini kontrol eder. POST tamamlanmazsa görüntü gelmez.",
    category: "Sinyal",
  },
  {
    term: "BGA",
    short: "Alt yüzeyinde küçük lehim topları olan çip.",
    detail:
      "PCH ve GPU bu kartta BGA'dır; CPU ise soketlidir (PGA). BGA sökme özel istasyon ve deneyim ister; bu rehberde ana akış BGA sökme içermez.",
    category: "Parça",
  },
  {
    term: "LCDVCC",
    short: "Panelin elektronik kartını besleyen voltaj.",
    detail:
      "Genelde 3.3V'tur. Yoksa panel karanlık kalır. Panel konnektörü yakınındaki fuse atabilir.",
    category: "Güç",
  },
  {
    term: "Backlight",
    short: "Ekranı arkadan aydınlatan LED grubu.",
    detail:
      "12V veya 19–20V ile çalışabilir. Backlight yoksa görüntü karanlık kalır; fenerle bakınca hayalet görüntü görülebilir.",
    category: "Güç",
  },
  {
    term: "eDP",
    short: "Dizüstü ekranına görüntü taşıyan flat kablo standardı.",
    detail:
      "Panel konnektörü ve kablo hassastır. Gevşek, katlanmış veya yırtılmış eDP kablosu görüntüsüzlük yapar.",
    category: "Sinyal",
  },
  {
    term: "FPC",
    short: "Bükülebilir flat kablo.",
    detail:
      "Power butonu, klavye ve touchpad gibi parçalar FPC ile bağlanır. Konnektör kilidi açılmadan çekilirse kablo veya pad kırılır.",
    category: "Parça",
  },
  {
    term: "Lab güç kaynağı",
    short: "Voltaj ve akım limitini ayarlayabildiğin güvenli masaüstü besleme.",
    detail:
      "Bu rehberde 19V / 1A limitiyle kullanılır. Akım limiti, kısa devre olduğunda kartın ve kendinin zarar görmesini engeller.",
    category: "Araç",
  },
  {
    term: "Enjeksiyon",
    short: "Kısa devreli hatta kontrollü düşük voltaj verme yöntemi.",
    detail:
      "Akım limitli güç kaynağıyla yapılır. Kısa devre olan parça ısınır; alkol buharı veya termal kamera ile bulunur. Sadece deneyimliysen yap.",
    category: "Araç",
  },
  {
    term: "Boardview",
    short: "Anakartın tüm yollarını ve test noktalarını gösteren şema.",
    detail:
      "Bu kart için elimizde boardview yok. Bu yüzden bazı test noktaları işlevsel olarak tarif edilir; kesin PQ/PU numarası verilmez.",
    category: "Araç",
  },
];

export function searchGlossary(query: string): GlossaryTerm[] {
  const normalized = query.trim().toLocaleLowerCase("tr");
  if (!normalized) return glossary;
  return glossary.filter((entry) =>
    `${entry.term} ${entry.short} ${entry.detail} ${entry.category}`
      .toLocaleLowerCase("tr")
      .includes(normalized),
  );
}

export const glossaryCategories: GlossaryCategory[] = [
  "Temel",
  "Güç",
  "Sinyal",
  "Parça",
  "Araç",
];
