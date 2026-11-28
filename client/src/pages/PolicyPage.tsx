import { useEffect } from "react";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import Footer from "@/components/Footer";

const LOGO_URL = "/gokturk-labs-logo.png";
const DISCORD_URL = "https://dc.gg/gokturklabs";

type PolicySection = { title: string; paragraphs?: string[]; bullets?: string[] };

const privacySections: PolicySection[] = [
  { title: "1. Veri Sorumlusu", paragraphs: ["Bu Gizlilik Politikası ve KVKK Aydınlatma Metni, Göktürk Labs'ın web sitesi, Discord botları ve ilgili hizmetleri kapsamında kişisel verilerin 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) madde 10 uyarınca nasıl işlendiğini açıklar.", "İletişim: info@gokturklabs.tech · Discord: dc.gg/gokturklabs"] },
  { title: "2. Veri Sorumlusu ve Veri İşleyen Ayrımı", paragraphs: ["Web sitesi, sipariş, destek ve Göktürk Labs'ın kendi Discord sunucusu bakımından veri sorumlusu Göktürk Labs'tır.", "Müşterilerimizin Discord sunucularında çalışan botlar, o sunucunun üyelerine ait verileri sunucu sahibi adına ve onun seçtiği özellikler doğrultusunda işler. Bu veriler bakımından veri sorumlusu ilgili sunucunun sahibi, Göktürk Labs ise veri işleyendir. Sunucu sahibi kendi üyelerini bilgilendirmekle yükümlüdür (Hizmet Şartları madde 10)."] },
  { title: "3. İşlenen Kişisel Veriler", paragraphs: ["Hizmetin türüne göre aşağıdaki veriler işlenebilir:"], bullets: ["Kimlik ve iletişim: Discord kullanıcı adı, Discord kullanıcı kimliği (ID), avatar; bize yazarsanız e-posta adresiniz.", "Sipariş ve destek: sipariş içeriği, destek yazışmaları, ticket mesajları ve eklenen görseller.", "Bot hizmetleri: moderasyon ve denetim kayıtları (silinen veya düzenlenen mesajların içeriği dahil), seviye/XP bilgisi, yetkili başvuru formu cevapları, abone doğrulama için gönderilen ekran görüntüleri, yapay zekâ sohbet mesajları, Minecraft oyuncu adları, sunucu ve lisans bilgileri.", "Teknik ve güvenlik: IP adresi (Cloudflare ve barındırma sağlayıcılarının güvenlik kayıtlarında), erişim kayıtları, zorunlu güvenlik çerezleri.", "Ödeme: Göktürk Labs kart bilgisi toplamaz ve saklamaz; ödemeler Shopier veya Google Play üzerinden yapılır."] },
  { title: "4. Amaçlar ve Hukuki Sebepler", paragraphs: ["Kişisel veriler aşağıdaki amaçlarla ve KVKK madde 5'teki hukuki sebeplere dayanarak işlenir:"], bullets: ["Siparişin alınması, hizmetin kurulması ve sunulması, destek verilmesi: sözleşmenin kurulması ve ifası (m.5/2-c).", "Bot özelliklerinin (moderasyon, kayıt, ticket, başvuru, seviye, doğrulama) çalışması: sözleşmenin ifası (m.5/2-c) ve sunucu sahibinin meşru menfaati (m.5/2-f).", "Hizmet güvenliği, kötüye kullanımın ve yetkisiz erişimin önlenmesi, lisans denetimi: meşru menfaat (m.5/2-f) ve veri güvenliği yükümlülüğü (m.12).", "Yasal yükümlülüklerin yerine getirilmesi ve yetkili makamların talepleri: hukuki yükümlülük (m.5/2-ç).", "Bir hakkın tesisi, kullanılması veya korunması (anlaşmazlık halinde kayıtların delil olarak kullanılması): m.5/2-e."] },
  { title: "5. Toplama Yöntemi", paragraphs: ["Veriler; Discord üzerinden botlar aracılığıyla otomatik olarak, web sitesi ve Discord ile giriş yapılan paneller üzerinden elektronik ortamda ve bizimle yazışmanız sırasında doğrudan sizden toplanır."] },
  { title: "6. Aktarılan Taraflar", paragraphs: ["Kişisel veriler satılmaz, reklam veya pazarlama amacıyla üçüncü kişilere verilmez. Hizmetin çalışması için aşağıdaki altyapı sağlayıcılarından (veri işleyen) yararlanılır:"], bullets: ["Sunucu (VDS) barındırma: botlar ve paneller Türkiye'deki sunucuda çalışır.", "Cloudflare Inc. (ABD): alan adı, güvenlik ve bağlantı şifreleme.", "Vercel Inc. ve Neon Inc. (ABD): web sitesi ve ticket kayıt hizmetinin barındırılması.", "Google LLC (ABD): şifrelenmiş yedekler (Google Drive), abone doğrulama görsellerinin ve yapay zekâ isteklerinin işlenmesi (Gemini).", "Groq Inc. ve NVIDIA Corp. (ABD): yapay zekâ özelliklerinin yedek sağlayıcıları.", "Discord Inc. (ABD): hizmetin üzerinde çalıştığı platform.", "E-posta hizmet sağlayıcısı: info@gokturklabs.tech yazışmaları.", "Yetkili kamu kurum ve kuruluşları: yalnızca kanunen zorunlu hallerde."] },
  { title: "6.1. Yurt Dışına Aktarım", paragraphs: ["Yukarıdaki sağlayıcıların bir kısmının sunucuları Türkiye dışında bulunduğundan, ilgili hizmetler kullanıldığında kişisel veriler yurt dışına aktarılır (KVKK m.9). Yedekler aktarımdan önce şifrelenir, ticket kayıtları şifreli saklanır.", "Yalnızca hizmetin gerektirdiği veriler aktarılır. Sunucu izleme ve performans ölçümleri kişisel veri içermez; bot logları yurt dışındaki izleme hizmetlerine gönderilmez."] },
  { title: "6.2. Ticket Kayıt Sitesi (glabsticketlog.vercel.app)", paragraphs: ["Ticket kayıt sitesi Göktürk Labs'ın bir parçasıdır ve bu politikaya tabidir. Kapanan destek taleplerinin kayıtları burada saklanır ve görüntülenir."], bullets: ["Giriş: Discord ile giriş yapıldığında yalnızca Discord kullanıcı kimliği, kullanıcı adı ve avatar alınır; e-posta, sunucu listesi ve özel mesajlar okunmaz.", "Kayıt içeriği: ticket kanalındaki mesajlar, görseller, ticket'ı açan, üstlenen ve kapatan kişiler, zamanlar, kapanış sebebi, puan ve yorum; sunucuda açıksa yapay zekâ ile üretilen kısa özet.", "Kimler görebilir: yalnızca ticket'ı açan kişi, ticket'a eklenen kişiler ve o sunucunun yöneticileri ile yetkilendirdiği yetkililer. Başka bir sunucunun yöneticisi, Göktürk Labs yöneticileri dahil, panelden bir sunucunun kayıtlarını göremez.", "Güvenlik: mesajlar ve görseller AES-256-GCM ile şifreli saklanır, kayıtlar arama motorlarına kapalıdır, kimin hangi kaydı açtığı kayıt altına alınır (IP adresi yalnızca tek yönlü özet olarak).", "Çerez: giriş yapıldığını hatırlamak için tek bir zorunlu oturum çerezi kullanılır (en fazla 7 gün).", "Silme: süre dolan kayıtlar her gün otomatik silinir; sunucu yöneticisi bir kaydı daha önce de silebilir."] },
  { title: "7. Saklama Süreleri", paragraphs: ["Kişisel veriler işleme amacının gerektirdiği süre kadar saklanır ve süre sonunda silinir veya anonim hale getirilir:"], bullets: ["Silinen/düzenlenen mesaj kaydı için tutulan mesajlar: en fazla 3 gün.", "Web ticket kayıtları: ticket kapandıktan sonra sunucunun belirlediği süre (varsayılan 90 gün).", "Ticket kayıtlarına erişim kayıtları: 180 gün.", "Sunucu yedekleri: günlük yedekler 14 gün, haftalık yedekler 8 hafta (şifreli).", "Abone doğrulama görselleri: analiz için anlık işlenir, görselin kendisi saklanmaz; yalnızca aynı görselin tekrar kullanılmasını engellemek için tek yönlü özeti tutulur.", "Müşteri hizmet bilgileri (sunucu, lisans, sipariş): hizmet süresince ve sona ermesinden sonra yasal saklama süreleri boyunca.", "Bot hizmeti sona erdiğinde sunucuya ait bot verileri talep halinde veya yedek süresi dolduğunda silinir."] },
  { title: "8. Çerezler", paragraphs: ["Web sitesinde reklam veya takip çerezi kullanılmaz. Yalnızca güvenlik (Cloudflare bot koruması) ve giriş yapılan panellerde oturumun sürdürülmesi için zorunlu çerezler kullanılır."] },
  { title: "9. Veri Güvenliği", paragraphs: ["Bağlantılar HTTPS ile şifrelenir, paneller şifreli giriş ve kaba kuvvet korumasıyla korunur, yedekler ve ticket kayıtları şifreli saklanır, sunucuda güvenlik duvarı ve saldırı engelleme kullanılır, erişim yetkisi gerekli kişilerle sınırlandırılır."] },
  { title: "10. KVKK Madde 11 Kapsamındaki Haklarınız", paragraphs: ["Kişisel verilerinizle ilgili olarak aşağıdaki haklara sahipsiniz:"], bullets: ["İşlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme", "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme", "Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme", "Eksik veya yanlış işlenmişse düzeltilmesini isteme", "KVKK madde 7 şartlarıyla silinmesini veya yok edilmesini isteme", "Düzeltme, silme ve yok etme işlemlerinin aktarıldığı kişilere bildirilmesini isteme", "Münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme", "Kanuna aykırı işleme nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme"] },
  { title: "11. Başvuru", paragraphs: ["Taleplerinizi info@gokturklabs.tech adresine e-posta ile veya Discord sunucumuz (dc.gg/gokturklabs) üzerinden iletebilirsiniz. Başvurunuzda Discord kullanıcı adınızı ve ilgili sunucuyu belirtin.", "Bir müşterimizin Discord sunucusundaki verilerle ilgili talepleriniz için öncelikle o sunucunun yönetimine başvurabilirsiniz; Göktürk Labs gerekli teknik desteği sağlar.", "Başvurular en geç 30 gün içinde ücretsiz olarak sonuçlandırılır. Başvurunuzun reddedilmesi veya cevabın yetersiz bulunması halinde Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsiniz."] },
  { title: "12. Politika Değişiklikleri", paragraphs: ["Bu metin gerektiğinde güncellenebilir. Güncel sürüm web sitesinde yayımlandığı tarihten itibaren geçerlidir."] },
];

