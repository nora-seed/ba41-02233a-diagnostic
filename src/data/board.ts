import type { BoardView, Marker } from "../types";

/**
 * Kart görünümleri: kullanıcının kendi BA41-02243A (Lampard N14X Rev 1.0)
 * fotoğrafları. Koordinatlar yüzde olarak, her görünümün kendi görseline göre
 * verilir.
 */
export const boardViews: BoardView[] = [
  {
    id: "top",
    label: "Üst yüz",
    image: "images/board-top.webp",
    width: 1400,
    height: 1050,
    caption:
      "Üst yüz (kendi fotoğrafın): CPU soğutucusu, NVIDIA GPU, PCH, RAM slotları, fan ve konnektörler.",
  },
  {
    id: "bottom",
    label: "Alt yüz",
    image: "images/board-bottom.webp",
    width: 1400,
    height: 1050,
    caption:
      "Alt yüz: BIOS çipi, SMSC EC, CMOS pil, DDR regülatörü ve kart okuyucu.",
  },
  {
    id: "vrm",
    label: "VCORE yakın",
    image: "images/board-vrm.webp",
    width: 1200,
    height: 692,
    caption:
      "VCORE yakın çekim: R39 bobinleri ve CPU soketi. Ölçümü bobinin üst metal yüzeyinden yap.",
  },
];

