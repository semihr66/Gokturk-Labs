import React, { useState } from "react";
import { Link } from "wouter";
import { Contact, DiscordMc, DiscordTicket, DM, Faq, Footer, Hero, RuneWriter, toRunes, usePageMeta, useReveal } from "../studio/ui";
import { SiteBusiness, SiteRestaurant, SiteServer } from "../studio/sites";

const FAQ = [
  { q: "Hangi hizmetin bana uyduğunu bilmiyorum.", a: "Discord'dan ne yaptığını bir iki cümleyle anlat: bir sunucun mu var, bir işletmen mi, yoksa ikisi birden mi. Neye ihtiyacın olduğunu ve hangi paketin yettiğini birlikte buluruz; gerekmeyen bir şeyi satmayız." },
  { q: "Sadece bot ya da sadece site alabilir miyim?", a: "Evet. İkisi ayrı hizmetler. Bot ile siteyi birlikte alırsan site kurulum ücreti alınmaz ve site, bottan canlı veri alacak şekilde bağlanır." },
  { q: "Teslim ne kadar sürer?", a: "Çoğu bot siparişi 24 saat içinde hazır olur. Tanıtım sitesi genellikle 2–3 gün, topluluk sitesi 5–7 gün sürer. Özel işlerde süre, kapsamı konuştuktan sonra netleşir." },
  { q: "Ödemeyi nasıl yapıyorum?", a: "Ödeme yöntemi Discord'dan geliştiriciyle birlikte netleştirilir. Genellikle havale/EFT ya da dijital ödeme yöntemleri kabul edilir." },
  { q: "Verilerim güvende mi?", a: "Verileri üçüncü taraflarla paylaşmayız, satmayız. Bot verileri her gece şifrelenip yedeklenir; son 14 günün günlük, son 8 haftanın haftalık yedeği saklanır. Ayrıntılar Gizlilik Politikası'nda." },
  { q: "Aboneliği bırakırsam ne olur?", a: "Süre dolduğunda bota erişim durur, önceki verilerin hemen silinmez. Sitende alan adı zaten senin adına kayıtlıdır." },
];

type Work = { name: string; meta: string; preview: () => React.ReactElement };
const WORK: Work[] = [
  { name: "Göktürk Botu", meta: "Discord botu · 18 modül", preview: () => <DiscordTicket /> },
  { name: "Minecraft Köprüsü", meta: "Paper eklentisi + bot", preview: () => <DiscordMc /> },
  { name: "Göktürk Mobil", meta: "Android uygulaması", preview: () => <img src="/img/mobil-olaylar.jpg" alt="Göktürk Mobil uygulamasında son 7 günün olay kaydı" width={540} height={1200} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} loading="lazy" /> },
  { name: "Ticket Kayıtları", meta: "Web uygulaması", preview: () => <TicketLog /> },
  { name: "Topluluk Sitesi", meta: "Web sitesi örneği", preview: () => <SiteServer /> },
];

function TicketLog() {
  const rows: [string, string, string][] = [["#0142", "Satın alma", "4,8"], ["#0141", "Teknik destek", "5,0"], ["#0139", "Başvuru", "4,5"], ["#0137", "Şikâyet", "4,0"]];
  return (
    <div className="ui-site" data-ui style={{ background: "#0f1115", color: "#e5e7eb" }}>
      <div className="ui-site__bar" style={{ background: "#171a21" }}>Ticket kayıtları<nav><span>Sunucu paneli</span></nav></div>
      <div className="ui-site__body">
        <div style={{ fontSize: 20, fontWeight: 800 }}>Son kapanan talepler</div>
        {rows.map(([n, k, p]) => (
          <div key={n} style={{ display: "grid", gridTemplateColumns: "60px 1fr auto", gap: 8, background: "#171a21", padding: "9px 10px" }}>
            <b>{n}</b><span style={{ opacity: .8 }}>{k}</span><span>{p} puan</span>
          </div>
        ))}
        <div style={{ opacity: .7 }}>Görseller dahil şifreli saklanır, sadece yetkililer açabilir.</div>
      </div>
    </div>
  );
}

