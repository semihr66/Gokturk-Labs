/** Paketleri sitenin kendi API'sinden (/api/packages) okur; yönetim paneli de buradan kaydeder. */
import { useEffect, useState } from "react";
import { DEFAULT_PACKAGES, normalisePackages, type SitePackage } from "./catalog";

export * from "./catalog";

/** Görünür paketler. API yanıt verene kadar ve ulaşılamazsa varsayılanlar. */
export function usePackages(): SitePackage[] {
  const [packages, setPackages] = useState<SitePackage[]>(DEFAULT_PACKAGES);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/packages", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const saved = normalisePackages(data?.packages);
        if (saved) setPackages(saved.filter((p) => p.isVisible !== false));
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, []);
  return packages;
}

// ───────────── Yönetim API'si ─────────────

export class AdminApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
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
  list: (token: string) => call<{ packages: SitePackage[] | null }>("/packages", {}, token).then((d) => normalisePackages(d.packages) ?? DEFAULT_PACKAGES),
  save: (token: string, packages: SitePackage[]) =>
    call<{ packages: SitePackage[] }>("/packages", { method: "PUT", body: JSON.stringify({ packages }) }, token).then((d) => normalisePackages(d.packages) ?? []),
};
