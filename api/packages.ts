/* GET  /api/packages  -> herkese açık: görünür paketler (yönetici oturumuyla: hepsi)
   PUT  /api/packages  -> yönetici: listeyi kaydeder */
import { json, verifyRequest } from "./_lib/auth.js";
import { loadPackages, savePackages, validatePackages } from "./_lib/store.js";

const MAX_BODY = 64 * 1024;

export async function GET(req: Request): Promise<Response> {
  try {
    const all = await loadPackages();
    if (!all) return json({ packages: null });
    return json({ packages: verifyRequest(req) ? all : all.filter((p) => p.isVisible) });
  } catch {
    return json({ error: "Paketler okunamadı" }, 500);
  }
}

export async function PUT(req: Request): Promise<Response> {
  if (!verifyRequest(req)) return json({ error: "Oturum geçersiz veya süresi doldu. Tekrar giriş yap." }, 401);
  const text = await req.text();
  if (text.length > MAX_BODY) return json({ error: "İstek çok büyük" }, 413);
  let packages;
  try {
    packages = validatePackages(JSON.parse(text)?.packages);
  } catch (e) {
    return json({ error: e instanceof SyntaxError ? "Geçersiz istek" : (e as Error).message }, 400);
  }
  try {
    await savePackages(packages);
  } catch {
    return json({ error: "Kaydedilemedi, depolama hatası" }, 500);
  }
  return json({ packages });
}