function DmFragment() {
  return (
    <div className="ui-dc" data-ui style={{ height: "auto" }}>
      <div className="ui-dc__msg">
        <span className="ui-dc__av" style={{ background: "#b4472d" }} />
        <div>
          <div className="ui-dc__who">Ayşe <span className="ui-dc__time">Bugün 14:20</span></div>
          Merhaba, kafemiz için menü ve rezervasyon olan bir site istiyoruz. Bir de Discord'umuz için kayıt botu.
        </div>
      </div>
      <div className="ui-dc__msg">
        <img className="ui-dc__av" src="/gokturk-labs-logo.png" alt="" />
        <div>
          <div className="ui-dc__who">Semih · Göktürk Labs <span className="ui-dc__time">Bugün 14:31</span></div>
          Selam! Kaç kişilik bir menü ve rezervasyonlar nereye düşsün? İkisini Topluluk Paketi'yle birlikte yapabiliriz.
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  usePageMeta("Göktürk Labs · Discord botu ve web sitesi atölyesi", "Göktürk Labs; Discord botları ve restoran, işletme, portfolyo ya da oyun sunucusu için web siteleri yapan yazılım atölyesi. Kodu yazan kişiyle doğrudan konuşursun.");
  useReveal();
  const [active, setActive] = useState(0);

  return (
    <div className="st" id="top">
      <Hero
        images={[
          { src: "/img/kultigin.jpg", alt: "Orhun yazıtlarından Kül Tigin anıtı, üzeri Göktürk harfleriyle kaplı taş", position: "50% 30%" },
          { src: "/img/yazit-yakin.jpg", alt: "", position: "50% 50%" },
          { src: "/img/tonyukuk-bozkir.jpg", alt: "", position: "45% 45%" },
        ]}
        title="Göktürk"
        runes={toRunes("Göktürk")}
        say="Göktürk Labs: Discord botları ve web siteleri yapan yazılım atölyesi."
        action={<a className="st-btn" href={DM} target="_blank" rel="noopener noreferrer">Discord'dan teklif al</a>}
      />

      <section className="st-intro st-wrap" aria-labelledby="intro-title">
        <div className="st-intro__col st-reveal">
          <h2 id="intro-title" style={{ fontSize: 28, marginBottom: 8 }}>Kodu yazan kişiyle konuş</h2>
          <p>Göktürk Labs, Discord botları ve web siteleri yazan küçük bir yazılım atölyesi. Arada satış ekibi ya da bekleme sırası yok.</p>
          <p>Adımız Orhun'daki Göktürk yazıtlarından geliyor: Türkçenin bilinen ilk uzun metinleri 1300 yıldır taşın üstünde duruyor. Biz de yazdığımız şeyin uzun süre çalışmasını istiyoruz.</p>
          <p>Botlar kendi sunucumuzda 7/24 çalışır, her gece şifreli yedekleri alınır. Siteler hızlı açılır, telefonda düzgün görünür ve senin alan adında yayınlanır.</p>
          <p>Bir sunucun, bir restoranın ya da bir fikrin varsa hangi hizmetin uyacağını birlikte bulalım. <a className="st-link" href={DM} target="_blank" rel="noopener noreferrer">Discord'dan yaz</a>.</p>
        </div>
      </section>

      <section id="hizmetler" className="st-section st-wrap" aria-labelledby="svc-title">
        <h2 id="svc-title" className="st-head st-services__title st-reveal"><span>Hizmetlerimiz</span></h2>

        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 230 }}><DiscordTicket /></div>
          <div>
            <h3>Discord Botu</h3>
            <p>Moderasyon, kayıt, ticket, log, müzik, seviye ve Minecraft köprüsü: 18 modülden sunucuna gerekenler, senin adın ve logonla.</p>
            <p>Lisanslı çalışır: botun yalnızca senin sunucunda açılır.</p>
            <Link href="/discord-bot" className="st-btn">Discord Botu</Link>
          </div>
        </article>

        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 250 }}><SiteRestaurant /></div>
          <div>
            <h3>Web Sitesi</h3>
            <p>Restoran, kafe, işletme, portfolyo ya da oyun sunucusu için hızlı ve mobil uyumlu site.</p>
            <p>Menü, randevu, galeri, canlı sunucu durumu: işine ne gerekiyorsa o.</p>
            <Link href="/web-sitesi" className="st-btn">Web Sitesi</Link>
          </div>
        </article>

        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 240 }}><SiteServer /></div>
          <div>
            <h3>Bot ve site birlikte</h3>
            <p>Site bottan canlı veri alır: oyuncu sayısı, yetkili listesi ve duyurular kendiliğinden güncellenir.</p>
            <p>Birlikte alındığında site kurulum ücreti alınmaz.</p>
            <a href="/web-sitesi#paketler" className="st-btn st-btn--ghost">Bot + Site paketleri</a>
          </div>
        </article>

        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 200 }}>
            <img src="/img/mobil-yedekler.jpg" alt="Göktürk Mobil uygulamasında gece yedeklerinin listesi" width={540} height={1200} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%" }} />
          </div>
          <div>
            <h3>Barındırma ve bakım</h3>
            <p>İş teslimle bitmiyor. Sunucu, yedek ve güncellemeler bizde.</p>
            <p>Bir sorun olursa telefonumuza anında bildirim düşer; çoğu zaman sen fark etmeden düzeltilir.</p>
          </div>
        </article>
      </section>

      <section className="st-section st-wrap" aria-labelledby="work-title">
        <h2 id="work-title" className="st-head st-reveal" style={{ fontSize: 28, fontStretch: "100%", marginBottom: 48 }}><span>Atölyeden çıkanlar</span></h2>
        <div className="st-grid">
          <ul className="st-work__list">
            {WORK.map((w, i) => (
              <li key={w.name} className="st-work__item">
                <div className="st-work__mobile-pic" aria-hidden="true">{w.preview()}</div>
                <a href={i === 0 ? "/discord-bot" : i === 4 ? "/web-sitesi" : "#hakkinda"} data-active={active === i}
                  onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                  <span className="st-work__name">{w.name}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="st-work__side" aria-hidden="true">
            <div className="st-work__frame">
              {WORK.map((w, i) => <div key={w.name} data-active={active === i}>{w.preview()}</div>)}
            </div>
            <p className="st-work__caption">{WORK[active]!.meta}</p>
          </div>
        </div>
      </section>

      <section id="nasil" className="st-section st-wrap" aria-labelledby="how-title">
        <div className="st-how">
          <h2 id="how-title" className="st-reveal"><span>Nasıl çalışıyoruz?</span></h2>
          <div className="st-how__step st-reveal">
            <p><b>Önce konuşuruz.</b> Discord'dan ne istediğini anlatırsın; sunucunun büyüklüğüne, işine ve bütçene göre neyin yeteceğini birlikte belirleriz.</p>
            <div className="st-how__proof"><DmFragment /></div>
          </div>
          <div className="st-how__step st-reveal">
            <p><b>Sonra önizleme gelir.</b> Bot önce kendi test sunucumuzda, site önce bir önizleme adresinde çalışır. Beğenmediğin yeri söylersin, düzeltiriz.</p>
            <div className="st-how__proof" style={{ height: 230, background: "var(--surface)" }}><SiteBusiness /></div>
          </div>
          <div className="st-how__step st-reveal">
            <p><b>Teslimden sonra da buradayız.</b> Bot 7/24 sunucumuzda çalışır, site yayında kalır. Çökme, hatalı giriş, dolan disk: hepsi telefonumuza bildirim olarak düşer.</p>
            <div className="st-how__proof" style={{ height: 300, overflow: "hidden" }}>
              <img src="/img/mobil-olaylar.jpg" alt="Sunucu olaylarını gösteren Göktürk Mobil ekranı" width={540} height={1200} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%" }} />
            </div>
          </div>
        </div>
      </section>

      <section id="hakkinda" className="st-section st-wrap" aria-labelledby="about-title">
        <h2 id="about-title" className="st-reveal" style={{ fontSize: 28, marginBottom: 40 }}><span>Atölye</span></h2>
        <div className="st-grid st-reveal">
          <div className="st-about__facts">
            <div><b>Yer</b><span>Türkiye</span></div>
            <div><b>Ulaşım</b><span>Discord ve e-posta</span></div>
            <div><b>Yedek</b><span>Her gece 04:00</span></div>
          </div>
          <div className="st-about__text">
            <img src="/img/yazit-yakin.jpg" alt="Tonyukuk yazıtındaki Göktürk harflerinin yakından görünüşü" width={1600} height={1060} loading="lazy" />
            <p>Göktürk Labs'ı Semih kurdu; kodu bugün de o yazıyor. Her iş tek bir masadan geçer.</p>
            <p>Biz taş yerine kod yazıyoruz; dileğimiz aynı: yazdığımız şey uzun süre dursun.</p>
          </div>
        </div>
        <div className="st-reveal" style={{ marginTop: 120 }}><RuneWriter /></div>
      </section>

      <Faq title="Sık sorulanlar" items={FAQ} />
      <Contact say="Ne yapmak istediğini bir iki cümleyle yaz, genellikle 24 saat içinde dönüyoruz." />
      <Footer />
    </div>
  );
}
