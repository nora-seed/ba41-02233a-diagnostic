# Görsel kaynakları ve işleme notları

Bu projede yapay zekâ ile üretilmiş anakart görseli kullanılmaz. Kart fotoğrafları, kullanıcının kendi **Samsung NP270E5E / BA41-02243A** kartından çekilmiştir.

## Kaynak fotoğraflar

| Dosya | Kaynak | Not |
| --- | --- | --- |
| `assets/source/board-user-1.jpeg` | Kullanıcının kendi fotoğrafı (8064×6048) | Üst yüz (bileşen tarafı). CPU soğutucusu, NVIDIA GPU, PCH, RAM slotları, fan ve konnektörler görünür. |
| `assets/source/board-user-2.jpeg` | Kullanıcının kendi fotoğrafı (8064×6048) | Alt yüz (lehim tarafı). BIOS çipi, SMSC EC, CMOS pil, DDR regülatörü, kart okuyucu ve batarya konnektörü görünür. |

Fotoğrafların telif hakkı kullanıcıya aittir. Görseller yalnızca kartın tanımlanması ve ölçüm noktalarının gösterilmesi amacıyla kullanılmıştır; üzerlerinde üçüncü taraf filigranı yoktur.

## Üretilen dosyalar

`npm run assets` komutu şunları üretir:

- `public/images/board-top.webp` — üst yüz, 1400×1050
- `public/images/board-bottom.webp` — alt yüz, 1400×1050
- `public/images/board-vrm.webp` — üst yüzden VCORE yakın çekimi, 1200×692
- `public/icons/icon-192.png`
- `public/icons/icon-512.png`
- `public/icons/maskable-512.png`

48 MP JPEG'ler `jpeg-js` ile çözülür (Jimp'in varsayılan çözücüsü bu boyutta bellek yetersizliğine düşer), alan ortalamasıyla küçültülür ve `cwebp` ile WebP'ye çevrilir.

VCORE yakın çekimi, üst yüz fotoğrafının `x=3600, y=1800, w=2600, h=1500` bölgesinden alınır. Bu bölgede iki adet **R39** VCORE bobini, CPU soketi ve çevresindeki MLCC kondansatörler görünür.

## İşaretli noktalar hakkında

- Uygulamadaki işaretler, fotoğraf üzerinde yüzde koordinatlarla yerleştirilmiştir.
- Boardview olmadığı için kesin `PQ`, `PU`, `PL` gibi parça numaraları uydurulmamıştır.
- İşaretler işlevsel bölgeleri gösterir: DC giriş, batarya konnektörü, buton/LED FPC, PCH, GPU, CPU, R39 VCORE bobinleri, RAM slotları, fan, USB, LCD/eDP, BIOS, CMOS, SMSC EC, DDR regülatörü ve kart okuyucu.
- Özellikle **LCD/eDP** ve **buton/LED FPC** işaretleri, boardview olmadığı için “aday” olarak işaretlenmiştir; ölçümden önce kabloyu takip ederek doğrula.
- Kart revizyonuna göre parça yerleşimi değişebilir; ölçümden önce kartın kendi üzerindeki baskı ve bileşenleri doğrula.

## İkonlar

PWA ikonları Jimp ile bu proje için sıfırdan çizilmiştir. `public/favicon.svg` elle yazılmıştır. Kart fotoğraflarıyla karıştırılmaması için ikonlarda gerçek kart görseli kullanılmamıştır.

## Değiştirmek istersen

Kaynak fotoğrafları `assets/source/` içinde aynı adlarla değiştirip `npm run assets` komutunu çalıştır. `src/data/board.ts` içindeki `width`, `height` ve işaret koordinatlarını yeni görsele göre güncellemeyi unutma.
