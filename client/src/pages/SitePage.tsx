import { useState } from "react";
import { Contact, Faq, Footer, Hero, Packages, usePageMeta, useReveal } from "../studio/ui";
import { SiteBusiness, SitePortfolio, SiteRestaurant, SiteServer } from "../studio/sites";

const KINDS = [
  { name: "Restoran ve kafe", meta: "Menü, rezervasyon, yol tarifi", Preview: SiteRestaurant },
  { name: "İşletme", meta: "Hizmetler, fiyatlar, randevu", Preview: SiteBusiness },
  { name: "Portfolyo", meta: "İşler, hakkımda, iletişim", Preview: SitePortfolio },
  { name: "Oyun sunucusu", meta: "IP, canlı durum, kurallar", Preview: SiteServer },
];

const FAQ = [
  { q: "Alan adı (domain) gerekli mi?", a: "Kendi alan adın varsa siteyi ona bağlarız; yoksa birlikte seçip alırız. Alan adı senin adına kayıtlı olur ve ücreti ayrıca ödenir. Paketlerde 1 yıl barındırma ve SSL dahildir." },
  { q: "Site ne kadar sürede teslim edilir?", a: "Tanıtım sitesi genellikle 2–3 gün, topluluk sitesi 5–7 gün sürer. Özel sitelerde süre, kapsamı konuştuktan sonra netleşir. Site önce önizleme adresinde gösterilir, onayından sonra yayına alınır." },
  { q: "Menüyü ya da fiyatları kendim değiştirebilir miyim?", a: "Özel web sitesinde içeriği kendin güncelleyeceğin bir yönetim paneli olur. Diğer paketlerde değişiklikleri Discord'dan iletirsin, biz yaparız." },
  { q: "Sitedeki canlı veriler nereden geliyor?", a: "Topluluk sitesi ve Tam Paket'te oyuncu sayısı, sunucu durumu, Discord üye sayısı ve yetkili listesi doğrudan Göktürk botundan ve oyun sunucusundan okunur; siteyi elle güncellemen gerekmez." },
  { q: "Teslimden sonra değişiklik yapılabilir mi?", a: "Her pakette 2 tur düzeltme hakkı var. Teslimden sonraki istekleri Discord'dan iletebilirsin; kapsamına göre birlikte değerlendiririz." },
  { q: "Bir yıl sonra ne olur?", a: "Barındırma yıllık olarak uzatılır, ücreti teslimde bildirilir. Bot + Site paketlerinde abonelik sürdükçe barındırma dahildir." },
];

export default function SitePage() {
  usePageMeta("Web Sitesi · Göktürk Labs", "Restoran, kafe, işletme, portfolyo ve oyun sunucuları için hızlı, mobil uyumlu web siteleri. Barındırma ve SSL dahil, senin alan adında.");
  useReveal();
  const [active, setActive] = useState(0);
  return (
    <div className="st" id="top">
      <Hero page
        images={[
          { src: "/img/orhun-vadisi.jpg", alt: "Orhun vadisinde ırmak ve bozkır", position: "50% 50%" },
          { src: "/img/tonyukuk-bozkir.jpg", alt: "", position: "45% 45%" },
        ]}
        title="Web Sitesi"
        say="Restoran, işletme, portfolyo ya da oyun sunucusu için hızlı ve mobil uyumlu site."
        action={<a className="st-btn" href="#paketler">Paketleri gör</a>}
      />

      <section className="st-intro st-wrap" aria-label="Web sitesi hizmeti kısaca">
        <div className="st-intro__col st-reveal">
          <p>İşin ne olursa olsun, insanlar seni önce telefonlarından arar. Biz o ilk bakışta işini doğru anlatan, hızlı açılan bir site yapıyoruz.</p>
          <p>Site senin alan adında yayınlanır, bir yıl barındırma ve SSL dahildir. Önce bir önizleme adresinde görürsün, beğendiğinde yayına alırız.</p>
          <p>Göktürk botu kullanan sunucularda site bottan canlı veri alır: oyuncu sayısı, yetkili listesi ve duyurular kendiliğinden güncellenir.</p>
        </div>
      </section>

      <section className="st-section st-wrap" aria-labelledby="kinds-title">
        <h2 id="kinds-title" className="st-head st-reveal" style={{ fontSize: 28, fontStretch: "100%", marginBottom: 48 }}><span>Kimler için yapıyoruz?</span></h2>
        <div className="st-grid">
          <ul className="st-work__list">
            {KINDS.map((k, i) => (
              <li key={k.name} className="st-work__item">
                <div className="st-work__mobile-pic" aria-hidden="true"><k.Preview /></div>
                <a href="#paketler" data-active={active === i} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                  <span className="st-work__name">{k.name}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="st-work__side" aria-hidden="true">
            <div className="st-work__frame">
              {KINDS.map((k, i) => <div key={k.name} data-active={active === i}><k.Preview /></div>)}
            </div>
            <p className="st-work__caption">{KINDS[active]!.meta}</p>
          </div>
        </div>
        <p className="st-small st-muted" style={{ marginTop: 32 }}>Görünen siteler örnektir; adlar ve içerikler temsilidir.</p>
      </section>

      <section className="st-section st-wrap" aria-labelledby="incl-title">
        <div className="st-how">
          <h2 id="incl-title" className="st-reveal"><span>Her sitede ne var?</span></h2>
          <div className="st-how__step st-reveal">
            <p><b>Telefonda düzgün.</b> Ziyaretçilerin çoğu telefondan gelir; site önce telefona göre tasarlanır, sonra büyük ekrana açılır.</p>
          </div>
          <div className="st-how__step st-reveal">
            <p><b>Hızlı açılır.</b> Gereksiz eklenti ve ağır görsel yok. Site saniyeler içinde açılır, Google'da da daha iyi görünür.</p>
            <div className="st-how__proof" style={{ height: 260, overflow: "hidden" }}>
              <img src="/img/orhun-vadisi.jpg" alt="Orhun vadisinde ırmak kıvrımı" width={1024} height={684} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          </div>
          <div className="st-how__step st-reveal">
            <p><b>Senin adresinde.</b> Site senin alan adında yayınlanır, alan adı senin adına kayıtlıdır. Bir yıl barındırma ve güvenli bağlantı (SSL) pakete dahildir.</p>
          </div>
          <div className="st-how__step st-reveal">
            <p><b>KVKK'ya hazır.</b> Rezervasyon ya da iletişim formu olan sitelerde aydınlatma metni ve çerez bilgilendirmesi için yer hazırlanır.</p>
          </div>
        </div>
      </section>

      <Packages categories={["site", "tam"]} title="Site paketleri" />
      <Faq title="Site hakkında" items={FAQ} />
      <Contact say="İşini ve sitede ne olmasını istediğini yaz, sana uyan paketi birlikte seçelim." />
      <Footer />
    </div>
  );
}
