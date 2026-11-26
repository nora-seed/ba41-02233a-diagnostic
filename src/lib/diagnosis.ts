import { formatValue, measurements } from "../data/measurements";
import type { Diagnosis, Progress } from "../types";

const CONFIDENCE_RANK: Record<Diagnosis["confidence"], number> = {
  yüksek: 3,
  orta: 2,
  düşük: 1,
};

interface Candidate {
  priority: number;
  diagnosis: Diagnosis;
}

function value(progress: Progress, id: string): number | undefined {
  const raw = progress.measurements[id];
  return typeof raw === "number" && Number.isFinite(raw) ? raw : undefined;
}

function below(progress: Progress, id: string, limit: number): boolean {
  const raw = value(progress, id);
  return raw !== undefined && raw < limit;
}

function above(progress: Progress, id: string, limit: number): boolean {
  const raw = value(progress, id);
  return raw !== undefined && raw > limit;
}

function evidence(progress: Progress, id: string): string {
  const raw = value(progress, id);
  const spec = measurements[id];
  if (raw === undefined || !spec) return `${id}: ölçüm yok`;
  return `${spec.label}: ${formatValue(id, raw)} (beklenen ${spec.normal})`;
}

const ANSWER_LABELS: Record<string, Record<string, string>> = {
  "p0-board": {
    dGPU: "Kart varyantı: ayrı GPU var",
    UMA: "Kart varyantı: UMA / ayrı GPU yok",
    unknown: "Kart varyantı: henüz bilinmiyor",
  },
  "p3-trigger": {
    cycles: "Tetikleme: akım pulslu, fan dönüp duruyor",
    stable: "Tetikleme: akım sabit, fan sürekli dönüyor",
    none: "Tetikleme: hiç akım çekmiyor",
  },
  "p4-ram": {
    done: "RAM: tek modül ve iki slot denendi",
    "not-done": "RAM: henüz denenmedi",
    same: "RAM: denendi, davranış aynı",
  },
  "p4-external": {
    yes: "Harici monitör: görüntü var",
    no: "Harici monitör: görüntü yok",
    unknown: "Harici monitör: denenemedi",
  },
};

function answerEvidence(progress: Progress, stepId: string): string | null {
  const answer = progress.answers[stepId];
  if (!answer) return null;
  return ANSWER_LABELS[stepId]?.[answer] ?? `${stepId}: ${answer}`;
}

const RESOLVED_BRANCHES: Record<
  string,
  { title: string; reason: string; action: string }
