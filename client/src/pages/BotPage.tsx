import { useState } from "react";
import { Contact, DiscordMc, DiscordTicket, DM, FaqTable, Footer, Hero, Packages, usePageMeta, useReveal } from "../studio/ui";

const MODS: [string, string][] = [
  ["Güvenlik ve moderasyon", "Spam, reklam ve küfür filtresi; Discord AutoMod v2, anti-raid kalkanı ve karantina."],
  ["Log tutma", "Silinen ve düzenlenen mesajlar, giriş çıkışlar ve tüm hareketler görselleriyle kayıt altında."],
  ["Ticket sistemi", "Butonlu, kategorili destek kanalları; kapanan talepler görselleriyle web'de şifreli saklanır."],
  ["Butonlu kayıt ve doğrulama", "Yeni üye kayıtsız rolüyle karşılanır, tek tıkla ya da formla doğrulanır."],
  ["Karşılama ve uğurlama", "Üyenin avatarıyla çizilen karşılama görseli ve özelleştirilebilir mesajlar."],
  ["Otomatik rol yönetimi", "Yeni üyeye ve botlara anında rol; menülü ya da butonlu rol seçimi."],
  ["Yetkili başvuru ve mülakat", "Formla aday toplar, onayda özel sesli ve yazılı mülakat odası açar."],
  ["Minecraft sunucu köprüsü", "Oyun ile Discord arasında sohbet köprüsü, canlı konsol, TPS ve RAM uyarıları."],
  ["Müzik ve özel ses odaları", "Spotify ve YouTube'dan çalma; girince açılan, kilitlenebilen kişisel odalar."],
  ["Seviye ve XP", "Ses ve yazı etkinliğinden XP, kişisel seviye kartı ve liderlik tablosu."],
  ["Çekiliş", "Süreli, rol şartlı çekilişler; yedek kazanan seçimi."],
  ["Davet takibi", "Kim kimi getirdi, sahte hesap tespiti ve davet sayacı."],
  ["YouTube ve yayın bildirimi", "Kanal bağla, yeni video ve canlı yayında anında duyuru."],
  ["Canlı sayaçlar", "Üye, çevrimiçi, bot ve ses sayısını gösteren kilitli ses kanalları."],
  ["Sunucu şablonu ve yedek", "Tek komutla hazır kanal yapısı ve sunucunun şifreli tam yedeği."],
  ["Yapay zekâ sohbeti", "Google Gemini ile sunucuyu tanıyan sohbet asistanı."],
  ["Eğlence", "Mini oyunlar, şans ve zar komutları."],
  ["Web yönetim paneli", "Bot ayarlarını, logları ve rolleri tarayıcıdan şifreli girişle yönet."],
];

const SHOW = [
  { name: "Destek talepleri", meta: "Butonla açılır, yetkili üstlenir, web'de saklanır", Preview: DiscordTicket },
  { name: "Minecraft köprüsü", meta: "Oyun sohbeti Discord'a, durum kartı kendiliğinden", Preview: DiscordMc },
  { name: "Hiç kapanmaz", meta: "7/24 çalışır; çökerse kendiliğinden açılır", Preview: () => <img src="/img/mobil-olaylar.jpg" alt="Bot olaylarını gösteren Göktürk Mobil ekranı" width={540} height={1200} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /> },
  { name: "Her gece yedek", meta: "Şifrelenip buluta; 14 gün günlük, 8 hafta haftalık", Preview: () => <img src="/img/mobil-yedekler.jpg" alt="Gece yedeklerini gösteren Göktürk Mobil ekranı" width={540} height={1200} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /> },
];

const FAQ = [
  { q: "Botumu başkası kullanabilir mi?", a: "Hayır. Her bot, sunucunun kimliğine bağlı bir lisansla çalışır. Lisanssız bir sunucuya eklenirse sahibine uyarı gönderir ve birkaç saniye içinde ayrılır. Lisanslar 30 saniyede bir denetlenir." },
  { q: "Teslimden önce test ediliyor mu?", a: "Evet. Botu senin sunucuna eklemeden önce kendi test sunucumuzda kurup komutları, yetkileri ve log kanallarını deniyoruz." },
  { q: "Abonelik nasıl işliyor?", a: "Aylık ödeme karşılığında bot kendi sunucumuzda 7/24 çalışır. Süre dolduğunda bota erişim durur, önceki veriler silinmez." },
  { q: "Botun kodlarını alabilir miyim?", a: "Gelişmiş ve Pro paketlerde sana özel yazılan kodlar seninle paylaşılır. Ayrıca sunucu kiralaman gerekmez." },
  { q: "Birden fazla sunucuda olur mu?", a: "Her sunucu ayrı bir bot servisi alır; 2–3 sunucuda tolerans gösterilir. Ek sunucuları bildirmen gerekir; daha fazlası için indirimli teklif veririz." },
];

