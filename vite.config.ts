import fs from "node:fs";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { createServer, defineConfig, type Plugin } from "vite";
import { UPDATED, SITE_URL } from "./client/src/lib/site";
import { ADMIN, jsonLd, NOT_FOUND, PAGES, type PageSeo } from "./client/src/lib/seo";

const root = path.resolve(import.meta.dirname, "client");
const outDir = path.resolve(import.meta.dirname, "dist/public");
const alias = { "@": path.resolve(root, "src") };

const attr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

function pageHtml(base: string, page: PageSeo, body: string): string {
  const swap = (html: string, re: RegExp, value: string) => {
    if (!re.test(html)) throw new Error(`prerender: ${re} bulunamadı`);
    return html.replace(re, (_, a: string, b: string) => a + value + b);
  };
  const title = attr(page.title), description = attr(page.description), url = SITE_URL + page.path;
  let html = swap(base, /(<title>)[^<]*(<\/title>)/, title);
  html = swap(html, /(<meta name="description" content=")[^"]*(")/, description);
  html = swap(html, /(<meta property="og:title" content=")[^"]*(")/, title);
  html = swap(html, /(<meta property="og:description" content=")[^"]*(")/, description);
  html = swap(html, /(<meta property="og:url" content=")[^"]*(")/, url);
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, url);
  if (!page.index) html = swap(html, /(<meta name="robots" content=")[^"]*(")/, "noindex").replace(/\s*<link rel="canonical"[^>]*>/, "");
  const ld = jsonLd(page.path);
  if (ld) html = html.replace("</head>", () => `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n  </head>`);
  return html.replace('<div id="root"></div>', () => body ? `<div id="root"${page.path ? ` data-path="${page.path}"` : ""}>${body}</div>` : '<div id="root"></div>');
}

/** Her sayfayı kendi başlığı ve hazır içeriğiyle ayrı HTML olarak yazar; vercel.json adresleri bu dosyalara bağlar. */
function prerender(): Plugin {
  return {
    name: "gokturk-prerender",
    apply: "build",
    async closeBundle() {
      const base = fs.readFileSync(path.join(outDir, "index.html"), "utf8");
      const server = await createServer({ configFile: false, root, resolve: { alias }, plugins: [react()], server: { middlewareMode: true, hmr: false, ws: false, watch: null }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true, include: [] } });
      try {
        const { render } = (await server.ssrLoadModule("/src/entry-server.tsx")) as { render: (p: string) => string };
        for (const page of PAGES) fs.writeFileSync(path.join(outDir, page.file), pageHtml(base, page, render(page.path)));
        fs.writeFileSync(path.join(outDir, NOT_FOUND.file), pageHtml(base, NOT_FOUND, render("/404")));
        fs.writeFileSync(path.join(outDir, ADMIN.file), pageHtml(base, ADMIN, ""));
        const urls = PAGES.map((p) => `  <url><loc>${SITE_URL}${p.path}</loc><lastmod>${UPDATED.iso}</lastmod></url>`).join("\n");
        fs.writeFileSync(path.join(outDir, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
      } finally {
        await server.close();
      }
    },
  };
}

/** Yerel önizleme canlıdakiyle aynı güvenlik başlıklarını kullansın (https yükseltmesi hariç). */
const vercel = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "vercel.json"), "utf8"));
const headers = { ...vercel.routes[0].headers } as Record<string, string>;
headers["Content-Security-Policy"] = headers["Content-Security-Policy"]!.replace("; upgrade-insecure-requests", "");

/** Yerelde sadece okuma: paketler ve üye sayıları canlı siteden gelir. Yazma istekleri canlıya gitmez. */
const proxy = Object.fromEntries(["/api/packages", "/api/references"].map((p) => [p, {
  target: SITE_URL, changeOrigin: true,
  bypass: (req: { method?: string }, res?: { statusCode: number; end: (s: string) => void }) => {
    if (req.method === "GET" || !res) return undefined;
    res.statusCode = 405; res.end('{"error":"Yerelde kaydetme kapalı"}');
    return false as const;
  },
}]));

export default defineConfig({
  plugins: [react(), prerender()],
  root,
  envDir: import.meta.dirname,
  resolve: { alias },
  build: { outDir, emptyOutDir: true },
  server: { port: 1212, strictPort: true, proxy, fs: { strict: true, deny: ["**/.*"] } },
  preview: { strictPort: true, headers, proxy },
});
