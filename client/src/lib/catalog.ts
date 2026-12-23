/**
 * Paketlerin tek kaynağı: ana sayfa, bot ve site sayfaları, karşılaştırma tablosu buradan beslenir.
 * Fiyat, görünürlük ve metinler /yonetim panelinden değiştirilebilir; panelde kayıt varsa o geçerlidir.
 */
export const PACKAGE_CATEGORIES = [
  { key: "bot", label: "Discord Botu" },
  { key: "site", label: "Web Sitesi" },
  { key: "tam", label: "Bot + Site" },
] as const;
export type PackageCategory = (typeof PACKAGE_CATEGORIES)[number]["key"];
/** api/_lib/store.ts içindeki ICONS ile aynı olmalı. */
export const ICON_KEYS = ["gift", "zap", "flame", "crown", "star", "rocket", "shield", "server", "sparkles", "gem", "globe", "layout", "layers"] as const;
export type PackageIcon = (typeof ICON_KEYS)[number];

export type SitePackage = {
  key: string;
  category: PackageCategory;
  name: string;
  badge: string | null;
  description: string;
  price: string;
  period: string;
  color: string;
  icon: PackageIcon;
  features: string[];
  orderText: string;
  highlight: boolean;
  isVisible: boolean;
};

const pkg = (p: Omit<SitePackage, "badge" | "color" | "highlight" | "isVisible"> & Partial<SitePackage>): SitePackage =>
  ({ badge: null, color: "#7C3AED", highlight: false, isVisible: true, ...p });

export const DEFAULT_PACKAGES: SitePackage[] = [
  pkg({ key: "baslangic", category: "bot", icon: "gift", name: "Başlangıç", price: "0", period: "",
    description: "Yeni kurulan topluluklar için ücretsiz paket.",
    features: ["3 + 1 modül", "Temel komutlar ve karşılama", "Barındırma dahil", "30–35 üye şartı", "Kurulumun duyuru kanalında paylaşılması", "Botta “By Göktürk Labs” yazısı"],
    orderText: "Merhaba, Başlangıç (ücretsiz) bot paketi hakkında yazıyorum." }),
  pkg({ key: "dengeli", category: "bot", icon: "zap", name: "Dengeli", price: "50", period: "aylık",
    description: "Moderasyon ve kayıt tutma ihtiyacı olan sunucular için.",
    features: ["5 modül", "Gelişmiş moderasyon ve log", "Bot adı ve logosu sana ait", "Barındırma dahil", "Botta “Powered by” bağlantısı"],
    orderText: "Merhaba, Dengeli bot paketi hakkında yazıyorum." }),
  pkg({ key: "gelismis", category: "bot", icon: "flame", name: "Gelişmiş", price: "150", period: "aylık",
    description: "Ticket kullanan ve kendine özel komut isteyen sunucular için.",
    features: ["Modül sınırı yok", "Butonlu ve kategorili ticket", "Sunucuna özel komutlar", "Sana özel yazılan kodun teslimi", "Göktürk Labs yazısı kaldırılabilir"],
    orderText: "Merhaba, Gelişmiş bot paketi hakkında yazıyorum." }),
  pkg({ key: "pro", category: "bot", icon: "crown", name: "Pro", price: "350", period: "aylık",
    description: "Botu tarayıcıdan yönetmek ve yetkili başvurusu almak isteyenler için.",
    features: ["Gelişmiş paketteki her şey", "Web yönetim paneli", "Yetkili başvuru ve mülakat sistemi", "Öncelikli destek"],
    orderText: "Merhaba, Pro bot paketi hakkında yazıyorum." }),

  pkg({ key: "site-tanitim", category: "site", icon: "layout", name: "Tanıtım Sitesi", price: "750", period: "tek sefer",
    description: "İşletmeni ya da topluluğunu tek sayfada anlatan site.",
    features: ["Tek sayfa, telefona uyumlu", "Logona ve renklerine göre tasarım", "1 yıl barındırma ve SSL", "2 tur düzeltme"],
    orderText: "Merhaba, Tanıtım Sitesi paketi hakkında yazıyorum." }),
  pkg({ key: "site-topluluk", category: "site", icon: "globe", name: "Topluluk Sitesi", price: "1500", period: "tek sefer",
    description: "Oyun sunucuları ve Discord toplulukları için birkaç sayfalık site.",
    features: ["Tanıtım Sitesi'ndeki her şey", "Duyuru ve kurallar sayfaları", "Oyuncu sayısı ve sunucu durumu", "Discord üye sayısı ve yetkili listesi", "Mağaza ve oy bağlantıları"],
    orderText: "Merhaba, Topluluk Sitesi paketi hakkında yazıyorum." }),
  pkg({ key: "site-ozel", category: "site", icon: "gem", name: "Özel Web Sitesi", price: "Teklif", period: "",
    description: "Hazır kapsama sığmayan işler: yönetim paneli, galeri, form gibi eklemeler.",
    features: ["İhtiyaca göre tasarım", "İçeriği kendin güncelleyebileceğin panel", "İletişim formu, harita, galeri", "Arama görünürlüğü için temel teknik hazırlık", "Fiyat ve süre, kapsam yazılı netleşince verilir"],
    orderText: "Merhaba, özel web sitesi için teklif almak istiyorum." }),

  pkg({ key: "tam-topluluk", category: "tam", icon: "layers", name: "Topluluk Paketi", price: "120", period: "aylık",
    description: "Dengeli bot ve Tanıtım Sitesi birlikte.",
    features: ["Site için ayrıca kurulum ücreti alınmaz", "En az 6 ay abonelik"],
    orderText: "Merhaba, Topluluk Paketi (bot + site) hakkında yazıyorum." }),
  pkg({ key: "tam-pro", category: "tam", icon: "crown", name: "Tam Paket", price: "300", period: "aylık",
    description: "Gelişmiş bot ve Topluluk Sitesi birlikte; sitedeki canlı bilgiler bottan gelir.",
    features: ["Site için ayrıca kurulum ücreti alınmaz", "En az 6 ay abonelik"],
    orderText: "Merhaba, Tam Paket (bot + site) hakkında yazıyorum." }),
];