export default function BotPage() {
  usePageMeta("Discord Botu · Göktürk Labs", "Sunucuna özel, 7/24 çalışan Discord botu: moderasyon, ticket, kayıt, log, müzik, Minecraft köprüsü ve web paneli. Lisanslı, test edilmiş.");
  useReveal();
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  return (
    <div className="st" style={{ position: "relative" }} id="top">
      <Hero
        pics={[
          { src: "/img/yazit-yakin.jpg", alt: "Göktürk harflerinin taşa kazındığı Tonyukuk yazıtından yakın çekim", position: "60% 50%" },
          { src: "/img/kultigin.jpg", alt: "Kül Tigin anıtı, karanlık müze salonunda", position: "50% 30%" },
        ]}
        title="Discord Botu"
        tag="Göktürk Labs"
        say="Sunucuna özel, 7/24 çalışan, lisanslı Discord botu. Ayda ₺50'den."
        caption={<>Kül Tigin anıtı, 732. Taşa yazılan metin 1300 yıldır duruyor; biz de botunun yıllarca çalışmasını istiyoruz.</>}
      />

      <section className="st-section st-wrap" aria-labelledby="show-title">
        <div className="st-index st-grid">
          <h2 id="show-title" className="st-reveal">Botun neler yapar</h2>
          <ul className="st-index__list" data-hover={hover} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            {SHOW.map((s, i) => (
              <li key={s.name}>
                <div className="st-index__inline" aria-hidden="true"><s.Preview /></div>
                <a href="#paketler" data-active={active === i} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                  <span className="st-index__name">{s.name}</span>
                  <span className="st-index__meta">{s.meta}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="st-index__frame" aria-hidden="true">
            {SHOW.map((s, i) => <div key={s.name} data-active={active === i}><s.Preview /></div>)}
          </div>
        </div>
      </section>

      <section className="st-section st-wrap" aria-labelledby="mods-title">
        <div className="st-mods st-grid">
          <div className="st-mods__intro st-reveal">
            <h2 id="mods-title">18 modül</h2>
            <p>Her modül ayrı açılıp kapanır; sunucuna gerekenleri seçeriz. Listede olmayan bir şey mi lazım? Özel modül yazarız.</p>
            <a className="st-btn st-btn--quiet" href={DM} target="_blank" rel="noopener noreferrer">Özel modül iste</a>
          </div>
          <dl className="st-mods__list st-reveal">
            {MODS.map(([n, d]) => <div key={n}><dt>{n}</dt><dd>{d}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="st-section st-wrap" aria-labelledby="lic-title">
        <div className="st-about st-grid st-reveal">
          <h2 id="lic-title">Lisans koruması</h2>
          <div className="st-about__facts">
            <div><b>Denetim</b><span>30 saniyede bir</span></div>
            <div><b>Lisanssız sunucu</b><span>Bot ayrılır</span></div>
            <div><b>Kod</b><span>Gelişmiş ve Pro'da seninle</span></div>
          </div>
          <div className="st-about__text">
            <img src="/img/kultigin.jpg" alt="Kül Tigin anıtının üst kısmı" width={1400} height={2100} loading="lazy" style={{ objectPosition: "50% 20%" }} />
            <p>Botun yalnızca senin. Biri onu kendi sunucusuna eklerse sahibine uyarı gönderir ve birkaç saniye içinde ayrılır.</p>
            <p>Emek verdiğin ayarlar ve sana özel yazılan modüller başkasının sunucusunda çalışmaz.</p>
          </div>
        </div>
      </section>

      <Packages categories={["bot", "tam"]} title="Bot paketleri" intro="Tüm bot paketlerinde 7/24 barındırma ve gece yedeği dahil. Sipariş Discord'dan ya da e-postayla." />
      <FaqTable title="Bot hakkında" items={FAQ} />
      <Contact prompt="Sunucun için ne lazım?" sub="Yaz ya da Discord'dan ulaş, birlikte seçelim." />
      <Footer />
    </div>
  );
}