> = {
  "b-visual": {
    title: "Görsel hasar / korozyon (temizlendi)",
    reason:
      "Gözle muayenede hasar buldun ve temizlik/onarım dalını tamamladın. Korozyon ve yanık, ölçümleri yanıltan ortak bir nedendir.",
    action:
      "Kartı yeniden gözle muayene et ve ana akışa dön. Aynı bölgede ısınma veya koku varsa enerji vermeyi bırak.",
  },
  "b-adapter": {
    title: "Adaptör veya güç kablosu (değiştirildi)",
    reason:
      "Adaptör çıkışı 18.5V altındaydı; adaptör/kablo dalını tamamladın. Bu durumda kartta hiçbir ölçüm güvenilir olmaz.",
    action:
      "Yeni adaptörle 19V ölçümünü tekrarla. Değer 18.5–19.5V aralığına geldiyse ana akışa devam et.",
  },
  "b-jack": {
    title: "DC jak / güç kablosu (onarıldı)",
    reason:
      "19V anakarta sağlıklı ulaşmıyordu. Jak/kablo dalını tamamladın; bu kartta jak ayrı kablo üzerinden gelir ve oksitlenmeye açıktır.",
    action:
      "Kabloyu oynatırken voltajı tekrar ölç. 18.3V altına düşmüyorsa devam et.",
  },
  "b-short19": {
    title: "19V hattı kısa devresi (onarıldı)",
    reason:
      "19V hattında kısa devre vardı ve kısa devre avı dalını tamamladın. Fanın dönüp durmasının en yaygın nedeni budur.",
    action:
      "Diyot ölçümünü tekrarla. 0.25V üstüne çıktıysa kartı akım limitli beslemeyle açmayı dene.",
  },
  "b-short3v3": {
    title: "3.3V hattı kısa devresi (onarıldı)",
    reason:
      "3.3V hattında kısa devre vardı ve onarım dalını tamamladın. EC ve BIOS bu hat olmadan çalışamaz.",
    action:
      "3.3V diyot değerini ve standby voltajını tekrar ölç. 3.15V üstüne çıktıysa devam et.",
  },
  "b-short5v": {
    title: "5V hattı kısa devresi (onarıldı)",
    reason:
      "5V hattında kısa devre vardı ve onarım dalını tamamladın. USB portu ve fan hattı bu arızanın sık kaynağıdır.",
    action:
      "5V diyot ve voltaj ölçümünü tekrarla. 4.75V üstüne çıktıysa devam et.",
  },
  "b-short-vcore": {
    title: "VCORE kısa devresi (incelendi)",
    reason:
      "VCORE hattında kısa devre şüphesi vardı ve dalı tamamladın. Bu, CPU veya VRM kaynaklı ciddi bir arızadır.",
    action:
      "VCORE diyot değerini tekrar ölç. Hâlâ 0.02V altındaysa CPU/VRM rework veya kart değişimi gerekir.",
  },
  "b-short-main": {
    title: "Ana hat kısa devresi (onarıldı)",
    reason:
      "Standby akımı yüksekti ve kısa devre dalını tamamladın. Kart korumaya geçtiği için fan dönüp duruyordu.",
    action:
      "19V / 1A limitli beslemeyle akımı tekrar izle. 50 mA altına indiyse standby adımlarına dön.",
  },
  "b-no3v3": {
    title: "3.3V regülatörü (onarıldı)",
    reason:
      "3.3V standby yoktu ve regülatör dalını tamamladın. EC ve BIOS'un uyanması bu raya bağlıdır.",
    action:
      "3.3V voltajını tekrar ölç. 3.15–3.45V aralığındaysa buton ve RSMRST# adımlarına devam et.",
  },
  "b-no5v": {
    title: "5V regülatörü (onarıldı)",
    reason:
      "5V standby yoktu ve regülatör dalını tamamladın. Fan ve USB bu hat üzerinden beslenir.",
    action:
      "5V voltajını tekrar ölç. 4.75V üstüne çıktıysa fan ve buton adımlarına devam et.",
  },
  "b-button": {
    title: "Power butonu / FPC (onarıldı)",
    reason:
      "Buton sinyali sağlıklı değildi ve buton/FPC dalını tamamladın. Sürekli basılı kalan buton kartı açıp kapatır.",
    action:
      "Buton boşta 2.9V üstü, basılıyken 0.35V altı olmalı. Değerler normalse RSMRST# adımına geç.",
  },
  "b-no-rsmrst": {
    title: "EC / RSMRST# (onarıldı)",
    reason:
      "RSMRST# sinyali yoktu ve EC/BIOS dalını tamamladın. PCH bu sinyal olmadan uyanmaz.",
    action:
      "RSMRST# sinyalini tekrar ölç. 2.9V üstüne çıktıysa CMOS ve tetikleme adımlarına devam et.",
  },
  "b-cmos": {
    title: "CMOS pili (değiştirildi)",
    reason:
      "CMOS pil voltajı düşüktü ve pili değiştirdin. Bitmiş pil, Samsung kartlarda fanın kısa süre dönüp durmasına yol açabilir.",
    action:
      "Yeni pilin 3.0V civarında olduğunu doğrula. Ayarlar kalıcıysa fan ve tetikleme adımlarına geç.",
  },
  "b-fan": {
    title: "Fan / fan beslemesi (test edildi)",
    reason:
      "Fan beslemesi veya fanın kendisi şüpheliydi ve fan dalını tamamladın. Fan 5V ile dönmüyorsa motor arızalıdır.",
    action:
      "Fanı ayrı 5V ile tekrar test et. Dönüyorsa kart tarafındaki fan sürücüsüne, dönmüyorsa fan değişimine git.",
  },
  "b-protection": {
    title: "Koruma döngüsü (ray tespit edildi)",
    reason:
      "Kart tetiklendiğinde akım pulslu ve fan dönüp duruyordu. Bu, bir rayın kısa devre veya aşırı yük nedeniyle korumaya girdiğini gösterir.",
    action:
      "Çöken rayı bulduysan o rayın kısa devre adımına git. Bulamadıysan 19V, 3.3V, 5V ve VCORE'u aynı anda izle.",
  },
  "b-no-pch": {
    title: "PCH 1.05V rayı (onarıldı)",
    reason:
      "PCH çekirdek beslemesi yoktu ve dalı tamamladın. PCH uyanmadan kart POST'a başlayamaz.",
    action:
      "1.05V rayını tekrar ölç. 1.00–1.10V aralığındaysa DDR ve VCORE adımlarına devam et.",
  },
  "b-no-ddr": {
    title: "DDR beslemesi (onarıldı)",
    reason:
      "RAM beslemesi yoktu ve DDR dalını tamamladın. DDR rayı olmadan POST başlamaz.",
    action:
      "DDR ve VTT voltajlarını tekrar ölç. DDR 1.35/1.5V, VTT yarısı kadar olmalı.",
  },
  "b-no-vtt": {
    title: "VTT rayı (onarıldı)",
    reason:
      "DDR sonlandırma voltajı yoktu ve VTT dalını tamamladın. VTT olmadan RAM sinyalleri güvenilir çalışmaz.",
    action:
      "VTT voltajını tekrar ölç. DDR voltajının yaklaşık yarısı olmalı.",
  },
  "b-no-vcore": {
    title: "CPU VCORE (onarıldı)",
    reason:
      "CPU çekirdek beslemesi yoktu ve VRM dalını tamamladın. VCORE olmadan CPU çalışmaz.",
    action:
      "VCORE'u tekrar ölç. 0.55–1.20V aralığındaysa CPU yardımcı raylarına devam et.",
  },
  "b-no-cpu-aux": {
    title: "CPU yardımcı rayı (onarıldı)",
    reason:
      "VCCSA, VCCIO veya VCCPLL raylarından biri arızalıydı ve dalı tamamladın. Bu raylar CPU kararlılığı için gereklidir.",
    action:
      "Üç yardımcı rayı tekrar ölç. Değerler normalse GPU ve BIOS adımlarına devam et.",
  },
  "b-no-gpu": {
    title: "GPU / VRAM rayı (incelendi)",
    reason:
      "Ayrı GPU beslemesi veya VRAM rayı yoktu ve GPU dalını tamamladın. Bu, GPU BGA arızasına kadar gidebilir.",
    action:
      "GPU ve VRAM voltajlarını tekrar ölç. Hâlâ yoksa GPU VRM enable ve GPU kısa devresine bak.",
  },
  "b-no-bios": {
    title: "BIOS beslemesi (onarıldı)",
    reason:
      "BIOS çipi 3.3V almıyordu ve dalı tamamladın. BIOS okunamazsa kart açılış talimatlarını bulamaz.",
    action:
      "BIOS 8. bacağında 3.3V olduğunu doğrula. Varsa BIOS yazılımını yeniden yazmayı dene.",
  },
  "b-ram": {
    title: "RAM / slot (elendi)",
    reason:
      "RAM modülü, slot ve kontak temizliği dalını tamamladın. RAM kaynaklı görüntüsüzlük bu adımla elenir.",
    action:
      "Tek modülle ve her iki slotta davranış aynıysa harici monitör testine geç.",
  },
  "b-no-lcd": {
    title: "Panel beslemesi (onarıldı)",
    reason:
      "LCDVCC yoktu ve panel besleme dalını tamamladın. Panel beslemesi olmadan ekran karanlık kalır.",
    action:
      "LCDVCC'yi tekrar ölç. 3.1V üstüne çıktıysa backlight adımına geç.",
  },
  "b-no-backlight": {
    title: "Backlight devresi (onarıldı)",
    reason:
      "Backlight LED hattı yoktu ve dalı tamamladın. Görüntü var ama ışık yoksa sorun backlight devresindedir.",
    action:
      "LED hattını tekrar ölç. Fener testinde görüntü varsa panel sağlamdır.",
  },
  "b-panel": {
    title: "Panel / eDP kablosu (değiştirildi)",
    reason:
      "Harici görüntü varken dahili panel yoktu ve panel/kablo dalını tamamladın. Bu, panel veya eDP kablo arızasıdır.",
    action:
      "Yeni panelle görüntüyü doğrula. Görüntü yoksa kart tarafındaki eDP konnektörünü kontrol et.",
  },
};