const termsSections: PolicySection[] = [
  { title: "1. Hizmetler", paragraphs: ["Göktürk Labs; Discord botları ve çeşitli yazılım hizmetleri sunmaktadır.", "Her hizmetin özellikleri, kaynakları, fiyatı ve süresi satın alma öncesinde kullanıcıya bildirilir."] },
  { title: "2. Kullanım Kuralları", paragraphs: ["Göktürk Labs hizmetleri aşağıdaki ve benzeri kötüye kullanım amaçlarıyla kullanılamaz:"], bullets: ["Yasa dışı faaliyetler", "Dolandırıcılık", "Spam", "Zararlı yazılım", "Yetkisiz erişim", "Başka sistemlere zarar verme"] },
  { title: "3. Hizmet Kesintileri", paragraphs: ["Sunucu bakımı, teknik problemler, altyapı sorunları veya Göktürk Labs'in kontrolü dışındaki nedenlerle geçici hizmet kesintileri yaşanabilir.", "Göktürk Labs, hizmetlerin mümkün olduğunca kesintisiz çalışması için gerekli özeni gösterir."] },
  { title: "4. Ödeme ve İade", paragraphs: ["Ödeme işlemleri, hizmete göre Shopier veya Google Play üzerinden gerçekleştirilebilir.", "Ödeme yöntemi ve hizmet ücreti satın alma öncesinde kullanıcıya açıkça bildirilir.", "Satın alınan hizmetlerde Göktürk Labs tarafından isteğe bağlı iade yapılmaz. Ancak yürürlükteki mevzuattan doğan ve tüketicinin vazgeçemeyeceği haklar saklıdır."] },
  { title: "5. Kullanıcının Sorumluluğu", paragraphs: ["Kullanıcı, hizmeti yürürlükteki kanunlara ve bu şartlara uygun şekilde kullanmakla sorumludur.", "Kullanıcının kendi içerikleri veya hizmeti kötüye kullanmasından kaynaklanan sorumluluk kullanıcıya aittir."] },
  { title: "6. Hizmetin Sonlandırılması", paragraphs: ["Hizmetin bu şartlara veya yürürlükteki mevzuata aykırı şekilde kullanılması durumunda Göktürk Labs hizmeti askıya alabilir veya sonlandırabilir."] },
  { title: "7. Değişiklikler", paragraphs: ["Göktürk Labs, hizmet şartlarını gerektiğinde güncelleyebilir. Güncel metin web sitesinde yayımlandığı tarihten itibaren geçerlidir."] },
  { title: "8. İletişim", paragraphs: ["Sorularınız ve destek talepleriniz için Göktürk Labs'in resmi Discord sunucusundaki destek kanallarını kullanabilirsiniz."] },
  { title: "9. İletişim ve Saygı", paragraphs: ["Göktürk Labs ile iletişimde kullanıcı ve kullanıcının yetkilileri saygılı bir dil kullanmakla yükümlüdür.", "Göktürk Labs ekibine yönelik aşağıdaki davranışlar bu şartlara aykırılık sayılır:"], bullets: ["Hakaret, küfür veya aşağılama", "Kişinin ailesine veya yakınlarına yönelik sözler", "Tehdit, taciz veya ısrarlı rahatsız etme", "Göktürk Labs adı, markası veya Türk tarihi ile alay etme"] },
  { title: "9.1. Aykırılığın Sonuçları", paragraphs: ["Bu davranışlar halinde Göktürk Labs ilgili kişiyle iletişimi kesebilir, destek hizmetini durdurabilir ve 6. madde kapsamında hizmeti askıya alabilir veya sonlandırabilir.", "Sunucu sahibi, kendi yetkililerinin Göktürk Labs ile iletişiminden sorumludur."] },
  { title: "10. Kişisel Verilerin İşlenmesi (Veri İşleyen)", paragraphs: ["Müşterinin Discord sunucusunda çalışan bot, sunucu üyelerine ait verileri müşteri adına ve müşterinin seçtiği özellikler doğrultusunda işler. Bu verilerin veri sorumlusu müşteri (sunucu sahibi), Göktürk Labs ise veri işleyendir.", "Müşteri; açtığı bot özelliklerinin (moderasyon ve mesaj kayıtları, ticket kayıtları, başvuru formları, abone doğrulama, yapay zekâ özellikleri vb.) üyelerinin verilerini işlediğini kabul eder ve üyelerini KVKK'ya uygun şekilde bilgilendirmekle yükümlüdür.", "Göktürk Labs bu verileri yalnızca hizmeti sunmak için işler, başka amaçla kullanmaz, satmaz ve Gizlilik Politikası'nda belirtilen sürelerde siler. Hizmet sona erdiğinde müşteri, sunucusuna ait verilerin silinmesini talep edebilir."] },
];

