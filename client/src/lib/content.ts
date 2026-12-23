/** Sayfa metinleri: modüller, referanslar, hedef kitleler ve sık sorulan sorular. */

export type ModulePackage = "hepsi" | "hak" | "dengeli" | "gelismis" | "pro" | "sor";
export const MODULE_PACKAGE_TEXT: Record<ModulePackage, string> = {
  hepsi: "Tüm paketlerde",
  hak: "Modül hakkınla, tüm paketlerde",
  dengeli: "Dengeli ve üstü",
  gelismis: "Gelişmiş ve Pro",
  pro: "Pro",
  sor: "Paketi siparişten önce netleşir",
};

export const MODULE_GROUPS: { title: string; note: string; items: { name: string; desc: string; pkg: ModulePackage }[] }[] = [
  { title: "Temel", note: "Çoğu sunucunun ilk günden kullandıkları.", items: [
    { name: "Moderasyon", desc: "Uyarı, susturma, atma ve yasaklama komutları; küfür, reklam ve spam filtresi.", pkg: "hak" },
    { name: "Kayıt", desc: "Yeni üye butona basar, kayıtsız rolü gider, üye rolü gelir.", pkg: "hak" },
    { name: "Ticket", desc: "Üye konusunu seçer, sadece kendisinin ve yetkililerin gördüğü bir kanal açılır.", pkg: "gelismis" },
    { name: "Log", desc: "Silinen ve düzenlenen mesajlar, giriş çıkışlar ve yetkili işlemleri seçtiğin kanala yazılır.", pkg: "dengeli" },
    { name: "Karşılama", desc: "Gelen üye için adı ve profil resmiyle bir karşılama görseli.", pkg: "hepsi" },
  ] },
  { title: "Gelişmiş", note: "Topluluk büyüdükçe işe yarayanlar.", items: [
    { name: "Yetkili başvurusu", desc: "Aday formu doldurur, yetkililer kanalda onaylar ya da reddeder.", pkg: "pro" },
    { name: "Web ticket kaydı", desc: "Kapanan ticket görselleriyle bir web sayfasına kaydedilir. Sadece ticket'taki kişiler ve yetkililer açabilir.", pkg: "gelismis" },
    { name: "Davet takibi", desc: "Kimin kaç kişi getirdiğini ve kimlerin ayrıldığını gösterir.", pkg: "hak" },
    { name: "Seviye", desc: "Mesaj ve ses süresine göre puan, sıralama ve seviye rolü.", pkg: "hak" },
    { name: "Yayın bildirimi", desc: "YouTube videosu, Twitch ya da Kick yayını başlayınca kanala haber verir.", pkg: "hak" },
    { name: "Çekiliş", desc: "Süreli çekiliş, katılım şartı ve kazananın bot tarafından seçilmesi.", pkg: "hak" },
  ] },
  { title: "Özel", note: "Herkese gerekmeyen, ihtiyaca göre kurulanlar.", items: [
    { name: "Web yönetim paneli", desc: "Bot ayarlarını komut yazmadan, tarayıcıdan değiştirirsin.", pkg: "pro" },
    { name: "Yapay zekâ sohbeti", desc: "Seçtiğin kanalda soruları cevaplar. Mesajlar cevap için Google Gemini'ye iletilir.", pkg: "sor" },
    { name: "Minecraft bağlantısı", desc: "Oyun içi sohbeti Discord'a taşır, sunucunun açık olup olmadığını ve oyuncu sayısını gösterir.", pkg: "sor" },
    { name: "Sana özel modül", desc: "Listede olmayan bir iş varsa anlat, yapılabiliyorsa fiyatını söyleyelim.", pkg: "gelismis" },
    { name: "Kaynak kodu teslimi", desc: "Sunucuna özel yazılan kod seninle paylaşılır.", pkg: "gelismis" },
  ] },
];
export const OTHER_MODULES = "müzik, özel ses odaları, otomatik rol, abone doğrulama, öneri kutusu, yetkili raporu, sayı ve kelime oyunları, sunucu yedeği";

