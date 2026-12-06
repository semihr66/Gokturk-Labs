/**
 * Site paketleri. /yonetim panelinden düzenlenir, sitenin kendi API'sinde (/api/packages, Vercel Blob) saklanır.
 */
import { useEffect, useState } from "react";
import { Crown, Flame, Gem, Gift, Globe, Layers, LayoutTemplate, Rocket, Server, Shield, Sparkles, Star, Zap } from "lucide-react";

const API = "/api";

export const PACKAGE_ICONS = { gift: Gift, zap: Zap, flame: Flame, crown: Crown, star: Star, rocket: Rocket, shield: Shield, server: Server, sparkles: Sparkles, gem: Gem, globe: Globe, layout: LayoutTemplate, layers: Layers } as const;

/** Paket bölümleri: sitede sekme, panelde seçim. */
export const PACKAGE_CATEGORIES = [
  { key: "bot", label: "Discord Botu" },
  { key: "site", label: "Web Sitesi" },
  { key: "tam", label: "Bot + Site" },
] as const;
export type PackageCategory = (typeof PACKAGE_CATEGORIES)[number]["key"];
export type PackageIcon = keyof typeof PACKAGE_ICONS;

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

/** Shown until the API answers, and whenever it can't be reached. */
export const DEFAULT_PACKAGES: SitePackage[] = [
  { key: "baslangic", category: "bot", icon: "gift", badge: "Ücretsiz", name: "Başlangıç (Topluluk)", price: "0", period: "", color: "#10B981", highlight: false, isVisible: true,
    description: "Discord topluluğunuza profesyonel bir ilk adım. Temel komutlar ve hazır modüller.",
    features: ["En az 30-35 üye şartı.", "Duyuru kanalında duyurma zorunluluğu", "Temel komutlar & karşılama", "3 + 1 modül hakkı", "7/24 Göktürk Labs VDS", "'By Göktürk Labs' ibaresi zorunlu"],
    orderText: "Merhaba, Göktürk Labs Başlangıç (Ücretsiz) paketini talep etmek istiyorum." },
  { key: "dengeli", category: "bot", icon: "zap", badge: "Fiyat / Performans", name: "Dengeli", price: "50", period: "aylık", color: "#38BDF8", highlight: false, isVisible: true,
    description: "Gelişmiş moderasyon, loglama ve 5 modül kapasitesiyle sunucunuzun güvenliği tam kontrol.",
    features: ["Başlangıç paketindeki özellikler", "5 modül tanımlama hakkı", "Gelişmiş moderasyon & log", "Bot ismi & logo özelleştirme", "7/24 Kesintisiz VDS", "'Powered by' bağlantısı"],
    orderText: "Merhaba, Göktürk Labs Dengeli (₺50/ay) paketini satın almak istiyorum." },
  { key: "gelismis", category: "bot", icon: "flame", badge: "En Çok Tercih Edilen", name: "Gelişmiş (Custom)", price: "150", period: "aylık", color: "#7C3AED", highlight: true, isVisible: true,
    description: "Özel ticket motoru, sunucuya özel komutlar ve 7/24 izole VDS barındırma.",
    features: ["Dengeli paketindeki özellikler", "Sınırsız modül hakkı", "Butonlu & kategorili ticket sistemi", "Sunucuya özel terzi usulü komutlar", "Özel bot kodu müşteriyle paylaşılır", "'Powered by' ibaresi kaldırılabilir"],
    orderText: "Merhaba, Göktürk Labs Gelişmiş/Custom (₺150/ay) paketini satın almak istiyorum." },
  { key: "pro", category: "bot", icon: "crown", badge: "Kurumsal Seviye", name: "Pro (Enterprise)", price: "350", period: "aylık", color: "#F59E0B", highlight: false, isVisible: true,
    description: "Şifreli Web Panel, Yetkili Mülakat Masası, HIBP kalkanı ve VIP öncelikli destek.",
    features: ["Şifreli Web Yönetim Paneli (PBKDF2 + HIBP)", "Yetkili Başvuru & Mülakat Motoru", "Sınırsız modül + yüksek VDS kaynağı", "Gelişmiş paketindeki tüm sistemler", "Birebir VIP teknik destek", "Tüm marka ibareleri kaldırılabilir"],
    orderText: "Merhaba, Göktürk Labs Pro/Enterprise (₺350/ay) paketini satın almak istiyorum." },

  // ── Web sitesi (fiyatlar /yonetim'den değiştirilir) ──
  { key: "site-tanitim", category: "site", icon: "layout", badge: "Hızlı Teslim", name: "Tanıtım Sitesi", price: "750", period: "tek sefer", color: "#38BDF8", highlight: false, isVisible: true,
    description: "Sunucun ya da topluluğun için tek sayfalık, hızlı ve mobil uyumlu bir tanıtım sitesi.",
    features: ["Tek sayfa: tanıtım, kurallar, yetkililer, SSS", "Discord'a katıl ve sunucu IP'si kopyalama butonu", "Senin logon ve renklerinle tasarım", "Mobil uyumlu, hızlı açılır", "Ücretsiz adres: siteadin.gokturk.me (çok yakında)", "1 yıl barındırma + SSL dahil", "2 tur düzeltme hakkı"],
    orderText: "Merhaba, Göktürk Labs Tanıtım Sitesi paketini almak istiyorum." },
  { key: "site-topluluk", category: "site", icon: "globe", badge: "En Çok Tercih Edilen", name: "Topluluk Sitesi", price: "1500", period: "tek sefer", color: "#7C3AED", highlight: true, isVisible: true,
    description: "Çok sayfalı sunucu sitesi: canlı sunucu durumu, Discord bilgileri ve duyurular kendiliğinden güncellenir.",
    features: ["Tanıtım Sitesi'ndeki her şey", "Canlı oyuncu sayısı ve sunucu durumu", "Discord üye sayısı ve yetkili listesi bottan otomatik", "Duyuru, güncelleme ve kurallar sayfaları", "Mağaza ve oy sitesi bağlantıları", "Ücretsiz .gokturk.me adresi (çok yakında) ya da kendi alan adın", "1 yıl barındırma + SSL dahil"],
    orderText: "Merhaba, Göktürk Labs Topluluk Sitesi paketini almak istiyorum." },
  { key: "site-ozel", category: "site", icon: "gem", badge: "Teklif Usulü", name: "Özel Web Sitesi", price: "Teklif", period: "", color: "#F59E0B", highlight: false, isVisible: true,
    description: "İşletme, portfolyo ya da mağaza vitrini: sıfırdan tasarlanan, yönetim paneli olan özel site.",
    features: ["İhtiyaca göre sıfırdan tasarım", "İçeriği kendin güncelleyeceğin yönetim paneli", "İletişim formu, harita, galeri", "SEO temel ayarları ve Google kaydı", "KVKK metinleri için altyapı", "Kapsama göre fiyat ve teslim süresi"],
    orderText: "Merhaba, Göktürk Labs'tan özel web sitesi için teklif almak istiyorum." },

  // ── Bot + Site ──
  { key: "tam-topluluk", category: "tam", icon: "layers", badge: "Site Kurulumu Hediye", name: "Topluluk Paketi", price: "120", period: "aylık", color: "#10B981", highlight: false, isVisible: true,
    description: "Dengeli bot ile Tanıtım Sitesi bir arada. Site kurulum ücreti alınmaz.",
    features: ["Dengeli paketindeki bot", "Tanıtım Sitesi (kurulum ücretsiz)", "Barındırma ve SSL dahil", "Bot ve site aynı renk ve logoyla", "En az 6 ay abonelik", "Tek yerden destek"],
    orderText: "Merhaba, Göktürk Labs Topluluk Paketi (bot + site) almak istiyorum." },
  { key: "tam-pro", category: "tam", icon: "crown", badge: "En Kapsamlı", name: "Tam Paket", price: "300", period: "aylık", color: "#7C3AED", highlight: true, isVisible: true,
    description: "Gelişmiş bot ile Topluluk Sitesi birbirine bağlı çalışır: sitedeki canlı veriler doğrudan bottan gelir.",
    features: ["Gelişmiş (Custom) paketindeki bot", "Topluluk Sitesi (kurulum ücretsiz)", "Site ↔ bot canlı veri bağlantısı", "Minecraft sunucu durumu sitede ve Discord'da", "En az 6 ay abonelik", "Öncelikli destek"],
    orderText: "Merhaba, Göktürk Labs Tam Paket (bot + site) almak istiyorum." },
];

