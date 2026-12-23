/** Sayfa başlıkları, açıklamaları ve yapısal veri. Hem tarayıcıda hem derlemede (vite.config.ts) kullanılır. */
import { BRAND, DISCORD_INVITE, EMAIL, GITHUB, SITE_URL } from "./site";

export type PageSeo = { path: string; file: string; title: string; description: string; index: boolean };

export const PAGES: PageSeo[] = [
  { path: "/", file: "index.html", index: true, title: "Göktürk Labs: Discord botu ve web sitesi",
    description: "Discord toplulukları ve küçük işletmeler için bot ve web sitesi. Fiyatlar açık, işi yazan kişiyle doğrudan konuşursun." },
  { path: "/discord-bot", file: "discord-bot.html", index: true, title: "Discord botu yaptırma: modüller ve fiyatlar | Göktürk Labs",
    description: "Moderasyon, kayıt, ticket, log ve daha fazlası. Dört paketin farkını tabloda gör, barındırma dahil fiyatını karşılaştır." },
  { path: "/web-sitesi", file: "web-sitesi.html", index: true, title: "İşletme ve topluluk web sitesi yaptırma | Göktürk Labs",
    description: "Restoran, küçük işletme, portfolyo, Minecraft ve Discord toplulukları için web sitesi. Neyin dahil olduğu, süre ve fiyatlar açıkça yazılı." },
  { path: "/hizmet-sartlari", file: "hizmet-sartlari.html", index: true, title: "Hizmet Şartları | Göktürk Labs",
    description: "Göktürk Labs bot ve web sitesi hizmetlerinin kullanım, ödeme, iptal ve sona erme koşulları." },
  { path: "/gizlilik-politikasi", file: "gizlilik-politikasi.html", index: true, title: "Gizlilik Politikası | Göktürk Labs",
    description: "Hangi verilerin neden işlendiği, kimlere aktarıldığı, ne kadar saklandığı ve KVKK kapsamındaki hakların." },
];
export const NOT_FOUND: PageSeo = { path: "", file: "404.html", index: false, title: "Sayfa bulunamadı | Göktürk Labs", description: "Aradığın sayfa yok ya da taşınmış." };
export const ADMIN: PageSeo = { path: "/yonetim", file: "yonetim.html", index: false, title: "Yönetim | Göktürk Labs", description: "Göktürk Labs yönetim girişi." };

const org = {
  "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: BRAND, url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icon-512.png`, email: EMAIL, sameAs: [GITHUB, DISCORD_INVITE],
};
const service = (path: string, name: string, description: string, audience: string) => ({
  "@type": "Service", "@id": `${SITE_URL}${path}#hizmet`, name, description, url: `${SITE_URL}${path}`, areaServed: "TR",
  audience: { "@type": "Audience", audienceType: audience }, provider: { "@id": `${SITE_URL}/#organization` },
});

/** Fiyat bilerek yazılmaz: panelden değişebildiği için eski kalabilir. */
export function jsonLd(path: string): object | null {
  if (path === "/") return { "@context": "https://schema.org", "@graph": [org, { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: BRAND, alternateName: "Gokturk Labs", inLanguage: "tr-TR", publisher: { "@id": org["@id"] } }] };
  if (path === "/discord-bot") return { "@context": "https://schema.org", "@graph": [org, service(path, "Discord botu geliştirme ve barındırma", PAGES[1]!.description, "Discord toplulukları")] };
  if (path === "/web-sitesi") return { "@context": "https://schema.org", "@graph": [org, service(path, "Web sitesi yapımı", PAGES[2]!.description, "Küçük işletmeler ve topluluklar")] };
  return null;
}
