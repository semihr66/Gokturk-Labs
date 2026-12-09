/* GET /api/references -> Göktürk botu kullanan müşteri sunucuları (referanslar).
   Sunucu adı, ikonu ve üye sayısı Discord'un herkese açık davet bilgisinden canlı okunur; 10 dk önbelleklenir.
   Davet süresi dolar ya da kaldırılırsa o sunucu listede sadece sabit bilgileriyle görünür. */

type Ref = { key: string; invite: string; fallbackName: string; kind: string; modules: string[] };

const REFS: Ref[] = [
  { key: "mydramc", invite: "K8KecHTx9", fallbackName: "MydraMC", kind: "Minecraft sunucusu",
    modules: ["Moderasyon", "Ticket", "Yetkili başvuru", "Sunucu koruma", "Çekiliş"] },
  { key: "saturnmc", invite: "vvTjg3JssC", fallbackName: "SatürnMC", kind: "Minecraft sunucusu",
    modules: ["Ticket", "Yetkili başvuru"] },
  { key: "358", invite: "358", fallbackName: "#358", kind: "Topluluk sunucusu",
    modules: ["Kayıt", "Moderasyon", "Sunucu koruma", "Müzik", "Yapay zekâ", "Oyunlar"] },
];

type Out = { key: string; name: string; kind: string; modules: string[]; invite: string; icon: string | null; members: number | null; online: number | null };

async function load(ref: Ref): Promise<Out> {
  const base: Out = { key: ref.key, name: ref.fallbackName, kind: ref.kind, modules: ref.modules, invite: `https://discord.gg/${ref.invite}`, icon: null, members: null, online: null };
  try {
    const r = await fetch(`https://discord.com/api/v10/invites/${ref.invite}?with_counts=true`, { signal: AbortSignal.timeout(5000) });
    if (!r.ok) return base;
    const d = await r.json() as { guild?: { id: string; icon: string | null }; approximate_member_count?: number; approximate_presence_count?: number };
    const g = d.guild;
    return {
      ...base,
      icon: g?.icon && /^[a-f0-9_]+$/i.test(g.icon) && /^\d+$/.test(g.id) ? `https://cdn.discordapp.com/icons/${g.id}/${g.icon}.png?size=128` : null,
      members: typeof d.approximate_member_count === "number" ? d.approximate_member_count : null,
      online: typeof d.approximate_presence_count === "number" ? d.approximate_presence_count : null,
    };
  } catch {
    return base;
  }
}

export async function GET(): Promise<Response> {
  const references = await Promise.all(REFS.map(load));
  return new Response(JSON.stringify({ references }), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=600, stale-while-revalidate=3600",
    },
  });
}