/** Panelde kayıtlı eski açıklamalar. Metin hâlâ bunlardan biriyse yeni metin kullanılır, fiyat panelden gelir. */
const OLD_DESCRIPTIONS = new Set([
  "Discord topluluğunuza profesyonel bir ilk adım. Temel komutlar ve hazır modüller.",
  "Gelişmiş moderasyon, loglama ve 5 modül kapasitesiyle sunucunuzun güvenliği tam kontrol.",
  "Özel ticket motoru, sunucuya özel komutlar ve 7/24 izole VDS barındırma.",
  "Şifreli Web Panel, Yetkili Mülakat Masası, HIBP kalkanı ve VIP öncelikli destek.",
]);

/** API yanıtını güvenli hâle getirir; kayıt yoksa null. */
export function normalisePackages(list: unknown): SitePackage[] | null {
  if (!Array.isArray(list) || list.length === 0) return null;
  const saved = list
    .filter((p): p is SitePackage => typeof p?.key === "string" && typeof p?.name === "string" && typeof p?.price === "string")
    .map((p): SitePackage => {
      const base: SitePackage = {
        ...p,
        category: PACKAGE_CATEGORIES.some((c) => c.key === p.category) ? p.category : "bot",
        icon: ICON_KEYS.includes(p.icon) ? p.icon : "star",
        features: Array.isArray(p.features) ? p.features.filter((f) => typeof f === "string") : [],
      };
      const fresh = DEFAULT_PACKAGES.find((d) => d.key === p.key);
      return fresh && OLD_DESCRIPTIONS.has(p.description) ? { ...fresh, price: p.price, period: p.period, isVisible: p.isVisible } : base;
    });
  // Panelde henüz hiç kaydı olmayan bölümler varsayılanlarla tamamlanır.
  const have = new Set(saved.map((p) => p.category));
  return [...saved, ...DEFAULT_PACKAGES.filter((p) => !have.has(p.category))];
}

const isNumber = (price: string) => /^\d+([.,]\d+)?$/.test(price.trim());

/** "750" → "750 ₺", "0" → "Ücretsiz", "Teklif" → "Teklif". */
export function formatPrice(price: string): string {
  if (!isNumber(price)) return price;
  return Number(price.replace(",", ".")) === 0 ? "Ücretsiz" : `${price} ₺`;
}
export const priceLabel = (p: Pick<SitePackage, "price" | "period">) => `${formatPrice(p.price)}${p.period && isNumber(p.price) ? ` / ${p.period === "aylık" ? "ay" : p.period}` : ""}`;

/** Bir bölümün ücretli en düşük fiyatlı paketi. */
export function cheapest(list: SitePackage[], category: PackageCategory): SitePackage | undefined {
  return list
    .filter((p) => p.category === category && isNumber(p.price) && Number(p.price.replace(",", ".")) > 0)
    .sort((a, b) => Number(a.price.replace(",", ".")) - Number(b.price.replace(",", ".")))[0];
}

/** Bot paketleri karşılaştırması. Sütunlar paket anahtarları; fiyat satırı paketin kendisinden gelir. */
export const BOT_KEYS = ["baslangic", "dengeli", "gelismis", "pro"] as const;
export const COMPARE: { label: string; values: [string | boolean, string | boolean, string | boolean, string | boolean] }[] = [
  { label: "Modül sayısı", values: ["3 + 1", "5", "Sınır yok", "Sınır yok"] },
  { label: "Barındırma", values: [true, true, true, true] },
  { label: "Temel komutlar ve karşılama", values: [true, true, true, true] },
  { label: "Gelişmiş moderasyon ve log", values: [false, true, true, true] },
  { label: "Kendi bot adın ve logon", values: [false, true, true, true] },
  { label: "Butonlu, kategorili ticket", values: [false, false, true, true] },
  { label: "Sunucuna özel komut", values: [false, false, true, true] },
  { label: "Sana özel yazılan kodun teslimi", values: [false, false, true, true] },
  { label: "Web yönetim paneli", values: [false, false, false, true] },
  { label: "Yetkili başvuru sistemi", values: [false, false, false, true] },
  { label: "Göktürk Labs yazısı", values: ["Zorunlu", "Bağlantı", "Kaldırılabilir", "Kaldırılabilir"] },
  { label: "Şart", values: ["30–35 üye, duyuru", "Yok", "Yok", "Yok"] },
];