export const markers: Marker[] = [
  // ---- Üst yüz ----
  {
    id: "m-dc",
    view: "top",
    x: 29,
    y: 13,
    label: "DC giriş (19V)",
    detail:
      "Beyaz, 2 kalın pinli konnektör. DC jak kablosu buraya oturur; adaptör takılıyken 19V burada ölçülür. Boardview olmadığı için kabloyu takip ederek doğrula.",
    stepIds: ["p1-adapter", "p1-jack", "p1-diode19", "p1-psu"],
    tone: "power",
  },
  {
    id: "m-batt",
    view: "top",
    x: 13.6,
    y: 8.4,
    label: "Batarya konnektörü",
    detail:
      "7 kalın pinli siyah konnektör. Alt yüzde B13392 yazılı. Batarya takılıyken ana pinlerde ~11V; sadece adaptörle bazı pinlerde 3.3V standby görülebilir.",
    stepIds: ["p0-visual", "p1-psu"],
    tone: "power",
  },
  {
    id: "m-kbd",
    view: "top",
    x: 5.4,
    y: 11.2,
    label: "Buton / LED FPC",
    detail:
      "9 pinli beyaz konnektör. Power butonu veya LED kablosu olabilir; boardview olmadığı için kabloyu takip ederek doğrula. Buton boşta ~3.3V, basınca 0V olmalı.",
    stepIds: ["p2-button"],
    tone: "connector",
  },
  {
    id: "m-pch",
    view: "top",
    x: 22.5,
    y: 26,
    label: "PCH (1.05V)",
    detail:
      "Beyaz termal pedin (BA62-00605B) altındaki PCH. 1.05V çekirdek beslemesi çevresindeki bobin veya test padinden ölçülür.",
    stepIds: ["p3-pch"],
    tone: "chip",
  },
  {
    id: "m-gpu",
    view: "top",
    x: 37.5,
    y: 24,
    label: "GPU (NVIDIA)",
    detail:
      "GPU yazan gümüş kalkanın altında NVIDIA GeForce 710M. Çevresindeki bobinler GPU ve VRAM raylarını besler.",
    stepIds: ["p3-gpu"],
    tone: "chip",
  },
  {
    id: "m-cpu",
    view: "top",
    x: 58.3,
    y: 54.1,
    label: "CPU (soketli)",
    detail:
      "CPU yazan bakır soğutucu plakasının altında soketli Intel CPU (PGA). Soğutucu vidalarını sökmeden CPU'yu çıkarma; soket kilidini dikkatle aç.",
    stepIds: ["p3-cpu-aux", "p3-vcore"],
    tone: "chip",
  },
  {
    id: "m-cpu-vrm",
    view: "top",
    x: 57.4,
    y: 39,
    label: "VCORE bobinleri (R39)",
    detail:
      "CPU'nun hemen üstündeki R39 yazılı iki bobin. VCORE çıkışı bobinin lehim ayağından veya üst metal yüzeyinden ölçülür; tetiklemeden önce 0V normaldir.",
    stepIds: ["p1-diode-vcore", "p3-vcore"],
    tone: "power",
  },
  {
    id: "m-ram",
    view: "top",
    x: 57,
    y: 69,
    label: "RAM slotları",
    detail:
      "İki SO-DIMM slotu. Tek modülle ve slotları değiştirerek dene; DDR3 ile DDR3L'yi karıştırma.",
    stepIds: ["p4-ram"],
    tone: "data",
  },
  {
    id: "m-fan",
    view: "top",
    x: 77,
    y: 50.5,
    label: "Fan konnektörü",
    detail:
      "4 pinli beyaz konnektör. 1. bacak ~5V, 2. GND, 3. takometre, 4. PWM. Fan kablosunu çekerken konnektörü tut.",
    stepIds: ["p3-fan"],
    tone: "connector",
  },
  {
    id: "m-usb",
    view: "top",
    x: 80,
    y: 57,
    label: "USB / 5V",
    detail:
      "USB-A portu. VBUS bacağı 5V standby için güvenli ölçüm noktasıdır; portun içine prob sokma.",
    stepIds: ["p1-diode5v", "p2-5v"],
    tone: "power",
  },
  {
    id: "m-lcd",
    view: "top",
    x: 3.3,
    y: 20,
    label: "LCD/eDP (aday)",
    detail:
      "Sol menteşe bölgesindeki geniş flat konnektör (fotoğrafta 40 pinli FPC) panel kablosunun en güçlü adayı. Kabloyu takip ederek doğrula. LCDVCC ~3.3V, backlight 12–20V.",
    stepIds: ["p5-panel", "p5-backlight"],
    tone: "connector",
  },

  // ---- Alt yüz ----
  {
    id: "m-bios",
    view: "bottom",
    x: 25,
    y: 19,
    label: "BIOS çipi",
    detail:
      "8 bacaklı SOIC-8 çip (NS0013 / 25Q64 ailesi). 8. bacak VCC (3.3V), 4. bacak GND, 1. bacak CS#. Nokta işareti 1. bacağı gösterir.",
    stepIds: ["p1-diode3v3", "p2-3v3", "p4-bios"],
    tone: "chip",
  },
  {
    id: "m-cmos",
    view: "bottom",
    x: 43,
    y: 80.5,
    label: "CMOS pil",
    detail:
      "Yuvarlak CR2032 yuvası ('push' oku ile). Kart güçsüzken pilin üst yüzeyinde 2.8–3.2V bekle.",
    stepIds: ["p2-cmos"],
    tone: "power",
  },
  {
    id: "m-ec",
    view: "bottom",
    x: 86.6,
    y: 31.2,
    label: "EC (SMSC)",
    detail:
      "SMSC EC (kare QFP). Power butonu sinyali, RSMRST# ve fan komutları bu çipin çevresinde. Boardview yok; test padini kabloyla takip et.",
    stepIds: ["p2-rsmrst", "p2-button"],
    tone: "chip",
  },
  {
    id: "m-batt-bottom",
    view: "bottom",
    x: 81.7,
    y: 16,
    label: "Batarya (B13392)",
    detail:
      "B13392 yazılı 7 kalın pinli konnektör. Üst yüzdeki siyah batarya konnektörünün lehim yüzü. Batarya kablosunu buradan takip et.",
    stepIds: ["p0-visual", "p1-psu"],
    tone: "power",
  },
  {
    id: "m-ddr-vrm",
    view: "bottom",
    x: 51.1,
    y: 73.9,
    label: "DDR regülatörü",
    detail:
      "CMOS yuvasının sağ üstündeki büyük gri bobin (DDR VDD) ve yanındaki 1R5R bobin (VTT adayı). DDR3 ~1.5V, DDR3L ~1.35V; VTT yarısıdır. Bobinin lehim ayağından veya çıkış kondansatöründen ölç; RAM slotuna prob sokma.",
    stepIds: ["p3-ddr", "p3-vtt"],
    tone: "power",
  },
  {
    id: "m-card",
    view: "bottom",
    x: 21.5,
    y: 94,
    label: "Kart okuyucu",
    detail:
      "SD kart okuyucu (alt yüz, sol alt). Sıvı teması, eğik pin veya kırık yuva için gözle kontrol et.",
    stepIds: ["p0-visual"],
    tone: "connector",
  },

  // ---- VCORE yakın çekim ----
  {
    id: "m-vrm-coil",
    view: "vrm",
    x: 38.3,
    y: 42.9,
    label: "R39 VCORE bobinleri",
    detail:
      "İki R39 bobininden soldaki. VCORE ~0.55–1.20V; tetiklemeden önce 0V normal. Diyot modunda 0.02–0.30V. Ölçümü bobinin lehim ayağından veya üst metal yüzeyinden yap.",
    stepIds: ["p1-diode-vcore", "p3-vcore"],
    tone: "power",
  },
];

export function markersForStep(stepId: string): Marker[] {
  return markers.filter((m) => m.stepIds.includes(stepId));
}

export function markerById(id: string): Marker | undefined {
  return markers.find((m) => m.id === id);
}

export function viewById(id: BoardView["id"]): BoardView {
  return boardViews.find((v) => v.id === id) ?? boardViews[0];
}
