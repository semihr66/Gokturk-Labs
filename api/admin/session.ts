/* POST /api/admin/session  { password } -> { token, expiresAt } */
import { checkPassword, clearFails, clientKeys, createSession, isConfigured, isLocked, json, recordFail } from "../_lib/auth.js";

export async function POST(req: Request): Promise<Response> {
  if (!isConfigured()) return json({ error: "Yönetici şifresi henüz ayarlanmamış (Vercel: ADMIN_PASSWORD_HASH)." }, 503);
  const keys = clientKeys(req);
  let password = "";
  try {
    const body = JSON.parse((await req.text()).slice(0, 2048));
    if (typeof body?.password === "string") password = body.password;
  } catch {
    return json({ error: "Geçersiz istek" }, 400);
  }
  // Kilit, gövde okunduktan sonra bakılır; aynı anda gönderilen istekler sayacı atlayamaz.
  if (isLocked(keys)) return json({ error: "Çok fazla hatalı deneme. 15 dakika sonra tekrar dene." }, 429);
  if (!checkPassword(password)) {
    recordFail(keys);
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "Şifre hatalı" }, 401);
  }
  clearFails(keys);
  return json(createSession());
}
