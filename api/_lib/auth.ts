/* Yönetici girişi: tek şifre. Vercel'de şifrenin kendisi değil, scrypt özeti durur:
   ADMIN_PASSWORD_HASH = "scrypt:<tuz>:<özet>" (base64url). Üretmek için: node scripts/admin-password.mjs
   Oturum anahtarı bu özetten türetilir; şifre değişince tüm oturumlar düşer. */
import { createHash, createHmac, scryptSync, timingSafeEqual } from "node:crypto";

const SESSION_MS = 12 * 60 * 60 * 1000;

function password(): { salt: Buffer; hash: Buffer; raw: string } | null {
  const raw = process.env.ADMIN_PASSWORD_HASH?.trim();
  const m = raw ? /^scrypt:([\w-]{16,}):([\w-]{40,})$/.exec(raw) : null;
  return m ? { salt: Buffer.from(m[1], "base64url"), hash: Buffer.from(m[2], "base64url"), raw: raw! } : null;
}

function sign(exp: number, pwHash: string): string {
  const key = createHash("sha256").update(`gokturk-admin-session:${pwHash}`).digest();
  return createHmac("sha256", key).update(String(exp)).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const x = createHash("sha256").update(a).digest();
  const y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
}

export function isConfigured(): boolean {
  return password() !== null;
}

export function checkPassword(input: string): boolean {
  const pw = password();
  if (!pw || input.length === 0 || input.length > 256) return false;
  const got = scryptSync(input, pw.salt, pw.hash.length);
  return got.length === pw.hash.length && timingSafeEqual(got, pw.hash);
}

export function createSession(): { token: string; expiresAt: number } {
  const pw = password();
  if (!pw) throw new Error("ADMIN_PASSWORD_HASH ayarlı değil");
  const expiresAt = Date.now() + SESSION_MS;
  return { token: `${expiresAt}.${sign(expiresAt, pw.raw)}`, expiresAt };
}

export function verifyRequest(req: Request): boolean {
  const pw = password();
  if (!pw) return false;
  const m = /^Bearer (\d{10,16})\.([\w-]{20,})$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return false;
  const exp = Number(m[1]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  return safeEqual(m[2], sign(exp, pw.raw));
}

/* Kaba kuvvet freni (sunucu örneği başına). İki sayaç birlikte tutulur:
   - ziyaretçi: cf-connecting-ip. Cloudflare'i atlayıp doğrudan Vercel'e bağlanan biri bunu istediği gibi yazabilir.
   - bağlantı: x-real-ip. Vercel yazar, istemci değiştiremez; Cloudflare adresleri paylaşıldığı için sınırı daha yüksek. */
const fails = new Map<string, { n: number; until: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const MAX_FAILS_CONNECTION = 20;

export function clientKeys(req: Request): string[] {
  const connection = req.headers.get("x-real-ip") ?? "?";
  return [`v:${req.headers.get("cf-connecting-ip") ?? connection}`, `b:${connection}`];
}

export function isLocked(keys: string[]): boolean {
  const now = Date.now();
  fails.forEach((f, k) => { if (f.until < now) fails.delete(k); });
  return keys.some((k) => (fails.get(k)?.n ?? 0) >= (k.startsWith("b:") ? MAX_FAILS_CONNECTION : MAX_FAILS));
}

export function recordFail(keys: string[]): void {
  for (const k of keys) {
    const f = fails.get(k);
    if (f) f.n++;
    else fails.set(k, { n: 1, until: Date.now() + WINDOW_MS });
  }
}

export function clearFails(keys: string[]): void {
  for (const k of keys) fails.delete(k);
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
