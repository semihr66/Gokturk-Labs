// Yeni /yonetim şifresi üretir: şifreyi panoya kopyalar, ekrana sadece Vercel'e konacak özeti yazar.
// Kullanım: node scripts/admin-password.mjs            (şifre panoya)
//          node scripts/admin-password.mjs --out <dosya>  (şifre dosyaya)
import { randomBytes, randomInt, scryptSync } from "node:crypto";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const sets = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnopqrstuvwxyz", "23456789", "!@#%*_-+?"];
const all = sets.join("");
const chars = sets.map((s) => s[randomInt(s.length)]);
while (chars.length < 20) chars.push(all[randomInt(all.length)]);
for (let i = chars.length - 1; i > 0; i--) { const j = randomInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
const pw = chars.join("");

const salt = randomBytes(16);
const hash = scryptSync(pw, salt, 32);
const outIdx = process.argv.indexOf("--out");
if (outIdx > 0) {
  const file = process.argv[outIdx + 1];
  if (!file) { console.error("--out için dosya yolu ver."); process.exit(1); }
  writeFileSync(file, pw + "\r\n", { flag: "wx" });
} else {
  const copy = process.platform === "win32" ? spawnSync("clip", { input: pw }) : spawnSync("pbcopy", { input: pw });
  if (copy.status !== 0) { console.error("Panoya kopyalanamadı; şifre gösterilmedi. Tekrar dene."); process.exit(1); }
}
console.log(`scrypt:${salt.toString("base64url")}:${hash.toString("base64url")}`);