function resolvedBranch(progress: Progress, id: string): string | null {
  return progress.statuses[id] === "passed" ? id : null;
}

export function diagnose(progress: Progress): Diagnosis[] {
  const candidates: Candidate[] = [];
  const add = (priority: number, diagnosis: Diagnosis) =>
    candidates.push({ priority, diagnosis });

  // 1) Short circuits and input power come first: they invalidate everything else.
  if (below(progress, "diode19", 0.25)) {
    const raw = value(progress, "diode19") ?? 0;
    add(100, {
      id: "short-19v",
      title: "19V hattında kısa devre",
      confidence: raw < 0.1 ? "yüksek" : "orta",
      reason:
        "19V hattının diyot düşümü beklenen 0.25–0.65V aralığının altında. Kart güç verir vermez korumaya geçiyor olabilir; fanın dönüp durması bu tabloya uyar.",
      action:
        "Kartı güçsüz bırak. 19V hattına 1A limitli düşük voltaj enjekte ederek ısınan kondansatör/MOSFET'i bul. Şüpheli parçayı söküp diyot değerini tekrar ölç.",
      evidence: [evidence(progress, "diode19")],
    });
  }

  if (above(progress, "standbyCurrent", 0.5)) {
    add(98, {
      id: "main-short",
      title: "Ana hatta aşırı akım / kısa devre",
      confidence: "yüksek",
      reason:
        "Standby akımı 500 mA üstünde. Kart, kısa devre veya arızalı bir ray yüzünden koruma döngüsüne giriyor olabilir.",
      action:
        "19V / 1A limitli beslemeyi kullan. Isınan bölgeyi bul; 19V, 3.3V, 5V ve VCORE raylarını sırayla ayırarak kısa devrenin hangi hatta olduğunu tespit et.",
      evidence: [evidence(progress, "standbyCurrent")],
    });
  }

  if (below(progress, "diode3v3", 0.2)) {
    add(96, {
      id: "short-3v3",
      title: "3.3V hattında kısa devre",
      confidence: "yüksek",
      reason:
        "3.3V diyot düşümü 0.20V altında. EC ve BIOS bu hattan beslendiği için kart uyanamaz; koruma döngüsü görülebilir.",
      action:
        "3.3V hattına 1A limitli 3.3V enjekte et. Isınan MLCC kondansatörü, EC veya BIOS çevresini kontrol et. Kısa devreyi bulmadan güç verme.",
      evidence: [evidence(progress, "diode3v3")],
    });
  }

  if (below(progress, "diode5v", 0.2)) {
    add(94, {
      id: "short-5v",
      title: "5V hattında kısa devre",
      confidence: "yüksek",
      reason:
        "5V diyot düşümü 0.20V altında. USB, fan ve 5V regülatörü bu hattı paylaşır; kısa devre koruma döngüsü yapar.",
      action:
        "USB portlarını ve fanı ayır, kısa devre sürüyorsa 5V hattına 1A limitli enjeksiyon yap. Isınan parçayı bul.",
      evidence: [evidence(progress, "diode5v")],
    });
  }

  if (below(progress, "diodeVcore", 0.02)) {
    add(92, {
      id: "short-vcore",
      title: "VCORE hattında kısa devre",
      confidence: "yüksek",
      reason:
        "VCORE diyot düşümü 0.02V altında. Düşük değer normaldir ama sıfıra yakın değer CPU veya VRM MOSFET'i kısa devresi demektir.",
      action:
        "VCORE bobinini ve MOSFET'leri sökerek kısa devrenin kaybolup kaybolmadığını kontrol et. CPU kısa devreyse BGA rework gerekir.",
      evidence: [evidence(progress, "diodeVcore")],
    });
  }

  // 2) Input chain.
  if (below(progress, "adapterV", 18.5)) {
    add(90, {
      id: "adapter",
      title: "Adaptör voltajı düşük",
      confidence: "yüksek",
      reason:
        "Adaptör çıkışı 18.5V altında. Bu durumda kartta yapılan tüm ölçümler yanıltıcı olur.",
      action:
        "Bilinen sağlam 19V Samsung adaptörle dene. Kablo ve uçta oksit/kırık varsa değiştir. Adaptörün içini açma.",
      evidence: [evidence(progress, "adapterV")],
    });
  }

  if (below(progress, "jackV", 18.3)) {
    add(88, {
      id: "jack",
      title: "DC jak veya güç kablosu",
      confidence: "orta",
      reason:
        "Anakart girişinde 19V beklenen seviyede değil. NP530U4E'de jak ayrı kablo/kart üzerinden gelir; oynatınca voltaj düşmesi tipik oksit veya kopukluk belirtisidir.",
      action:
        "Kabloyu iki ucundan süreklilik testine sok ve oynatırken direnci izle. Jak kartını/kabloyu değiştir.",
      evidence: [evidence(progress, "jackV")],
    });
  }

  // 3) Standby rails.
  if (below(progress, "rail3v3", 3.15)) {
    add(86, {
      id: "no-3v3",
      title: "3.3V standby yok veya düşük",
      confidence: "yüksek",
      reason:
        "3.3V standby 3.15V altında. EC ve BIOS bu hat olmadan çalışamaz; buton sinyali işlenmez ve fan komutu verilmez.",
      action:
        "3.3V bobinin girişinde 19V, PWM enable sinyali ve çıkışta kısa devre var mı kontrol et. Regülatör veya kısa devre onarımı gerekir.",
      evidence: [evidence(progress, "rail3v3")],
    });
  }

  if (below(progress, "rail5v", 4.75)) {
    add(84, {
      id: "no-5v",
      title: "5V standby yok veya düşük",
      confidence: "yüksek",
      reason:
        "5V standby 4.75V altında. Fan, USB ve bazı çevre birimleri bu hattan beslenir.",
      action:
        "5V bobin girişini, enable sinyalini ve USB/fan hattındaki kısa devreyi kontrol et.",
      evidence: [evidence(progress, "rail5v")],
    });
  }

  // 4) Power button, EC and RTC.
  if (below(progress, "buttonIdle", 2.9)) {
    add(82, {
      id: "button-idle",
      title: "Power butonu sinyali yok",
      confidence: "orta",
      reason:
        "Buton boşta 2.9V altında. Buton, FPC veya EC girişi sinyali 3.3V'a çekemiyor olabilir.",
      action:
        "Buton FPC'sini söküp konnektörde 3.3V var mı bak. FPC'de kopukluk/oksit varsa değiştir; sinyal hâlâ yoksa EC tarafına geç.",
      evidence: [evidence(progress, "buttonIdle")],
    });
  }

  if (above(progress, "buttonPressed", 0.35)) {
    add(80, {
      id: "button-stuck",
      title: "Buton basılıyken düşmüyor",
      confidence: "orta",
      reason:
        "Butona basınca sinyal 0V'a yaklaşmıyor. Buton veya FPC sürekli açık kalıyor olabilir; kart açılır açılmaz kapanabilir.",
      action:
        "FPC'yi sök, butonu süreklilik modunda test et. Basınca kısa devre, bırakınca açık olmalı. FPC'yi değiştir.",
      evidence: [evidence(progress, "buttonPressed")],
    });
  }

  if (below(progress, "rsmrst", 2.9)) {
    add(78, {
      id: "no-rsmrst",
      title: "RSMRST# sinyali yok",
      confidence: "orta",
      reason:
        "RSMRST# 2.9V altında. EC, PCH'e 'güç hazır' diyemiyor; PCH uyanmıyor ve kart POST'a başlamıyor.",
      action:
        "EC reset padini kısa süre GND'ye çek, 3.3V beslemeyi doğrula ve BIOS'u yeniden yazmayı dene. EC firmware arızalıysa EC değişimi gerekir.",
      evidence: [evidence(progress, "rsmrst")],
    });
  }

  if (below(progress, "cmosV", 2.8)) {
    add(76, {
      id: "cmos",
      title: "CMOS pili bitmiş",
      confidence: "yüksek",
      reason:
        "CMOS pil 2.8V altında. Samsung kartlarda bitmiş pil, fanın kısa süre dönüp durmasına ve ayarların kaybolmasına neden olabilir.",
      action:
        "CR2032 pil tak. Pil yuvasının lehimini ve RTC kristalini kontrol et. Ayarlar hâlâ kayboluyorsa RTC devresine bak.",
      evidence: [evidence(progress, "cmosV")],
    });
  }

  // 5) Fan and main rails after trigger.
  if (below(progress, "fan5v", 4.6)) {
    add(74, {
      id: "fan-rail",
      title: "Fan beslemesi yok",
      confidence: "orta",
      reason:
        "Fan konnektöründe 5V yok. Fan dönüyorsa bile bu, kartın fanı kendi kontrolüyle çalıştırmadığını gösterir; dönüp durma koruma döngüsü olabilir.",
      action:
        "Fanı ayrı 5V ile test et. Fan sağlamsa EC fan sürücüsü, fan MOSFET'i ve konnektör hattını kontrol et.",
      evidence: [evidence(progress, "fan5v")],
    });
  }

  if (below(progress, "pch1v05", 1.0)) {
    add(72, {
      id: "no-pch",
      title: "PCH 1.05V rayı yok",
      confidence: "orta",
      reason:
        "PCH çekirdek beslemesi 1.0V altında. PCH uyanmadan CPU, RAM ve ekran arasındaki trafik yönetilemez.",
      action:
        "1.05V bobin girişini, PWM enable sinyalini ve çıkış kısa devresini kontrol et. PCH BGA çevresinde ısınma varsa kısa devre ara.",
      evidence: [evidence(progress, "pch1v05")],
    });
  }

  if (below(progress, "ddrV", 1.28)) {
    add(70, {
      id: "no-ddr",
      title: "DDR beslemesi yok",
      confidence: "orta",
      reason:
        "RAM beslemesi 1.28V altında. DDR rayı olmadan POST başlamaz; fan dönse bile görüntü gelmez.",
      action:
        "DDR bobin girişini, enable sinyalini ve RAM slotu kısa devresini kontrol et. RAM'leri söküp tekrar ölç.",
      evidence: [evidence(progress, "ddrV")],
    });
  }

  if (below(progress, "vtt", 0.68)) {
    add(68, {
      id: "no-vtt",
      title: "VTT (DDR sonlandırma) yok",
      confidence: "orta",
      reason:
        "VTT voltajı 0.68V altında. DDR sinyalleri için gereken sonlandırma referansı yok; RAM eğitimi tamamlanamaz.",
      action:
        "VTT bobin çıkışını, DDR voltajını ve referans dirençlerini kontrol et. VTT entegresi arızalıysa değiştir.",
      evidence: [evidence(progress, "vtt")],
    });
  }

  if (below(progress, "vcore", 0.55)) {
    add(66, {
      id: "no-vcore",
      title: "CPU VCORE yok",
      confidence: "orta",
      reason:
        "CPU çekirdek beslemesi 0.55V altında. VCORE olmadan CPU çalışmaz ve görüntü gelmez.",
      action:
        "CPU VRM enable sinyalini, PWM entegresi beslemesini, MOSFET'leri ve bobin lehimini kontrol et.",
      evidence: [evidence(progress, "vcore")],
    });
  }

  const auxBad = [
    below(progress, "vccsa", 0.8) ? "vccsa" : null,
    below(progress, "vccio", 0.95) ? "vccio" : null,
    below(progress, "vccpll", 1.4) ? "vccpll" : null,
  ].filter((id): id is string => Boolean(id));

  if (auxBad.length > 0) {
    add(64, {
      id: "no-cpu-aux",
      title: "CPU yardımcı rayı eksik",
      confidence: "orta",
      reason:
        "VCCSA, VCCIO veya VCCPLL raylarından en az biri beklenen aralığın altında. CPU kararsız çalışır veya POST tamamlanmaz.",
      action:
        "Eksik rayın bobin girişini, enable sinyalini ve çıkış kısa devresini kontrol et.",
      evidence: auxBad.map((id) => evidence(progress, id)),
    });
  }

  if (below(progress, "gpuV", 0.75) || below(progress, "gpuVram", 1.28)) {
    const gpuEvidence = [
      value(progress, "gpuV") !== undefined ? evidence(progress, "gpuV") : null,
      value(progress, "gpuVram") !== undefined
        ? evidence(progress, "gpuVram")
        : null,
    ].filter((item): item is string => Boolean(item));

    add(62, {
      id: "no-gpu",
      title: "GPU veya VRAM rayı yok",
      confidence: "orta",
      reason:
        "Ayrı GPU beslemesi veya VRAM rayı beklenen aralığın altında. Görüntü gelmemesinin nedeni GPU tarafı olabilir.",
      action:
        "GPU VRM enable, bobin ve MOSFET'leri kontrol et. GPU diyot modunda kısa devreyse GPU BGA arızasıdır.",
      evidence: gpuEvidence,
    });
  }

  if (below(progress, "biosV", 3.15)) {
    add(60, {
      id: "no-bios-power",
      title: "BIOS çipi beslenmiyor",
      confidence: "orta",
      reason:
        "BIOS çipinin 8. bacağında 3.3V yok. Kart açılış talimatlarını okuyamaz; POST başlamaz.",
      action:
        "BIOS 8. bacağındaki lehimi ve 3.3V hattını kontrol et. Çip ısınıyorsa BIOS çipi arızalı olabilir.",
      evidence: [evidence(progress, "biosV")],
    });
  }

  // 6) Display side.
  if (below(progress, "lcdVcc", 3.1)) {
    add(58, {
      id: "no-lcd",
      title: "Panel beslemesi yok",
      confidence: "orta",
      reason:
        "LCDVCC 3.1V altında. Kart POST yapıyor olsa bile panel karanlık kalır.",
      action:
        "Panel konnektörü yakınındaki fuse'u süreklilik modunda kontrol et. Atmışsa nedenini bulmadan değiştirme.",
      evidence: [evidence(progress, "lcdVcc")],
    });
  }

  if (below(progress, "backlightV", 11.5)) {
    add(56, {
      id: "no-backlight",
      title: "Backlight LED hattı yok",
      confidence: "orta",
      reason:
        "Backlight voltajı 11.5V altında. Ekran karanlık kalır; fenerle bakınca hayalet görüntü görülebilir.",
      action:
        "Backlight IC beslemesi, bobin ve fuse kontrolü yap. LED hattında kısa devre olup olmadığını incele.",
      evidence: [evidence(progress, "backlightV")],
    });
  }

  // 7) Behaviour answers.
  if (progress.answers["p4-external"] === "yes") {
    add(54, {
      id: "panel-cable",
      title: "Panel veya eDP kablosu",
      confidence: "yüksek",
      reason:
        "Harici monitörde görüntü var. Bu, kartın POST yaptığını ve sorunun dahili panel, backlight veya eDP kablosunda olduğunu gösterir.",
      action:
        "Panel konnektörünü yeniden oturt, kabloyu kontrol et ve mümkünse bilinen sağlam panelle dene. Gerekirse panel/eDP kablosunu değiştir.",
      evidence: ["Harici monitörde görüntü var"],
    });
  }

  if (progress.answers["p3-trigger"] === "cycles") {
    add(52, {
      id: "protection-loop",
      title: "Koruma döngüsü / pulslu akım",
      confidence: candidates.length > 0 ? "orta" : "yüksek",
      reason:
        "Kart tetiklendiğinde akım pulslu ve fan dönüp duruyor. Bu, bir rayın kısa devre veya aşırı yük nedeniyle kartı kapatıp yeniden denediğini gösterir.",
      action:
        "19V / 1A limitli beslemeyle 19V, 3.3V, 5V ve VCORE'u aynı anda izle. Hangi ray çöküyorsa o rayın kısa devre adımına git.",
      evidence: [answerEvidence(progress, "p3-trigger") ?? "Akım pulslu"],
    });
  }

  if (progress.answers["p3-trigger"] === "none") {
    add(50, {
      id: "no-trigger",
      title: "Kart hiç tetiklenmiyor",
      confidence: "orta",
      reason:
        "Butona basınca akım neredeyse hiç değişmiyor. EC, buton sinyali veya RSMRST# tarafında bir kopukluk olabilir.",
      action:
        "3.3V standby, buton sinyali ve RSMRST# ölçümlerini tekrarla. EC reset ve BIOS beslemesini kontrol et.",
      evidence: [answerEvidence(progress, "p3-trigger") ?? "Tetikleme yok"],
    });
  }

  if (progress.answers["p4-external"] === "no") {
    add(48, {
      id: "post-fail",
      title: "Kart POST'a gelmiyor (BIOS / CPU / PCH / GPU)",
      confidence: "orta",
      reason:
        "Harici monitörde de görüntü yok. Güç rayları sağlamsa kalan olasılıklar BIOS yazılımı, RAM eğitimi, CPU/PCH/GPU BGA veya BIOS çipi lehimidir.",
      action:
        "Önce BIOS'u yedekleyip yeniden yazmayı dene. RAM'i tamamen çıkarıp davranışı izle. Son çare CPU/PCH/GPU BGA rework veya kart değişimidir.",
      evidence: ["Harici monitörde görüntü yok"],
    });
  }

  if (progress.answers["p4-ram"] === "same") {
    add(30, {
      id: "ram-cleared",
      title: "RAM kaynaklı görüntüsüzlük elendi",
      confidence: "düşük",
      reason:
        "Tek modül ve iki slot denendi, davranış değişmedi. Bu, RAM veya slotun tek başına sorun olmadığını gösterir.",
      action:
        "Harici monitör testi ve BIOS/POST adımlarına devam et. RAM'i tamamen çıkarınca davranış değişiyorsa BIOS eğitimi tarafına bak.",
      evidence: [answerEvidence(progress, "p4-ram") ?? "RAM denendi"],
    });
  }

  // 8) Completed repair branches are strong evidence of what was wrong.
  for (const [branchId, info] of Object.entries(RESOLVED_BRANCHES)) {
    if (!resolvedBranch(progress, branchId)) continue;
    add(80, {
      id: `resolved-${branchId}`,
      title: info.title,
      confidence: "yüksek",
      reason: info.reason,
      action: info.action,
      evidence: ["İlgili yan dal tamamlandı"],
    });
  }

  if (candidates.length === 0) {
    const measured = Object.keys(progress.measurements).length;
    add(10, {
      id: "not-enough-data",
      title:
        measured === 0
          ? "Henüz yeterli ölçüm yok"
          : "Belirgin bir güç arızası görünmüyor",
      confidence: "düşük",
      reason:
        measured === 0
          ? "Teşhis için en az birkaç voltaj ve diyot ölçümü gerekiyor. Adımları sırayla tamamla; her ölçümde değeri gir."
          : "Girilen ölçümlerin hiçbiri belirgin bir arıza eşiğini aşmıyor. Sorun BIOS/POST, panel veya veri hattı tarafında olabilir.",
      action:
        measured === 0
          ? "Hazırlık ve ön kontrol adımlarından başla. Multimetre ve lab güç kaynağıyla ölçümleri tamamla."
          : "BIOS/POST ve görüntü adımlarına devam et. Harici monitör testi ve BIOS yeniden yazma seçeneklerini değerlendir.",
      evidence:
        measured === 0
          ? ["Ölçüm kaydı yok"]
          : [`${measured} ölçüm girildi, hepsi normal aralıkta`],
    });
  }

  const seen = new Set<string>();
  return candidates
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      return (
        CONFIDENCE_RANK[b.diagnosis.confidence] -
        CONFIDENCE_RANK[a.diagnosis.confidence]
      );
    })
    .map((candidate) => candidate.diagnosis)
    .filter((diagnosis) => {
      if (seen.has(diagnosis.id)) return false;
      seen.add(diagnosis.id);
      return true;
    })
    .slice(0, 7);
}

export function topDiagnosis(progress: Progress): Diagnosis | undefined {
  return diagnose(progress)[0];
}

export function diagnosisSummary(progress: Progress): string {
  const top = topDiagnosis(progress);
  if (!top) return "Henüz teşhis için yeterli veri yok.";
  return `${top.title} (${top.confidence} olasılık)`;
}
