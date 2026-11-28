// Yeni /yonetim şifresi üretir: şifreyi panoya kopyalar, ekrana sadece Vercel'e konacak özeti yazar.
// Kullanım: node scripts/admin-password.mjs
import { randomBytes, randomInt, scryptSync } from "node:crypto";
import { spawnSync } from "node:child_process";

const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#%*_-+?"];
const all = sets.join("");
const chars = sets.map((s) => s[randomInt(s.length)]);
while (chars.length < 20) chars.push(all[randomInt(all.length)]);
for (let i = chars.length - 1; i > 0; i--) { const j = randomInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
const pw = chars.join("");

const salt = randomBytes(16);
const hash = scryptSync(pw, salt, 32);
const copy = process.platform === "win32" ? spawnSync("clip", { input: pw }) : spawnSync("pbcopy", { input: pw });
if (copy.status !== 0) { console.error("Panoya kopyalanamadı; şifre gösterilmedi. Tekrar dene."); process.exit(1); }
console.log(`scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`);
