/* Paketlerin saklandığı yer: Vercel Blob (private), tek JSON dosyası. */
import { get, put } from "@vercel/blob";

const PATH = "site/packages.json";

export const ICONS = ["gift", "zap", "flame", "crown", "star", "rocket", "shield", "server", "sparkles", "gem", "globe", "layout", "layers"] as const;
/** Paketin bölümü: Discord botu, web sitesi ya da ikisi birden. Eski kayıtlarda yoksa "bot" sayılır. */
export const CATEGORIES = ["bot", "site", "tam"] as const;

export type Pkg = {
  key: string;
  category: (typeof CATEGORIES)[number];
  name: string;
  badge: string | null;
  description: string;
  price: string;
  period: string;
  color: string;
  icon: (typeof ICONS)[number];
  features: string[];
  orderText: string;
  highlight: boolean;
  isVisible: boolean;
};

/** Kayıt yoksa null döner; site o zaman kendi varsayılan paketlerini gösterir. */
export async function loadPackages(): Promise<Pkg[] | null> {
  const res = await get(PATH, { access: "private" }).catch(() => null);
  if (!res || res.statusCode !== 200) return null;
  const text = await new Response(res.stream).text();
  try {
    const data = JSON.parse(text);
    return Array.isArray(data?.packages) ? (data.packages as Pkg[]) : null;
  } catch {
    return null;
  }
}

export async function savePackages(packages: Pkg[]): Promise<void> {
  await put(PATH, JSON.stringify({ version: 1, savedAt: new Date().toISOString(), packages }), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

function str(v: unknown, field: string, max: number, min = 0): string {
  if (typeof v !== "string") throw new Error(`${field} metin olmalı`);
  const s = v.trim();
  if (s.length < min) throw new Error(`${field} boş olamaz`);
  if (s.length > max) throw new Error(`${field} en fazla ${max} karakter olabilir`);
  return s;
}

/** Panelden gelen listeyi doğrular; hatalıysa Türkçe mesajla hata fırlatır. */
export function validatePackages(input: unknown): Pkg[] {
  if (!Array.isArray(input)) throw new Error("Paket listesi bulunamadı");
  if (input.length === 0) throw new Error("En az bir paket olmalı");
  if (input.length > 20) throw new Error("En fazla 20 paket olabilir");
  const keys = new Set<string>();
  return input.map((raw, i) => {
    const p = (raw ?? {}) as Record<string, unknown>;
    const n = `${i + 1}. paket`;
    const key = str(p.key, `${n} anahtarı`, 32, 1);
    if (!/^[a-z0-9-]+$/.test(key)) throw new Error(`${n} anahtarı sadece küçük harf, rakam ve tire içerebilir`);
    if (keys.has(key)) throw new Error(`"${key}" anahtarı iki kez kullanılmış`);
    keys.add(key);
    const color = str(p.color, `${n} rengi`, 7, 1);
    if (!/^#[0-9a-fA-F]{6}$/.test(color)) throw new Error(`${n} rengi #RRGGBB biçiminde olmalı`);
    const icon = p.icon;
    if (typeof icon !== "string" || !(ICONS as readonly string[]).includes(icon)) throw new Error(`${n} simgesi geçersiz`);
    if (!Array.isArray(p.features) || p.features.length > 12) throw new Error(`${n} en fazla 12 özellik içerebilir`);
    const features = p.features.map((f, j) => str(f, `${n} ${j + 1}. özellik`, 120)).filter(Boolean);
    const category = p.category == null || p.category === "" ? "bot" : p.category;
    if (typeof category !== "string" || !(CATEGORIES as readonly string[]).includes(category)) throw new Error(`${n} bölümü geçersiz`);
    const badge = p.badge == null || p.badge === "" ? null : str(p.badge, `${n} rozeti`, 40);
    return {
      key,
      category: category as Pkg["category"],
      name: str(p.name, `${n} adı`, 60, 1),
      badge,
      description: str(p.description, `${n} açıklaması`, 300),
      price: str(p.price, `${n} fiyatı`, 12, 1),
      period: str(p.period ?? "", `${n} dönemi`, 20),
      color,
      icon: icon as Pkg["icon"],
      features,
      orderText: str(p.orderText ?? "", `${n} sipariş metni`, 300),
      highlight: p.highlight === true,
      isVisible: p.isVisible !== false,
    };
  });
}
