import { Contact, DiscordMc, DiscordTicket, DM, Faq, Footer, Hero, Packages, usePageMeta, useReveal } from "../studio/ui";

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

const FAQ = [
  { q: "Botumu başkası kendi sunucusunda kullanabilir mi?", a: "Hayır. Her bot, sunucunun kimliğine bağlı bir lisansla çalışır. Lisanssız bir sunucuya eklenirse sahibine uyarı gönderir ve birkaç saniye içinde ayrılır. Lisanslar her 30 saniyede bir denetlenir." },
  { q: "Bot teslimden önce test ediliyor mu?", a: "Evet. Botu senin sunucuna eklemeden önce kendi test sunucumuzda kurup komutları, yetkileri ve log kanallarını gerçek Discord ortamında deniyoruz." },
  { q: "Abonelik ve barındırma nasıl işliyor?", a: "Aylık ödeme karşılığında bot kendi VDS sunucumuzda 7/24 çalışır. Süre dolduğunda bota erişim durur, önceki veriler silinmez." },
  { q: "Botun kodlarını alabilir miyim?", a: "Gelişmiş ve Pro paketlerde sana özel yazılan kodlar seninle paylaşılır. Ayrıca sunucu kiralaman gerekmez." },
  { q: "Başlangıç paketindeki üye şartı nasıl doğrulanıyor?", a: "Sunucunun üye sayısına birlikte bakarız. 30–35 üyeye ulaştığında ücretsiz pakete geçilir; duyuru kanalında kurulum ve önemli güncellemelerin duyurulması gerekir." },
  { q: "Birden fazla sunucuda kullanabilir miyim?", a: "Her sunucu ayrı bir bot servisi alır; 2–3 sunucuda tolerans gösterilir. Ek sunucuları ve sunucu kimliklerini bildirmen gerekir. Daha fazlası için indirimli teklif için Discord'dan yaz." },
];

export default function BotPage() {
  usePageMeta("Discord Botu · Göktürk Labs", "Sunucuna özel, 7/24 çalışan Discord botu: moderasyon, ticket, kayıt, log, müzik, Minecraft köprüsü ve web paneli. Lisanslı, test edilmiş, doğrudan geliştiriciyle.");
  useReveal();
  return (
    <div className="st" id="top">
      <Hero page
        images={[
          { src: "/img/yazit-yakin.jpg", alt: "Göktürk harflerinin taşa kazındığı Tonyukuk yazıtından yakın çekim", position: "60% 50%" },
          { src: "/img/kultigin.jpg", alt: "", position: "50% 30%" },
        ]}
        title="Discord Botu"
        say="Sunucuna özel, 7/24 çalışan Discord botu: moderasyon, ticket, kayıt, log ve daha fazlası."
        action={<a className="st-btn" href="#paketler">Paketleri gör</a>}
      />

      <section className="st-section st-wrap" aria-labelledby="bot-svc">
        <h2 id="bot-svc" className="st-head st-services__title st-reveal"><span>Botun neler yapar?</span></h2>
        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 230 }}><DiscordTicket /></div>
          <div>
            <h3>Destek talepleri</h3>
            <p>Üye butona basar, özel kanal açılır, yetkili üstlenir. Kapanan talepler görselleriyle birlikte web'de şifreli saklanır.</p>
            <p>Puan ve yorumlarla hangi yetkilinin ne kadar iyi çalıştığını görürsün.</p>
          </div>
        </article>
        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 270 }}><DiscordMc /></div>
          <div>
            <h3>Minecraft köprüsü</h3>
            <p>Oyundaki sohbet Discord'a, Discord'daki sohbet oyuna düşer. Sunucu durumu, oyuncu sayısı ve TPS kendiliğinden güncellenen bir kartta.</p>
            <p>Sunucu yavaşlarsa ya da kapanırsa yetkililere uyarı gider.</p>
          </div>
        </article>
        <article className="st-module st-reveal">
          <div className="st-module__panel" style={{ height: 180 }}>
            <img src="/img/mobil-olaylar.jpg" alt="Bot olaylarını gösteren Göktürk Mobil ekranı" width={540} height={1200} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 35%" }} />
          </div>
          <div>
            <h3>Hiç kapanmaz</h3>
            <p>Bot kendi sunucumuzda 7/24 çalışır. Çökerse kendiliğinden yeniden açılır ve telefonumuza bildirim düşer.</p>
            <p>Veriler her gece şifrelenip yedeklenir.</p>
          </div>
        </article>
      </section>

      <section className="st-section st-wrap" aria-labelledby="mods-title">
        <div className="st-grid">
          <div className="st-mods__intro st-reveal">
            <h2 id="mods-title" className="st-head">18 modül</h2>
            <p className="st-muted" style={{ marginTop: 20, maxWidth: "32ch" }}>Her modül ayrı açılıp kapanır; sunucuna gerekenleri seçeriz. Listede olmayan bir şey mi lazım? Özel modül yazarız.</p>
            <a className="st-btn st-btn--ghost" style={{ marginTop: 28 }} href={DM} target="_blank" rel="noopener noreferrer">Özel modül iste</a>
          </div>
          <dl className="st-mods__list st-reveal">
            {MODS.map(([n, d]) => (
              <div key={n}>
                <dt style={{ fontWeight: 600, fontSize: 18 }}>{n}</dt>
                <dd style={{ margin: "6px 0 0", color: "var(--muted)", fontSize: 16 }}>{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="st-section st-wrap" aria-labelledby="lic-title">
        <div className="st-grid st-reveal">
          <h2 id="lic-title" className="st-sr">Lisans koruması</h2>
          <div className="st-about__facts">
            <div><b>Lisans denetimi</b><span>30 saniyede bir</span></div>
            <div><b>Lisanssız sunucu</b><span>Bot ayrılır</span></div>
            <div><b>Kod</b><span>Gelişmiş ve Pro'da seninle</span></div>
          </div>
          <div className="st-about__text">
            <img src="/img/kultigin.jpg" alt="Kül Tigin anıtının üst kısmı" width={1400} height={2100} loading="lazy" style={{ objectPosition: "50% 20%" }} />
            <p>Botun yalnızca senin. Her bot, sunucunun kimliğine bağlı bir lisansla çalışır; biri onu kendi sunucusuna eklerse sahibine uyarı gönderir ve birkaç saniye içinde ayrılır.</p>
            <p>Bu yüzden emek verdiğin ayarlar, komutlar ve sana özel yazılan modüller başkasının sunucusunda çalışmaz.</p>
          </div>
        </div>
      </section>

      <Packages categories={["bot", "tam"]} title="Bot paketleri" />
      <Faq title="Bot hakkında" items={FAQ} />
      <Contact say="Sunucunu ve ne istediğini anlat, sana uyan paketi birlikte seçelim." />
      <Footer />
    </div>
  );
}
