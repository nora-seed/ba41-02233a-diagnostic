# Görsel kaynakları ve işleme notları

Bu projede yapay zekâ ile üretilmiş anakart görseli kullanılmaz. Tüm kart fotoğrafları halka açık ürün ilanlarından alınmıştır.

## Kaynak fotoğraflar

| Dosya | Kaynak | Not |
| --- | --- | --- |
| `assets/source/board-top.jpg` | Amazon ürün ilanı — Samsung NP530U4E anakart görseli (1227×992) | Temiz üst yüz görünümü. CPU, GPU/PCH, RAM slotları, BIOS çipi ve konnektörler görünür. |
| `assets/source/board-bottom.webp` | AliExpress ürün ilanı — BA41-02233A anakart (1000×1000) | Alt yüz görünümü. Satıcı filigranı (**迅达科技 / Yu Teng**) görselin üzerindedir. |

Alt yüz fotoğrafındaki kırmızı filigran, görselin sahibi olan satıcıya aittir. Görsel yalnızca kartın tanımlanması ve ölçüm noktalarının gösterilmesi amacıyla, kaynağı belirtilerek kullanılmıştır. Filigranı kaldırmak için yapılan denemeler kullanılmamıştır.

## Üretilen dosyalar

`npm run assets` komutu şunları üretir:

- `public/images/board-top.webp` — üst yüz, 1227×992
- `public/images/board-bottom.webp` — alt yüz, 1000×1000 (filigranlı)
- `public/images/board-vrm.webp` — alt yüzden VRM yakın çekimi, 960×660
- `public/icons/icon-192.png`
- `public/icons/icon-512.png`
- `public/icons/maskable-512.png`

VRM yakın çekimi, alt yüz fotoğrafının `x=230, y=430, w=480, h=330` bölgesinden alınır ve 2× büyütülür. Bu bölgede dört adet FDPC bobin ve çevresindeki VRM devresi görünür.

## İşaretli noktalar hakkında

- Uygulamadaki işaretler, fotoğraf üzerinde yüzde koordinatlarla yerleştirilmiştir.
- Boardview olmadığı için kesin `PQ`, `PU`, `PL` gibi parça numaraları uydurulmamıştır.
- İşaretler işlevsel bölgeleri gösterir: DC giriş, BIOS çipi, CPU, GPU/PCH, RAM slotları, fan, LCD, CMOS, klavye FPC, USB, VRM bobinleri ve EC çevresi.
- Kart revizyonuna göre parça yerleşimi değişebilir; ölçümden önce kartın kendi üzerindeki baskı ve bileşenleri doğrula.

## İkonlar

PWA ikonları Jimp ile bu proje için sıfırdan çizilmiştir. `public/favicon.svg` elle yazılmıştır. Kart fotoğraflarıyla karıştırılmaması için ikonlarda gerçek kart görseli kullanılmamıştır.

## Değiştirmek istersen

Kaynak fotoğrafları `assets/source/` içinde aynı adlarla değiştirip `npm run assets` komutunu çalıştır. `src/data/board.ts` içindeki `width`, `height` ve işaret koordinatlarını yeni görsele göre güncellemeyi unutma.
