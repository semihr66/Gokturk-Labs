import { useState } from "react";
import { Contact, FaqTable, Footer, Hero, Packages, usePageMeta, useReveal } from "../studio/ui";
import { SiteBusiness, SitePortfolio, SiteRestaurant, SiteServer } from "../studio/sites";

const KINDS = [
  { name: "Restoran ve kafe", meta: "Menü, rezervasyon, saatler, yol tarifi", Preview: SiteRestaurant },
  { name: "İşletme", meta: "Hizmetler, fiyat listesi, randevu", Preview: SiteBusiness },
  { name: "Portfolyo", meta: "İşlerin, hakkında, iletişim", Preview: SitePortfolio },
  { name: "Oyun sunucusu", meta: "IP, canlı oyuncu sayısı, kurallar", Preview: SiteServer },
];

const INCL: [string, string][] = [
  ["Telefonda düzgün", "Ziyaretçilerin çoğu telefondan gelir; site önce telefona göre tasarlanır."],
  ["Hızlı açılır", "Gereksiz eklenti ve ağır görsel yok; Google'da da daha iyi görünür."],
  ["Senin alan adın", "Site senin adresinde yayınlanır, alan adı senin adına kayıtlıdır."],
  ["Barındırma ve SSL", "Bir yıl barındırma ve güvenli bağlantı pakete dahil."],
  ["Önce önizleme", "Yayından önce bir önizleme adresinde görürsün, iki tur düzeltme dahil."],
  ["KVKK'ya hazır", "Formlu sitelerde aydınlatma metni ve çerez bilgilendirmesi için yer hazırlanır."],
];

const FAQ = [
  { q: "Discord kullanmam gerekiyor mu?", a: "Hayır. Site işleri e-posta ve telefonla yürür. Sayfanın sonundaki formu doldurman ya da info@gokturklabs.tech adresine yazman yeterli." },
  { q: "Alan adı gerekli mi?", a: "Kendi alan adın varsa siteyi ona bağlarız; yoksa birlikte seçip alırız. Alan adı senin adına kayıtlı olur, ücreti ayrıca ödenir." },
  { q: "Ne kadar sürede teslim edilir?", a: "Tanıtım sitesi genellikle 2–3 gün, topluluk sitesi 5–7 gün sürer. Özel sitelerde süre kapsamla netleşir." },
  { q: "Menüyü kendim değiştirebilir miyim?", a: "Özel web sitesinde içeriği kendin güncellediğin bir yönetim paneli olur. Diğer paketlerde değişiklikleri e-postayla iletirsin, biz yaparız." },
  { q: "Bir yıl sonra ne olur?", a: "Barındırma yıllık olarak uzatılır, ücreti teslimde bildirilir. Bot ve site birlikte alındığında abonelik sürdükçe barındırma dahildir." },
];

export default function SitePage() {
  usePageMeta("Web Sitesi · Göktürk Labs", "Restoran, kafe, işletme, portfolyo ve oyun sunucuları için hızlı, mobil uyumlu web siteleri. Barındırma ve SSL dahil, senin alan adında.");
  useReveal();
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  return (
    <div className="st" style={{ position: "relative" }} id="top">
      <Hero
        pics={[
          { src: "/img/tonyukuk-bozkir.jpg", alt: "Moğolistan bozkırında Tonyukuk yazıtının taşları", position: "45% 45%" },
          { src: "/img/orhun-vadisi.jpg", alt: "Orhun vadisinde ırmak ve bozkır", position: "50% 50%" },
        ]}
        title="Web Sitesi"
        tag="Göktürk Labs"
        say="Restoran, işletme, portfolyo ya da oyun sunucusu için hızlı, mobil uyumlu site."
        caption={<>Orhun vadisi. Göktürk yazıtları bu bozkırda, yolcuların görebileceği yerlere dikildi. Siten de işini arayan herkesin görebileceği yerde olsun.</>}
      />

      <section className="st-section st-wrap" aria-labelledby="kinds-title">
        <div className="st-index st-grid">
          <h2 id="kinds-title" className="st-reveal">Kimler için yapıyoruz</h2>
          <ul className="st-index__list" data-hover={hover} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            {KINDS.map((k, i) => (
              <li key={k.name}>
                <div className="st-index__inline" aria-hidden="true"><k.Preview /></div>
                <a href="#paketler" data-active={active === i} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                  <span className="st-index__name">{k.name}</span>
                  <span className="st-index__meta">{k.meta}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="st-index__frame" aria-hidden="true">
            {KINDS.map((k, i) => <div key={k.name} data-active={active === i}><k.Preview /></div>)}
          </div>
        </div>
        <p className="st-muted" style={{ fontSize: 14, marginTop: 28 }}>Görünen siteler örnektir; adlar ve içerikler temsilidir.</p>
      </section>

      <section className="st-section st-wrap" aria-labelledby="incl-title">
        <div className="st-mods st-grid">
          <div className="st-mods__intro st-reveal">
            <h2 id="incl-title">Her sitede</h2>
            <p>Tanıtım sitesinden özel siteye kadar her pakette bunlar var.</p>
            <a className="st-btn" href="#iletisim">Teklif al</a>
          </div>
          <dl className="st-mods__list st-reveal">
            {INCL.map(([n, d]) => <div key={n}><dt>{n}</dt><dd>{d}</dd></div>)}
          </dl>
        </div>
      </section>

      <Packages categories={["site", "tam"]} title="Site paketleri" intro="Site paketlerinde bir yıl barındırma ve SSL dahil. Sipariş e-postayla ya da formla; Discord gerekmez." />
      <FaqTable title="Site hakkında" items={FAQ} />
      <Contact prompt="İşin için bir site mi?" sub="Ne istediğini yaz, 24 saat içinde dönelim." />
      <Footer />
    </div>
  );
}