export default function PolicyPage({ type }: { type: "privacy" | "terms" }) {
  const isPrivacy = type === "privacy";
  const sections = isPrivacy ? privacySections : termsSections;
  const title = isPrivacy ? "Gizlilik Politikası" : "Hizmet Şartları";
  const intro = isPrivacy ? "Göktürk Labs, kullanıcıların gizliliğine önem verir ve yalnızca hizmetlerin yürütülmesi için gerekli olan bilgileri kullanır." : "Göktürk Labs hizmetlerini kullanarak aşağıdaki şartları kabul etmiş olursunuz.";

  useEffect(() => {
    document.title = `${title} — Göktürk Labs`;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [title]);

  return <main className="policy-page min-h-screen bg-[#08080b] text-[#f7f7fb]">
    <header className="policy-nav"><a href="/" className="flex items-center gap-3" aria-label="Göktürk Labs ana sayfa"><img src={LOGO_URL} alt="Göktürk Labs logosu" className="h-9 w-9 object-contain" /><span className="font-display text-sm font-semibold">Göktürk <em>Labs</em></span></a><a href="/" className="policy-back"><ArrowLeft className="h-4 w-4" /> Ana sayfaya dön</a></header>
    <div className="policy-shell">
      <div className="policy-kicker"><ShieldCheck className="h-4 w-4" /> GÖKTÜRK LABS / POLİTİKALAR</div>
      <h1>{title}</h1>
      <p className="policy-date">Son Güncelleme: 28 Kasım 2026</p>
      <p className="policy-intro">{intro}</p>
      <article className="policy-content">
        {sections.map(section => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            {section.bullets && <ul>{section.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}
          </section>
        ))}
      </article>
      <div className="policy-footer">
        <strong>Göktürk Labs</strong>
        <a href={DISCORD_URL} target="_blank" rel="noreferrer">Soruların mı var? Discord’dan yaz <ArrowUpRight className="h-4 w-4" /></a>
      </div>
    </div>
    <Footer />
  </main>;
}