export type Reference = { key: string; name: string; kind: string; modules: string[]; invite: string; members: number | null };
/** API'ye ulaşılamazsa gösterilir. Üye sayısı uydurulmaz, boş kalır. */
export const REFERENCES: Reference[] = [
  { key: "mydramc", name: "MydraMC", kind: "Minecraft sunucusu", modules: ["Moderasyon", "Ticket", "Yetkili başvurusu", "Sunucu koruma", "Çekiliş"], invite: "https://discord.gg/K8KecHTx9", members: null },
  { key: "saturnmc", name: "SatürnMC", kind: "Minecraft sunucusu", modules: ["Ticket", "Yetkili başvurusu"], invite: "https://discord.gg/vvTjg3JssC", members: null },
  { key: "358", name: "#358", kind: "Topluluk sunucusu", modules: ["Kayıt", "Moderasyon", "Sunucu koruma", "Müzik", "Yapay zekâ", "Oyunlar"], invite: "https://discord.gg/358", members: null },
];
/** Müşterinin Discord'dan yazdığı, izniyle yayımlanan yorum. Yeni yorum eklemeden önce izin al. */
export const QUOTE = { ref: "358", text: "Mükemmel botçumuz, sabırla çok güzel ilgileniyor. Çok memnunum ❤️", by: "#358 sunucu sahibi", source: "Discord mesajı, izniyle" };

export const SITE_TYPES = ["Restoran / kafe", "Küçük işletme", "Portfolyo", "Minecraft sunucusu", "Discord topluluğu", "Diğer"] as const;
export type SiteType = (typeof SITE_TYPES)[number];

export const AUDIENCES: { type: SiteType; shows: string; pkg: "site-tanitim" | "site-topluluk"; time: string; extra: string }[] = [
  { type: "Restoran / kafe", shows: "Menü ve fiyatlar, çalışma saatleri, adres ve yol tarifi, arama ve WhatsApp butonu, fotoğraflar.", pkg: "site-tanitim", time: "Genellikle 2–3 gün", extra: "Online sipariş ve ödeme almak istersen Özel Web Sitesi olarak konuşuruz." },
  { type: "Küçük işletme", shows: "Verdiğin hizmetler, fiyat listesi, çalışma saatleri, iletişim ve yol tarifi.", pkg: "site-tanitim", time: "Genellikle 2–3 gün", extra: "Randevu sistemi ve ürün satışı Özel Web Sitesi kapsamındadır." },
  { type: "Portfolyo", shows: "Seçtiğin işler, kısa bir tanıtım ve iletişim bilgilerin.", pkg: "site-tanitim", time: "Genellikle 2–3 gün", extra: "İşlerini kendin ekleyeceğin bir panel istersen Özel Web Sitesi gerekir." },
  { type: "Minecraft sunucusu", shows: "Kopyalanabilir sunucu adresi, oyuncu sayısı, kurallar, yetkililer, mağaza ve oy bağlantıları.", pkg: "site-topluluk", time: "Genellikle 5–7 gün", extra: "Mağaza yazılımının kendisi dahil değildir; var olan mağazana bağlantı veririz." },
  { type: "Discord topluluğu", shows: "Topluluğun tanıtımı, kurallar, yetkililer, üye sayısı ve katılma bağlantısı.", pkg: "site-topluluk", time: "Genellikle 5–7 gün", extra: "Üye ve yetkili bilgisinin kendiliğinden güncellenmesi için sunucunda botumuz olmalı." },
];

export type Faq = { q: string; a: string; required?: "payment" | "refund" | "cancel" | "hostingRenewal" };

