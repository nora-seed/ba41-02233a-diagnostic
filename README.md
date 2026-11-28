# BA41-02243A Kart Doktoru

Samsung **NP270E5E / 270E4V** dizüstü bilgisayarın **BA41-02243A** (Lampard N14X Rev 1.0, BA92-12717A) anakartı için Türkçe, adım adım, ölçüm tabanlı arıza teşhis rehberi.

Uygulama, “fan dönüp duruyor, ekran karanlık” belirtisiyle başlayan bir teşhis akışını; kullanıcının kendi kartından çekilmiş fotoğraflar, işaretli ölçüm noktaları, beklenen değerler, çocuk diliyle benzetmeler ve test kapılı adım onaylarıyla yürütür.

**Canlı uygulama:** <https://nora-seed.github.io/ba41-02233a-diagnostic/>

## Neler var?

- **6 faz, 40+ adım:** hazırlık, ön kontrol, standby, tetikleme, BIOS/POST ve görüntü.
- **Ölçüm kapısı:** bir ölçüm adımını geçmek için girilen değerlerin tolerans aralığında olması gerekir. Aralık dışı değerde “Testi geçemedim” ile ilgili arıza dalına yönlendirir.
- **Yan dallar:** 19V/3.3V/5V/VCORE kısa devresi, adaptör, jak, buton, EC/RSMRST#, BIOS, RAM, panel ve backlight için ayrı inceleme dalları.
- **Gerçek kart haritası:** kullanıcının kendi kartının üst yüzü, alt yüzü ve VCORE yakın çekimi; işaretli ölçüm noktaları ve açıklamaları.
- **Teşhis motoru:** ölçümleri ve yanıtları önceliklendirerek olası arızaları gerekçe + öneriyle sıralar.
- **Mini sözlük:** VCORE, PCH, EC, RSMRST#, diyot modu, backlight gibi terimlerin çocuk diliyle açıklamaları.
- **Kalıcı ilerleme:** ölçümler, yanıtlar ve adım durumları `localStorage` içinde saklanır.
- **PWA:** çevrimdışı çalışır, telefona/ana ekrana kurulabilir.
- **Uzman modu:** isteğe bağlı teknik notlar.

## Kart kimliği

| Alan | Değer |
| --- | --- |
| Model | Samsung NP270E5E / 270E4V (ATIV Book 2) |
| Anakart | BA41-02243A |
| Montaj kodu | BA92-12717A |
| Kod adı | Lampard N14X Rev 1.0 |
| CPU | Soketli Intel (PGA, Ivy Bridge) |
| GPU | NVIDIA GeForce 710M (ayrı GPU) |
| Bellek | DDR3 / DDR3L, 2 slot |
| BIOS | NS0013 / 25Q64 tipi SOIC-8 |
| EC | SMSC (kare QFP) |

## Teknolojiler

- Vite 7 + React 19 + TypeScript
- `vite-plugin-pwa` (Workbox)
- Vitest + Testing Library + jsdom
- GitHub Actions + GitHub Pages

## Yerel geliştirme

```bash
npm install
npm run dev
```

Üretim derlemesi:

```bash
npm run build
npm run preview
```

Testler:

```bash
npm test
npm run validate:content
```

Görselleri ve PWA ikonlarını yeniden üretmek için (Jimp + `jpeg-js` + `cwebp` gerekir):

```bash
npm run assets
```

## Proje yapısı

```text
src/
  data/
    steps.ts          # adım grafiği ve tüm rehber metni
    measurements.ts   # ölçüm tanımları, toleranslar, değerlendirme
    board.ts          # kart görünümleri ve işaretli noktalar
    glossary.ts       # mini sözlük
  lib/
    flow.ts           # adım geçişleri, dallar, ilerleme
    storage.ts        # localStorage kalıcılığı
    diagnosis.ts      # olası arıza sıralama motoru
  components/         # StepCard, BoardMap, DiagnosisView, ...
  App.tsx
  styles.css
public/
  images/             # webp kart fotoğrafları
  icons/              # PWA ikonları
assets/source/        # işlenmemiş kaynak fotoğraflar
```

## Yayınlama

`main` dalına yapılan her push, GitHub Actions ile test edilir ve GitHub Pages'e yayınlanır. Pages kaynağı **GitHub Actions** olarak ayarlanmalıdır.

## Görseller ve kaynaklar

Kart fotoğrafları kullanıcının kendi BA41-02243A kartından çekilmiştir. Ayrıntılar için [ASSETS.md](ASSETS.md) dosyasına bak.

## Güvenlik ve sınırlar

- Bu uygulama **eğitim ve teşhis** amaçlıdır; kesin onarım talimatı veya garanti vermez.
- Boardview olmadığı için bazı test noktaları işlevsel olarak tarif edilir; kesin `PQ/PU` parça numarası verilmez.
- Kart revizyonuna göre parça yerleşimi ve test noktaları değişebilir.
- Yüksek voltaj, kısa devre, BGA rework ve lehim işlemleri risklidir. Deneyimli değilsen bir tamirciye danış.
- Lab güç kaynağında akım limitini 1A'nın üstüne çıkarma; kısa devreli kartı uzun süre enerjide tutma.

## Lisans

MIT — bkz. [LICENSE](LICENSE).