/** Panelde henüz bir bölüm için paket kaydı yoksa o bölümün varsayılanları gösterilir. */
function withMissingCategories(list: SitePackage[]): SitePackage[] {
  const have = new Set(list.map((p) => p.category));
  return [...list, ...DEFAULT_PACKAGES.filter((p) => !have.has(p.category))];
}

/** "750" → "₺750", "Teklif" → "Teklif". */
export function formatPrice(price: string): string {
  return /^\d/.test(price.trim()) ? `₺${price}` : price;
}

function normalise(list: unknown): SitePackage[] | null {
  if (!Array.isArray(list) || list.length === 0) return null;
  return list
    .filter((p): p is SitePackage => typeof p?.key === "string" && typeof p?.name === "string")
    .map((p) => ({
      ...p,
      category: PACKAGE_CATEGORIES.some((c) => c.key === p.category) ? p.category : "bot",
      icon: p.icon in PACKAGE_ICONS ? p.icon : "star",
      features: Array.isArray(p.features) ? p.features : [],
    }));
}

/** Visible packages for the public site; falls back to DEFAULT_PACKAGES. */
export function usePackages() {
  const [packages, setPackages] = useState<SitePackage[]>(DEFAULT_PACKAGES);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API}/packages`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const saved = normalise(data?.packages);
        if (saved?.length) setPackages(withMissingCategories(saved).filter((p) => p.isVisible));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  return packages;
}

// ───────────── Admin API ─────────────

export class AdminApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    });
  } catch {
    throw new AdminApiError("Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AdminApiError(data?.error ?? `İstek başarısız (${res.status}).`, res.status);
  return data as T;
}

export const adminApi = {
  login: (password: string) => call<{ token: string; expiresAt: number }>("/admin/session", { method: "POST", body: JSON.stringify({ password }) }),
  list: (token: string) => call<{ packages: SitePackage[] | null }>("/packages", {}, token).then((d) => {
    const saved = normalise(d.packages);
    return saved ? withMissingCategories(saved) : DEFAULT_PACKAGES;
  }),
  save: (token: string, packages: SitePackage[]) =>
    call<{ packages: SitePackage[] }>("/packages", { method: "PUT", body: JSON.stringify({ packages }) }, token).then((d) => normalise(d.packages) ?? []),
};
