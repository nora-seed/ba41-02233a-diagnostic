import type { BoardView, Marker } from "../types";

export const boardViews: BoardView[] = [
  {
    id: "top",
    label: "Üst yüz",
    image: "images/board-top.webp",
    width: 1227,
    height: 992,
    caption:
      "Üst yüz: CPU, GPU/PCH, RAM slotları, BIOS çipi ve konnektörler. Görsel: halka açık ürün ilanı.",
  },
  {
    id: "bottom",
    label: "Alt yüz",
    image: "images/board-bottom.webp",
    width: 1000,
    height: 1000,
    caption:
      "Alt yüz: lehimli RAM yongaları, CPU VRM bölgesi ve EC çevresi. Görsel: halka açık ürün ilanı (filigranlı).",
  },
  {
    id: "vrm",
    label: "VRM yakın",
    image: "images/board-vrm.webp",
    width: 960,
    height: 660,
    caption:
      "Alt yüz yakın çekim: CPU VCORE bobinleri. Ölçümü bobinin üstündeki lehimli yüzeyden yap.",
  },
];

export const markers: Marker[] = [
  {
    id: "m-dc",
    view: "top",
    x: 3.4,
    y: 62,
    label: "DC giriş / batarya",
    detail:
      "Sol kenardaki uzun konnektör batarya; hemen üstündeki küçük konnektör DC jack kablosu. 19V buradan girer.",
    stepIds: ["p1-jack", "p2-3v3"],
    tone: "power",
  },
  {
    id: "m-bios",
    view: "top",
    x: 80.6,
    y: 12.5,
    label: "BIOS çipi",
    detail:
      "SATA portunun solunda, 8 bacaklı W25Q64 benzeri çip. 8. bacak 3.3V beslemedir; 1. bacak CS#.",
    stepIds: ["p2-3v3", "p4-bios"],
    tone: "chip",
  },
  {
    id: "m-cpu",
    view: "top",
    x: 44.5,
    y: 30,
    label: "CPU (i5-3337U)",
    detail:
      "Sol büyük BGA. Üzerinde SR0XL benzeri Intel kodu var. Lehimli; sökülmez.",
    stepIds: ["p3-vcore", "p3-cpu-aux"],
    tone: "chip",
  },
  {
    id: "m-gpu",
    view: "top",
    x: 67.5,
    y: 30,
    label: "GPU / PCH",
    detail:
      "Sağ büyük BGA. Ayrı AMD GPU varsa GPU; UMA kartta PCH olabilir. Çevresindeki 1R0 bobinler bu çipin raylarıdır.",
    stepIds: ["p3-pch", "p3-gpu"],
    tone: "chip",
  },
  {
    id: "m-ram",
    view: "top",
    x: 65,
    y: 52,
    label: "RAM slotları",
    detail:
      "İki uzun slot. Altlarında DDR VRM bobinleri var. Tek modülle ve slotları değiştirerek dene.",
    stepIds: ["p3-ddr", "p4-ram"],
    tone: "data",
  },
  {
    id: "m-fan",
    view: "top",
    x: 94.5,
    y: 5.5,
    label: "Fan konnektörü",
    detail:
      "Sağ üstte 4 pinli beyaz konnektör. 1. bacak genelde 5V, 2. GND, 3. takometre, 4. PWM.",
    stepIds: ["p3-fan"],
    tone: "connector",
  },
  {
    id: "m-lcd",
    view: "top",
    x: 61,
    y: 6.5,
    label: "LCD / eDP konnektörü",
    detail:
      "Üst kenardaki geniş flat konnektör. Panel beslemesi ve LED hattı buradan çıkar. Pinout panel modeline göre değişir.",
    stepIds: ["p5-panel", "p5-backlight"],
    tone: "connector",
  },
  {
    id: "m-cmos",
    view: "top",
    x: 81,
    y: 74,
    label: "RTC / CMOS pil",
    detail:
      "RTC yazısının yakınındaki yuvarlak pil yuvası. 3V olmalı. Yer revizyona göre değişebilir.",
    stepIds: ["p2-cmos"],
    tone: "power",
  },
  {
    id: "m-kbd",
    view: "top",
    x: 67,
    y: 79,
    label: "Klavye / power FPC",
    detail:
      "Alt ortadaki uzun flat konnektörler. Power butonu sinyali bu FPC üzerinden gelir.",
    stepIds: ["p2-button"],
    tone: "connector",
  },
  {
    id: "m-usb",
    view: "top",
    x: 96,
    y: 60,
    label: "USB / 5V",
    detail:
      "Sağ kenardaki USB-A portları. VBUS bacağı 5V standby için güvenli ölçüm noktasıdır.",
    stepIds: ["p2-5v"],
    tone: "power",
  },
  {
    id: "m-gpu-vrm",
    view: "top",
    x: 84,
    y: 18,
    label: "GPU VRM bobinleri",
    detail:
      "GPU çevresindeki 1R0 bobinler. Ayrı GPU yoksa bu adımı atla.",
    stepIds: ["p3-gpu"],
    tone: "power",
  },
  {
    id: "m-ddr-vrm",
    view: "top",
    x: 50,
    y: 68,
    label: "DDR VRM bobinleri",
    detail:
      "RAM slotlarının altındaki R39/2R2 benzeri bobinler. DDR ve VTT raylarını besler.",
    stepIds: ["p3-ddr", "p3-vtt"],
    tone: "power",
  },
  {
    id: "m-cpu-vrm",
    view: "bottom",
    x: 36,
    y: 56,
    label: "CPU VRM (4 bobin)",
    detail:
      "Alt yüzde, lehimli RAM'lerin üstündeki 1R0 bobin grubu. CPU VCORE buradan çıkar.",
    stepIds: ["p3-vcore"],
    tone: "power",
  },
  {
    id: "m-ec",
    view: "bottom",
    x: 18,
    y: 76,
    label: "EC / güç girişi bölgesi",
    detail:
      "Sol alt köşe: güç jakı, şarj devresi ve EC çevresi. Boardview olmadan EC'nin tam yerini garanti etme; 3.3V ve buton sinyalini bu bölgede ara.",
    stepIds: ["p2-rsmrst", "p2-button"],
    tone: "chip",
  },
  {
    id: "m-vrm-coil",
    view: "vrm",
    x: 54,
    y: 42,
    label: "VCORE bobinleri",
    detail:
      "Bobinin üst metal yüzeyi ile GND arasında 0.55–1.20V bekle. Tetiklemeden önce 0V normaldir.",
    stepIds: ["p3-vcore"],
    tone: "power",
  },
  {
    id: "m-vrm-cap",
    view: "vrm",
    x: 78,
    y: 66,
    label: "VRM kondansatörleri",
    detail:
      "Bobinin çıkışındaki kondansatörler. Diyot modunda 0.000V ise kısa devre var.",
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
