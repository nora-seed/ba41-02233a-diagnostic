import { boardViews } from "../data/board";

interface IntroProps {
  hasSaved: boolean;
  onStart: () => void;
  onGlossary: () => void;
  onReset: () => void;
}

export function Intro({ hasSaved, onStart, onGlossary, onReset }: IntroProps) {
  const top = boardViews[0];

  return (
    <div className="intro">
      <section className="intro__hero">
        <div className="intro__copy">
          <span className="eyebrow">Samsung NP530U4E · BA41-02233A</span>
          <h1>
            Kartına <span>doktor gibi</span> bak.
          </h1>
          <p className="intro__lead">
            Fan dönüp duruyor, ekran karanlık mı? Bu rehber seni adım adım
            ölçüm yapmaya, değerleri yorumlamaya ve olası arızayı bulmaya
            götürür. Her adımı testle onaylarsın; ilerlemen cihazında saklanır.
          </p>

          <div className="intro__actions">
            <button type="button" className="btn btn--primary btn--large" onClick={onStart}>
              {hasSaved ? "Kaldığım yerden devam et" : "Teşhise başla"}
            </button>
            <button type="button" className="btn btn--large" onClick={onGlossary}>
              Mini sözlük
            </button>
            {hasSaved ? (
              <button type="button" className="btn btn--ghost" onClick={onReset}>
                Baştan başla
              </button>
            ) : null}
          </div>

          <ul className="intro__badges">
            <li>Gerçek anakart fotoğrafları</li>
            <li>Ölçüm noktaları işaretli</li>
            <li>Çocuk diliyle anlatım</li>
            <li>Çevrimdışı çalışır</li>
          </ul>
        </div>

        <figure className="intro__figure">
          <img
            src={`${import.meta.env.BASE_URL}${top.image}`}
            alt="Samsung NP530U4E BA41-02233A anakart üst yüzü"
            width={top.width}
            height={top.height}
          />
          <figcaption>
            BA41-02233A / Miranda14-EXT · i5-3337U · HM76
          </figcaption>
        </figure>
      </section>

      <section className="intro__grid">
        <article className="intro__card">
          <span className="intro__card-icon" aria-hidden="true">
            🧰
          </span>
          <h2>Yanında ne olmalı?</h2>
          <ul>
            <li>Multimetre (diyot ve DC voltaj modu)</li>
            <li>Ayarlanabilir lab güç kaynağı (19V / 1A)</li>
            <li>Sıcak hava ve havya (yan dal onarımları için)</li>
            <li>İzopropil alkol, fırça, cımbız</li>
          </ul>
        </article>

        <article className="intro__card">
          <span className="intro__card-icon" aria-hidden="true">
            🧭
          </span>
          <h2>Nasıl çalışır?</h2>
          <p>
            Her adımda neden, nerede ve nasıl ölçeceğini anlatır. Değeri
            girdiğinde normal aralıkta mı diye kontrol eder. Testi geçmeden
            “devam” açılmaz; aralık dışıysa seni ilgili arıza dalına yönlendirir.
          </p>
        </article>

        <article className="intro__card">
          <span className="intro__card-icon" aria-hidden="true">
            🔎
          </span>
          <h2>Kart hakkında</h2>
          <p>
            Bu kartın ayrı AMD GPU'lu ve UMA varyantları var. İlk adımda
            varyantı seçersin; GPU adımları gerekiyorsa açılır, değilse otomatik
            atlanır. Boardview olmadığı için bazı noktalar işlevsel olarak
            tarif edilir.
          </p>
        </article>
      </section>

      <section className="intro__warning">
        <strong>⚡ Önce güvenlik</strong>
        <p>
          Anakartı açmadan önce adaptörü ve bataryayı sök. Lab güç kaynağında
          akım limitini 1A'nın üstüne çıkarma. Kısa devre şüphesinde kartı uzun
          süre enerjide tutma. Yüksek voltaj, yanık ve lehim işlemleri risklidir;
          deneyimli değilsen bir tamirciye danış.
        </p>
      </section>

      <p className="intro__disclaimer">
        Bu uygulama eğitim ve teşhis amaçlıdır; kesin onarım talimatı veya
        garanti vermez. Anakart fotoğrafları halka açık ürün ilanlarından
        alınmıştır. Ölçüm noktaları ve parça yerleşimi revizyona göre
        değişebilir.
      </p>
    </div>
  );
}
