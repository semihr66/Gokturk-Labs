/* Yönetici girişi: tek şifre (Vercel ortam değişkeni ADMIN_PASSWORD).
   Oturum anahtarı şifreden türetilir; şifre değişince tüm oturumlar düşer. */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const SESSION_MS = 12 * 60 * 60 * 1000;

function password(): string | null {
  const p = process.env.ADMIN_PASSWORD;
  return p && p.length >= 8 ? p : null;
}

function sessionKey(pw: string): Buffer {
  return createHash("sha256").update(`gokturk-admin-session:${pw}`).digest();
}

function sign(exp: number, pw: string): string {
  return createHmac("sha256", sessionKey(pw)).update(String(exp)).digest("base64url");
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
  return pw !== null && safeEqual(input, pw);
}

export function createSession(): { token: string; expiresAt: number } {
  const pw = password();
  if (!pw) throw new Error("ADMIN_PASSWORD ayarlı değil");
  const expiresAt = Date.now() + SESSION_MS;
  return { token: `${expiresAt}.${sign(expiresAt, pw)}`, expiresAt };
}

export function verifyRequest(req: Request): boolean {
  const pw = password();
  if (!pw) return false;
  const m = /^Bearer (\d{10,16})\.([\w-]{20,})$/.exec(req.headers.get("authorization") ?? "");
  if (!m) return false;
  const exp = Number(m[1]);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  return safeEqual(m[2], sign(exp, pw));
}

/* Kaba kuvvet freni (sunucu örneği başına). Site zaten Cloudflare doğrulamasının arkasında. */
const fails = new Map<string, { n: number; until: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;

export function clientIp(req: Request): string {
  return req.headers.get("cf-connecting-ip") ?? req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "?";
}

export function isLocked(ip: string): boolean {
  const f = fails.get(ip);
  if (!f) return false;
  if (f.until < Date.now()) { fails.delete(ip); return false; }
  return f.n >= MAX_FAILS;
}

export function recordFail(ip: string): void {
  const f = fails.get(ip);
  if (!f || f.until < Date.now()) fails.set(ip, { n: 1, until: Date.now() + WINDOW_MS });
  else f.n++;
}

export function clearFails(ip: string): void {
  fails.delete(ip);
}

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
