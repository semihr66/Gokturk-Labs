import React, { useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { formatPrice, usePackages, type SitePackage } from "../lib/packages";
import { Contact, DiscordTicket, FaqTable, Footer, Hero, MailFragment, toRunes, usePageMeta, useReveal } from "../studio/ui";
import { SiteRestaurant, SiteServer } from "../studio/sites";

const GROUPS: { name: string; href: string; note: string; items: [string, string][] }[] = [
  { name: "Discord Botu", href: "/discord-bot", note: "Sunucuna özel, 7/24 çalışan, lisanslı bot.", items: [
    ["Moderasyon ve güvenlik", "Spam, reklam ve küfür filtresi, anti-raid kalkanı."],
    ["Ticket ve destek", "Butonlu destek kanalları; kapanan talepler web'de saklanır."],
    ["Kayıt ve doğrulama", "Yeni üyeyi tek tıkla ya da formla doğrular."],
    ["Log tutma", "Silinen, düzenlenen mesajlar ve tüm hareketler görselleriyle."],
    ["Minecraft köprüsü", "Oyun ile Discord arasında sohbet, canlı durum ve konsol."],
    ["Müzik ve ses odaları", "Spotify ve YouTube'dan çalma, kişisel ses odaları."],
    ["Seviye ve çekiliş", "XP, seviye kartı, rol şartlı çekilişler."],
    ["Web yönetim paneli", "Bot ayarlarını tarayıcıdan, şifreli girişle yönet."],
  ] },
  { name: "Web Sitesi", href: "/web-sitesi", note: "Restoran, işletme, portfolyo ve oyun sunucusu siteleri.", items: [
    ["Restoran ve kafe", "Menü, rezervasyon, çalışma saatleri ve yol tarifi."],
    ["İşletme", "Hizmetler, fiyat listesi, randevu ve iletişim."],
    ["Portfolyo", "İşlerin, hakkında yazısı ve iletişim formu."],
    ["Oyun sunucusu", "IP kopyalama, canlı oyuncu sayısı, kurallar, yetkililer."],
    ["Yönetim paneli", "Menüyü ve fiyatları kendin güncelle."],
    ["Hız ve Google", "Saniyeler içinde açılan, aramada bulunan site."],
    ["KVKK metinleri", "Form olan sitelerde aydınlatma metni için altyapı."],
  ] },
  { name: "Yazılım ve entegrasyon", href: "#iletisim", note: "Bot ile siteyi, oyunu ve telefonu birbirine bağlarız.", items: [
    ["Bot ve site canlı bağlantısı", "Sitedeki oyuncu sayısı ve yetkililer bottan gelir."],
    ["Minecraft eklentileri", "Paper ve Spigot için sunucuna özel eklenti."],
    ["Webhook ve API köprüleri", "Başka servislerle otomatik veri alışverişi."],
    ["Yapay zekâ asistanı", "Sunucunu ya da işini tanıyan sohbet asistanı."],
    ["Android uygulaması", "Durum, bildirim ve ana ekran widget'ı."],
    ["Sunucu izleme ve bildirim", "Bir şey ters giderse telefona anında haber."],
  ] },
];

const EXAMPLES = ["Kafem için menülü bir site", "Minecraft sunucuma bot ve site", "Discord'uma ticket botu"];

/** Yazılan ihtiyaca göre en uygun paket. */
function recommend(text: string, all: SitePackage[]): SitePackage | null {
  const t = text.toLocaleLowerCase("tr");
  const pick = (key: string) => all.find((p) => p.key === key) ?? null;
  const first = (cat: SitePackage["category"]) => all.find((p) => p.category === cat && p.highlight) ?? all.find((p) => p.category === cat) ?? null;
  if (/minecraft|\bmc\b|bot ve site|site ve bot|ikisi/.test(t)) return pick("tam-pro") ?? first("tam");
  if (/rezervasyon|randevu|panel|kendim güncel|mağaza|e-ticaret/.test(t)) return pick("site-ozel") ?? first("site");
  if (/restoran|kafe|cafe|lokanta|menü|işletme|dükkan|berber|servis|firma|şirket|otel|portfolyo|kişisel|fotoğraf|site/.test(t)) return pick("site-tanitim") ?? first("site");
  if (/başvuru|mülakat|web panel|pro\b/.test(t)) return pick("pro") ?? first("bot");
  if (/ticket|destek|özel komut|özel/.test(t)) return pick("gelismis") ?? first("bot");
  if (/discord|bot|moderasyon|kayıt|log|müzik|seviye/.test(t)) return pick("dengeli") ?? first("bot");
  return null;
}

function Ask() {
  const all = usePackages();
  const [text, setText] = useState(EXAMPLES[0]!);
  const rec = useMemo(() => recommend(text, all), [text, all]);
  const page = rec?.category === "bot" ? "/discord-bot" : "/web-sitesi";
  return (
    <section className="st-section st-wrap" aria-labelledby="ask-title">
      <div className="st-ask st-reveal">
        <h2 id="ask-title">Neye ihtiyacın var? Yaz, uyanı söyleyelim</h2>
        <div className="st-ask__line" data-ui>
          <input className="st-ask__input" value={text} onChange={(e) => setText(e.target.value)} aria-label="İhtiyacını yaz" spellCheck={false} />
        </div>
        <div className="st-ask__body">
        <div className="st-ask__answer" aria-live="polite">
          {rec ? (
            <>
              <h3>{rec.name}</h3>
              <p className="st-ask__price">
                {Number(rec.price) === 0 && /^\d/.test(rec.price) ? "Ücretsiz" : formatPrice(rec.price)}
                {/^\d/.test(rec.price) && Number(rec.price) > 0 && rec.period ? ` / ${rec.period}` : ""}
              </p>
              <ul>{rec.features.slice(0, 3).map((f) => <li key={f}>{f}</li>)}</ul>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <a className="st-btn" href="#iletisim">Teklif al</a>
                <Link className="st-btn st-btn--quiet" href={`${page}#paketler`}>Tüm paketler</Link>
              </div>
            </>
          ) : (
            <p>Bunu birlikte konuşalım: ne yapmak istediğini aşağıdaki forma yaz, sana uyan çözümü önerelim.</p>
          )}
        </div>
        <div className="st-ask__examples">
          <p className="st-muted">Ya da bir örneğe dokun:</p>
          {EXAMPLES.map((e) => <button key={e} onClick={() => setText(e)}>{e}</button>)}
        </div>
        </div>
      </div>
    </section>
  );
}

function Capabilities() {
  const [on, setOn] = useState<[string, string]>(["Ticket ve destek", GROUPS[0]!.items[1]![1]]);
  return (
    <section className="st-cols st-wrap st-grid" aria-labelledby="cols-title">
      <h2 id="cols-title" className="st-reveal"><span>Ne yapıyoruz</span></h2>
      {GROUPS.map((g) => (
        <div key={g.name} className="st-cols__group st-reveal">
          <h3><Link href={g.href}>{g.name}</Link></h3>
          <ul>
            {g.items.map(([n, d]) => (
              <li key={n}>
                <button data-on={on[0] === n} onMouseEnter={() => setOn([n, d])} onFocus={() => setOn([n, d])}>{n}</button>
              </li>
            ))}
          </ul>
          <p className="st-cols__note">{g.note}</p>
        </div>
      ))}
      <p className="st-cols__desc" aria-live="polite"><span>{on[0]}</span>{on[1]}</p>
    </section>
  );
}

function ScopeFragment() {
  const rows: [string, string][] = [["Menü sayfası", "12 kalem, fotoğraflı"], ["Rezervasyon", "Telefona bildirim"], ["Yol tarifi", "Google Haritalar"], ["Alan adı", "kafeniz.com"], ["Teslim", "3 gün"]];
  return (
    <div className="ui-site" data-ui style={{ background: "#f8fafc", color: "#0f172a" }}>
      <div className="ui-site__bar" style={{ background: "#e2e8f0" }}>Teklif · Kafe sitesi</div>
      <div className="ui-site__body">
        {rows.map(([a, b]) => (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", gap: 8, background: "#fff", padding: "9px 10px" }}><b>{a}</b><span>{b}</span></div>
        ))}
        <div style={{ fontWeight: 800, fontSize: 18, marginTop: 4 }}>Toplam ₺750</div>
      </div>
    </div>
  );
}

const MOMENTS: { t: string; d: string; pic: () => React.ReactElement }[] = [
  { t: "Önce konuşuruz", d: "Formdan, e-postadan ya da Discord'dan ne istediğini yazarsın. Aynı gün dönmeye çalışırız.", pic: () => <MailFragment /> },
  { t: "Kapsamı yazarız", d: "Ne yapılacağı, ne kadar süreceği ve fiyatı tek sayfada. Sürpriz yok.", pic: () => <ScopeFragment /> },
  { t: "Önizleme gelir", d: "Site önce bir önizleme adresinde, bot önce test sunucumuzda çalışır.", pic: () => <SiteRestaurant /> },
  { t: "Birlikte düzeltiriz", d: "Beğenmediğin yeri söylersin; iki tur düzeltme pakete dahil.", pic: () => <DiscordTicket /> },
  { t: "Yayına alırız", d: "Site senin alan adında açılır, bot sunucuna eklenir.", pic: () => <SiteServer /> },
  { t: "Sonra da buradayız", d: "Barındırma, yedek ve bakım bizde. Sorun olursa telefonumuza bildirim düşer.", pic: () => <img src="/img/mobil-olaylar.jpg" alt="Sunucu olaylarını gösteren Göktürk Mobil ekranı" width={540} height={1200} loading="lazy" /> },
];

function Moments() {
  const track = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0.18);
  const move = (dir: number) => track.current?.scrollBy({ left: dir * 332, behavior: "smooth" });
  return (
    <section className="st-section st-wrap" aria-labelledby="row-title">
      <div className="st-row__top st-reveal">
        <h2 id="row-title">Bir iş nasıl ilerler</h2>
        <div className="st-row__btns">
          <button onClick={() => move(-1)} aria-label="Geri">←</button>
          <button onClick={() => move(1)} aria-label="İleri">→</button>
        </div>
      </div>
      <div className="st-row__bar" aria-hidden="true"><span style={{ width: `${Math.round(p * 100)}%` }} /></div>
      <div ref={track} className="st-row__track" tabIndex={0} aria-label="Adımlar"
        onScroll={(e) => { const el = e.currentTarget; setP(Math.min(1, (el.scrollLeft + el.clientWidth) / el.scrollWidth)); }}>
        {MOMENTS.map((m, i) => (
          <article key={m.t} className="st-row__item">
            <h3>{m.t}</h3>
            <p>{m.d}</p>
            <div style={{ height: [96, 140, 80, 120, 100, 132][i] }} />
            <div className="st-row__pic">{m.pic()}</div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Price() {
  const all = usePackages();
  const min = (cat: SitePackage["category"]) => {
    const n = all.filter((p) => p.category === cat && /^\d/.test(p.price) && Number(p.price) > 0).map((p) => Number(p.price));
    return n.length ? Math.min(...n) : null;
  };
  const bot = min("bot") ?? 50, site = min("site"), tam = min("tam");
  return (
    <section className="st-section st-wrap" aria-labelledby="price-title">
      <div className="st-price st-grid">
        <div className="st-price__intro st-reveal">
          <h2 id="price-title">Fiyatlar açık</h2>
          <p>Her paketin fiyatı sitede yazıyor. Gizli ücret yok; barındırma ve yedek pakete dahil.</p>
        </div>
        <div className="st-price__fig st-reveal">
          <div className="st-price__num" aria-label={`Discord botu ayda ${bot} liradan başlar`}>
            <sup>₺</sup>{bot}<small>/ ay'dan</small>
          </div>
          <img className="st-price__obj" src="/img/yazit-yakin.jpg" alt="" aria-hidden="true" loading="lazy" />
          <div className="st-price__lines">
            <Link href="/discord-bot#paketler">Discord botu ayda ₺{bot}'den</Link>
            {site && <Link href="/web-sitesi#paketler">Web sitesi tek seferde ₺{site}'den</Link>}
            {tam && <Link href="/web-sitesi#paketler">Bot ve site birlikte ayda ₺{tam}'den</Link>}
            <span>Barındırma, SSL ve gece yedeği dahil</span>
          </div>
          <a className="st-btn" href="#iletisim">Teklif al</a>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  { q: "Discord kullanmıyorum, nasıl ulaşırım?", a: "Sayfanın sonundaki formu doldur ya da info@gokturklabs.tech adresine yaz. Discord yalnızca bot müşterileri için bir seçenek; site işleri e-posta ve telefonla yürür." },
  { q: "Hangi hizmetin bana uyduğunu bilmiyorum.", a: "Yukarıdaki kutuya ne istediğini yaz, ilk öneriyi hemen gör. Emin değilsen forma yaz; gerekmeyen bir şeyi satmayız." },
  { q: "Teslim ne kadar sürer?", a: "Çoğu bot 24 saat içinde hazır. Tanıtım sitesi genellikle 2–3 gün, topluluk sitesi 5–7 gün sürer. Özel işlerde süre kapsamla netleşir." },
  { q: "Ödemeyi nasıl yapıyorum?", a: "Havale/EFT ya da dijital ödeme yöntemleriyle. Kapsam netleştikten sonra ödeme bilgisi e-postayla gönderilir." },
  { q: "Verilerim güvende mi?", a: "Verileri kimseyle paylaşmayız, satmayız. Her gece şifreli yedek alınır. Ayrıntılar Gizlilik Politikası'nda." },
];

export default function Home() {
  usePageMeta("Göktürk Labs · Discord botları ve yazılım", "Göktürk Labs; Discord botları, restoran, işletme, portfolyo ve oyun sunucusu için web siteleri ve özel yazılım yapan Türk yazılım stüdyosu.");
  useReveal();
  return (
    <div className="st" style={{ position: "relative" }} id="top">
      <Hero
        pics={[
          { src: "/img/kultigin.jpg", alt: "Kül Tigin anıtı: üzeri Göktürk harfleriyle kaplı taş, karanlık bir müze salonunda", position: "50% 28%" },
          { src: "/img/yazit-yakin.jpg", alt: "Tonyukuk yazıtındaki Göktürk harfleri, yakından", position: "55% 50%" },
        ]}
        title="Göktürk Labs"
        tag="Bot ve yazılım"
        say="Discord botları, web siteleri ve özel yazılım. Türk mirasından, modern mühendislikle."
        runes={toRunes("üze kök teñri asra yağız yer")}
        caption={<>“Üstte mavi gök, altta yağız yer…” Kül Tigin yazıtının ilk sözleri, 732. Fotoğraf: Tonyukuk yazıtı. Adımız bu taşlardan geliyor.</>}
      />
      <Capabilities />
      <Ask />
      <Moments />
      <Price />
      <section className="st-section st-wrap" aria-labelledby="about-title">
        <div className="st-about st-grid st-reveal">
          <h2 id="about-title">Stüdyo</h2>
          <div className="st-about__facts">
            <div><b>Yer</b><span>Türkiye</span></div>
            <div><b>Ulaşım</b><span>Form, e-posta, Discord</span></div>
            <div><b>Yedek</b><span>Her gece 04:00</span></div>
          </div>
          <div className="st-about__text">
            <img src="/img/kultigin.jpg" alt="Kül Tigin anıtının yazılı yüzü" width={1400} height={2100} loading="lazy" style={{ objectPosition: "50% 35%" }} />
            <p>Göktürk Labs'ı Semih kurdu; kodu bugün de o yazıyor. Adımız Orhun taşlarından geliyor.</p>
            <p>Biz taş yerine kod yazıyoruz. Dileğimiz aynı: yazdığımız şey uzun yıllar dursun.</p>
          </div>
        </div>
      </section>
      <FaqTable title="Sık sorulanlar" items={FAQ} />
      <Contact prompt="Bir fikrin mi var?" sub="Yaz, sana uyan çözümü birlikte bulalım." />
      <Footer />
    </div>
  );
}