export const HOME_FAQ: Faq[] = [
  { q: "Fiyatlar neyi kapsıyor?", a: "Bot ücretine botun bizim sunucumuzda çalıştırılması dahildir; ayrıca sunucu kiralaman gerekmez. Site fiyatına tasarım, 1 yıl barındırma, SSL ve 2 tur düzeltme dahildir. Alan adı ücreti ayrıdır." },
  { q: "Ne kadar sürer?", a: "Bot kurulumu çoğunlukla bir gün içinde, çok modüllü botlar 2–3 günde biter. Tanıtım sitesi genellikle 2–3, topluluk sitesi 5–7 gün sürer. Site süreleri metin ve görseller elimize ulaşınca başlar." },
  { q: "Bot ve site nerede barındırılıyor?", a: "Botlar bizim kiraladığımız bir sunucuda sürekli çalışır. Bakım ya da arıza olursa kesinti yaşanabilir; anlık durumu herkese açık durum sayfasından görebilirsin." },
  { q: "Alan adı almam gerekiyor mu?", a: "Bot için gerekmez. Site için kendi alan adını kullanabilirsin; yoksa birlikte seçeriz, alan adı senin adına alınır ve ücretini sen ödersin." },
  { q: "Bir sorun olursa kime yazıyorum?", a: "Botu ya da siteyi yazan kişiye. Discord sunucumuzdan ticket açabilir ya da e-posta gönderebilirsin." },
  { q: "İptal ve iade nasıl işliyor?", a: "Bot aboneliği bittiğinde bot durur, verilerin hemen silinmez. Yasal tüketici hakların her durumda saklıdır. Ayrıntılar Hizmet Şartları'nda.", required: "cancel" },
  { q: "Sunucumdaki veriler ne oluyor?", a: "Bot, açtığın özelliklerin gerektirdiği veriyi tutar; satmayız ve reklam için kullanmayız. Yapay zekâ sohbeti gibi özellikler açıksa ilgili mesajlar hizmet sağlayıcısına iletilir. Yedekler ve web ticket kayıtları şifreli saklanır. Tam liste Gizlilik Politikası'nda." },
  { q: "Botun kodunu alabilir miyim?", a: "Gelişmiş ve Pro paketlerde sunucuna özel yazılan kod seninle paylaşılır. Başlangıç ve Dengeli paketlerde kod teslimi yoktur." },
];

export const BOT_FAQ: Faq[] = [
  { q: "Ücretsiz paketin şartı ne?", a: "Sunucunda 30–35 üye olması ve kurulumun duyuru kanalında paylaşılması. Üye sayın henüz azsa temel modüllerle başlayabiliriz." },
  { q: "Botu birden fazla sunucuda kullanabilir miyim?", a: "Bot, izin verilen sunuculara bağlı çalışır; izni olmayan bir sunucuya eklenirse kendiliğinden ayrılır. İkinci bir sunucu için önceden yazman yeterli." },
  { q: "Kapanan ticket'ları sonra görebilir miyim?", a: "Web ticket kaydı açıksa evet. Kaydın bağlantısı log kanalına ve ticket sahibine gider; açmak için Discord ile giriş gerekir. Kayıtlar varsayılan olarak 90 gün sonra silinir." },
  { q: "Yedek alınıyor mu?", a: "Evet, her gece. Günlük yedekler 14 gün, haftalık yedekler 8 hafta saklanır ve sunucudan çıkmadan önce şifrelenir." },
  { q: "Ödemeyi nasıl yapıyorum?", a: "Paketi ve tutarı yazılı olarak netleştirdikten sonra.", required: "payment" },
];

export const SITE_FAQ: Faq[] = [
  { q: "Metinleri ve fotoğrafları kim hazırlıyor?", a: "Sen sağlıyorsun: menü, fiyatlar, adres, logo ve fotoğraflar. Metinleri siteye uygun hâle getirmeye yardım ederiz. Başkasına ait görselleri kullanmayız." },
  { q: "Bir yıl sonra ne oluyor?", a: "İlk yılın barındırması ve SSL'i fiyata dahil. Sonraki yıllar için barındırma ücretlidir; alan adının yıllık yenilemesi de sana aittir.", required: "hostingRenewal" },
  { q: "Google'da çıkar mıyım?", a: "Google İşletme Profili ve arama görünürlüğü için temel teknik hazırlıkları yapıyoruz: sayfa başlıkları, açıklamalar, site haritası. Hangi sırada çıkacağına Google karar verir, bunun için söz veremeyiz." },
  { q: "Teslimden sonra değişiklik isteyebilir miyim?", a: "Fiyata 2 tur düzeltme dahil. Sonraki değişiklikleri yazarsın, işin büyüklüğüne göre ücretli olup olmayacağını önceden söyleriz." },
];
