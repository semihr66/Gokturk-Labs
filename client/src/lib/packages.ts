/** Site paketleri. Fiyat veya özellik değişikliği için bu listeyi düzenle. */
import { Crown, Flame, Gem, Gift, Rocket, Server, Shield, Sparkles, Star, Zap } from "lucide-react";

export const PACKAGE_ICONS = { gift: Gift, zap: Zap, flame: Flame, crown: Crown, star: Star, rocket: Rocket, shield: Shield, server: Server, sparkles: Sparkles, gem: Gem } as const;
export type PackageIcon = keyof typeof PACKAGE_ICONS;

export type SitePackage = {
  key: string;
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

export const PACKAGES: SitePackage[] = [
  {
    "key": "baslangic",
    "icon": "gift",
    "badge": "Ücretsiz",
    "name": "Başlangıç (Topluluk)",
    "price": "0",
    "period": "",
    "color": "#10B981",
    "highlight": false,
    "isVisible": true,
    "description": "Discord topluluğunuza profesyonel bir ilk adım. Temel komutlar ve hazır modüller.",
    "features": [
      "En az 30-35 üye şartı.",
      "Duyuru kanalında duyurma zorunluluğu",
      "Temel komutlar & karşılama",
      "3 + 1 modül hakkı",
      "7/24 Göktürk Labs VDS",
      "'By Göktürk Labs' ibaresi zorunlu"
    ],
    "orderText": "Merhaba, Göktürk Labs Başlangıç (Ücretsiz) paketini talep etmek istiyorum."
  },
  {
    "key": "dengeli",
    "icon": "zap",
    "badge": "Fiyat / Performans",
    "name": "Dengeli",
    "price": "50",
    "period": "aylık",
    "color": "#38BDF8",
    "highlight": false,
    "isVisible": true,
    "description": "Gelişmiş moderasyon, loglama ve 5 modül kapasitesiyle sunucunuzun güvenliği tam kontrol.",
    "features": [
      "Başlangıç paketindeki özellikler",
      "5 modül tanımlama hakkı",
      "Gelişmiş moderasyon & log",
      "Bot ismi & logo özelleştirme",
      "7/24 Kesintisiz VDS",
      "'Powered by' bağlantısı"
    ],
    "orderText": "Merhaba, Göktürk Labs Dengeli (₺50/ay) paketini satın almak istiyorum."
  },
  {
    "key": "gelismis",
    "icon": "flame",
    "badge": "En Çok Tercih Edilen",
    "name": "Gelişmiş (Custom)",
    "price": "150",
    "period": "aylık",
    "color": "#7C3AED",
    "highlight": true,
    "isVisible": true,
    "description": "Özel ticket motoru, sunucuya özel komutlar ve 7/24 izole VDS barındırma.",
    "features": [
      "Dengeli paketindeki özellikler",
      "Sınırsız modül hakkı",
      "Butonlu & kategorili ticket sistemi",
      "Sunucuya özel terzi usulü komutlar",
      "Özel bot kodu müşteriyle paylaşılır",
      "'Powered by' ibaresi kaldırılabilir"
    ],
    "orderText": "Merhaba, Göktürk Labs Gelişmiş/Custom (₺150/ay) paketini satın almak istiyorum."
  },
  {
    "key": "pro",
    "icon": "crown",
    "badge": "Kurumsal Seviye",
    "name": "Pro (Enterprise)",
    "price": "350",
    "period": "aylık",
    "color": "#F59E0B",
    "highlight": false,
    "isVisible": true,
    "description": "Şifreli Web Panel, Yetkili Mülakat Masası, HIBP kalkanı ve VIP öncelikli destek.",
    "features": [
      "Şifreli Web Yönetim Paneli (PBKDF2 + HIBP)",
      "Yetkili Başvuru & Mülakat Motoru",
      "Sınırsız modül + yüksek VDS kaynağı",
      "Gelişmiş paketindeki tüm sistemler",
      "Birebir VIP teknik destek",
      "Tüm marka ibareleri kaldırılabilir"
    ],
    "orderText": "Merhaba, Göktürk Labs Pro/Enterprise (₺350/ay) paketini satın almak istiyorum."
  }
];
