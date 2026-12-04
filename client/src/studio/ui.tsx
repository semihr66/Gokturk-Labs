import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { formatPrice, PACKAGE_CATEGORIES, usePackages, type PackageCategory } from "../lib/packages";
import "./studio.css";

export const DM = "https://discord.com/users/937079326149595147";
export const COMMUNITY = "https://dc.gg/gokturklabs";
export const MAIL = "info@gokturklabs.tech";

/** Sayfaya girince bölümün parçaları sırayla belirir (başlık, metin, görsel). Betik çalışmazsa içerik zaten görünür. */
export function useReveal() {
  useEffect(() => {
    document.documentElement.classList.remove("st-nojs");
    const els = Array.from(document.querySelectorAll<HTMLElement>(".st-reveal:not(.is-in)"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -12% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
}

/** Yazıyı kutusunun genişliğine tam oturtur (anıt ad: kenardan kenara, taşmadan). */
export function useFitText<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = "";
      const par = el.parentElement!;
      const cs = getComputedStyle(par);
      const w = par.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const base = parseFloat(getComputedStyle(el).fontSize);
      const need = el.scrollWidth;
      if (need > 0) el.style.fontSize = `${Math.floor(base * (w / need) * 0.995)}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return ref;
}

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
  // Sayfa değişince başa dön; adreste #bölüm varsa oraya git
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) { window.scrollTo(0, 0); return; }
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 120);
    return () => window.clearTimeout(t);
  }, []);
}

const NAV: [string, string][] = [["Hizmetler", "/#hizmetler"], ["Discord Botu", "/discord-bot"], ["Web Sitesi", "/web-sitesi"], ["İletişim", "#iletisim"]];

export function Nav({ action }: { action?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [path] = useLocation();
  return (
    <header className="st-nav">
      <Link href="/" className="st-nav__mark" aria-label="Göktürk Labs ana sayfa">
        <img src="/gokturk-labs-logo.png" alt="" width={36} height={36} />
        <span>Göktürk Labs</span>
      </Link>
      <nav className="st-nav__links" aria-label="Ana menü">
        {NAV.map(([label, href]) => (
          <a key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</a>
        ))}
      </nav>
      {action && <div className="st-nav__action">{action}</div>}
      <button className="st-nav__menu" aria-expanded={open} aria-controls="st-sheet" onClick={() => setOpen(!open)}>{open ? "Kapat" : "Menü"}</button>
      <nav id="st-sheet" className="st-nav__sheet" data-open={open} aria-label="Mobil menü">
        {NAV.map(([label, href]) => <a key={href} href={href} onClick={() => setOpen(false)}>{label}</a>)}
        <a href={DM} target="_blank" rel="noopener noreferrer">Discord'dan yaz</a>
      </nav>
    </header>
  );
}

/** Anıt kahraman: fotoğraf(lar) tam ekran, ad alt kenarda. Birden çok fotoğraf yavaşça birbirine geçer. */
export function Hero({ images, title, titleExtra, runes, say, action, page = false }: {
  images: { src: string; alt: string; position?: string }[];
  title: string; titleExtra?: string; runes?: string; say: ReactNode; action: ReactNode; page?: boolean;
}) {
  const [i, setI] = useState(0);
  const fitRef = useFitText<HTMLHeadingElement>();
  useEffect(() => {
    if (images.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: number | undefined;
    const tick = () => { if (!document.hidden) setI((n) => (n + 1) % images.length); };
    t = window.setInterval(tick, 6200);
    return () => window.clearInterval(t);
  }, [images.length]);
  return (
    <section className="st-hero" aria-label={title}>
      <div className="st-hero__media">
        {images.map((im, n) => (
          <img key={im.src} src={im.src} alt={n === 0 ? im.alt : ""} aria-hidden={n === 0 ? undefined : true}
            className={(n === i ? "is-on is-drift" : "")} style={{ objectPosition: im.position ?? "center" }}
            {...(n === 0 ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} />
        ))}
      </div>
      <div className="st-hero__scrim" />
      <Nav action={action} />
      <div className="st-hero__foot">
        <div className="st-hero__row">
          <p className="st-hero__say">
            {runes && <span className="st-hero__runes" lang="otk" aria-hidden="true">{runes}</span>}
            {say}
          </p>
        </div>
        <h1 ref={fitRef} className={"st-monument" + (page ? " st-monument--page" : "")}>{title}{titleExtra && <span className="st-sr">{titleExtra}</span>}</h1>
      </div>
    </section>
  );
}

// ───────── Paketler ─────────
export function Packages({ categories, title }: { categories: PackageCategory[]; title: string }) {
  const all = usePackages();
  const [cat, setCat] = useState<PackageCategory>(categories[0]!);
  const list = useMemo(() => all.filter((p) => p.category === cat), [all, cat]);
  const [open, setOpen] = useState<string | null>(null);
  const [tos, setTos] = useState<Record<string, boolean>>({});
  const [warn, setWarn] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  useEffect(() => { setOpen((list.find((p) => p.highlight) ?? list[0])?.key ?? null); }, [list]);
  const copy = useCallback((key: string, text: string) => {
    navigator.clipboard?.writeText(text).then(() => { setCopied(key); setTimeout(() => setCopied(null), 2000); });
  }, []);

  return (
    <section id="paketler" className="st-section st-wrap" aria-labelledby="pk-title">
      <div className="st-reveal">
        <h2 id="pk-title" className="st-head" style={{ marginBottom: 24 }}>{title}</h2>
        <p className="st-lead st-muted" style={{ maxWidth: "40ch", marginBottom: 40 }}>
          Bot paketlerinde 7/24 barındırma, site paketlerinde bir yıl barındırma ve SSL dahil. Ödeme Discord'dan, geliştiriciyle konuşularak yapılır.
        </p>
        {categories.length > 1 && (
          <div className="st-pk__tabs" role="tablist" aria-label="Paket türü">
            {categories.map((c) => (
              <button key={c} role="tab" className="st-pk__tab" aria-selected={cat === c} onClick={() => setCat(c)}>
                {PACKAGE_CATEGORIES.find((x) => x.key === c)?.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <ul className="st-pk__list">
        {list.map((p) => {
          const isOpen = open === p.key;
          const numeric = /^\d/.test(p.price.trim());
          return (
            <li key={p.key} className="st-pk__row" data-open={isOpen}>
              <button className="st-pk__btn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.key)}>
                <span>
                  <span className="st-pk__name">{p.name}</span>
                  <span className="st-pk__badge">{p.badge ? `${p.badge} · ` : ""}{p.description}</span>
                </span>
                <span className="st-pk__price">
                  {Number(p.price) === 0 && numeric ? "Ücretsiz" : formatPrice(p.price)}
                  {numeric && Number(p.price) > 0 && p.period && <small>/ {p.period}</small>}
                </span>
              </button>
              {isOpen && (
                <div className="st-pk__body">
                  <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
                  <div className="st-pk__order">
                    <label>
                      <input type="checkbox" checked={!!tos[p.key]} onChange={(e) => { setTos({ ...tos, [p.key]: e.target.checked }); if (e.target.checked) setWarn(null); }} />
                      <span><Link href="/hizmet-sartlari" className="st-link">Hizmet Şartları</Link>'nı ve <Link href="/gizlilik-politikasi" className="st-link">Gizlilik Politikası</Link>'nı okudum.</span>
                    </label>
                    {warn === p.key && <p role="alert" className="st-pk__warn">Önce şartları okuyup kutuyu işaretle.</p>}
                    <div className="st-pk__actions">
                      <a className="st-btn" href={DM} target="_blank" rel="noopener noreferrer" aria-disabled={!tos[p.key]}
                        onClick={(e) => { if (!tos[p.key]) { e.preventDefault(); setWarn(p.key); } }}>
                        Discord'dan sipariş ver
                      </a>
                      <button className="st-btn st-btn--ghost" onClick={() => copy(p.key, p.orderText)}>
                        {copied === p.key ? "Mesaj kopyalandı" : "Sipariş mesajını kopyala"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="st-section st-wrap st-faq" aria-labelledby="faq-title">
      <div className="st-grid st-reveal">
        <h2 id="faq-title" className="st-faq__title" style={{ gridColumn: "1 / -1" }}>{title}</h2>
        <div className="st-faq__list">
          {items.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact({ say }: { say: string }) {
  return (
    <section id="iletisim" className="st-contact" aria-labelledby="contact-title">
      <h2 id="contact-title" className="st-contact__say">{say}</h2>
      <div className="st-contact__actions">
        <a className="st-btn" href={DM} target="_blank" rel="noopener noreferrer">Discord'dan yaz</a>
        <a className="st-btn st-btn--ghost" href={COMMUNITY} target="_blank" rel="noopener noreferrer">Topluluğa katıl</a>
      </div>
      <a className="st-contact__mail" href={`mailto:${MAIL}?subject=${encodeURIComponent("Göktürk Labs · teklif")}`}>{MAIL}</a>
    </section>
  );
}

function FooterName() {
  const ref = useFitText<HTMLDivElement>();
  return <div ref={ref} className="st-footer__name" aria-hidden="true">Göktürk Labs</div>;
}

export function Footer() {
  return (
    <footer className="st-footer">
      <FooterName />
      <div className="st-footer__row">
        <div className="st-footer__places">
          <a href={DM} target="_blank" rel="noopener noreferrer">Discord'dan yaz</a>
          <a href={`mailto:${MAIL}`}>{MAIL}</a>
        </div>
        <div className="st-footer__cols">
          <div><b>Hizmetler</b><Link href="/discord-bot">Discord Botu</Link><Link href="/web-sitesi">Web Sitesi</Link><a href="/web-sitesi#paketler">Bot + Site</a></div>
          <div><b>Atölye</b><a href="/#nasil">Nasıl çalışıyoruz</a><a href="/#hakkinda">Hakkında</a><a href={COMMUNITY} target="_blank" rel="noopener noreferrer">Topluluk</a></div>
          <div><b>Yasal</b><Link href="/gizlilik-politikasi">Gizlilik Politikası</Link><Link href="/hizmet-sartlari">Hizmet Şartları</Link><Link href="/yonetim">Yönetim</Link></div>
        </div>
      </div>
      <div className="st-footer__legal">
        <span>© {new Date().getFullYear()} Göktürk Labs</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Başa dön</a>
      </div>
      <p className="st-footer__credits">
        Fotoğraflar: "Kultigin Monument of Orkhon Inscriptions", Vezirtonyukuk, CC BY-SA 4.0 · "Bilge Tonyukuk – Orkhon Inscriptions" ve "TonyukukInscriptions (9)", Wikimedia Commons, CC BY-SA 4.0 · "Orkhon River Valley", serg_ulixes, CC BY 2.0.
      </p>
    </footer>
  );
}

// ───────── Göktürk harfleri (sadeleştirilmiş, harf harf) ─────────
const BACK = new Set(["a", "ı", "o", "u"]);
const MAP: Record<string, [string, string]> = {
  b: ["𐰉", "𐰋"], d: ["𐰑", "𐰓"], g: ["𐰍", "𐰏"], "ğ": ["𐰍", "𐰏"], k: ["𐰴", "𐰚"], l: ["𐰞", "𐰠"],
  n: ["𐰣", "𐰤"], r: ["𐰺", "𐰼"], s: ["𐰽", "𐰾"], t: ["𐱃", "𐱅"], y: ["𐰖", "𐰘"], v: ["𐰉", "𐰋"], h: ["𐰴", "𐰚"],
  "ç": ["𐰲", "𐰲"], c: ["𐰲", "𐰲"], m: ["𐰢", "𐰢"], p: ["𐰯", "𐰯"], f: ["𐰯", "𐰯"], "ş": ["𐱁", "𐱁"], z: ["𐰔", "𐰔"], j: ["𐰖", "𐰘"],
  a: ["𐰀", "𐰀"], e: ["𐰀", "𐰀"], "ı": ["𐰃", "𐰃"], i: ["𐰃", "𐰃"], o: ["𐰆", "𐰆"], u: ["𐰆", "𐰆"], "ö": ["𐰇", "𐰇"], "ü": ["𐰇", "𐰇"],
};
export function toRunes(text: string): string {
  return text.toLocaleLowerCase("tr").split(/\s+/).filter(Boolean).map((w) => {
    const vowels = Array.from(w).filter((c) => "aeıioöuü".includes(c));
    const back = vowels.length ? BACK.has(vowels[0]!) : true;
    return Array.from(w).map((c) => MAP[c]?.[back ? 0 : 1] ?? "").join("");
  }).filter(Boolean).join("⁚");
}

export function RuneWriter() {
  const [name, setName] = useState("Göktürk");
  const out = toRunes(name);
  return (
    <div className="st-runes">
      <div>
        <h2>Adını Göktürk harfleriyle yaz</h2>
        <p className="st-muted">Sunucunun, işletmenin ya da kendi adın; Orhun yazıtlarındaki harflerle, sağdan sola.</p>
        <label htmlFor="rune-in">Ad</label>
        <input id="rune-in" value={name} maxLength={28} onChange={(e) => setName(e.target.value)} autoComplete="off" />
      </div>
      <div>
        <div className="st-runes__out" lang="otk" aria-live="polite" dir="rtl">{out || " "}</div>
        <p className="st-runes__latin">Harf harf, sadeleştirilmiş çeviri</p>
      </div>
    </div>
  );
}

// ───────── Arayüz parçaları ─────────
export function DiscordTicket() {
  return (
    <div className="ui-dc" data-ui>
      <div className="ui-dc__msg">
        <img className="ui-dc__av" src="/gokturk-labs-logo.png" alt="" />
        <div>
          <div className="ui-dc__who">Göktürk Labs <span className="ui-dc__tag">BOT</span> <span className="ui-dc__time">Bugün 21:14</span></div>
          <div className="ui-dc__embed">
            <b>Destek talebi açıldı</b>
            Ekibimiz birazdan burada olacak. Sorununu kısaca yazabilirsin.
            <div className="ui-dc__fields">
              <div><span>Kategori</span>Satın alma</div>
              <div><span>Talep</span>#0142</div>
            </div>
            <div className="ui-dc__buttons"><span className="is-green">Üstlen</span><span className="is-red">Kapat</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DiscordMc() {
  return (
    <div className="ui-dc" data-ui>
      <div className="ui-dc__msg">
        <img className="ui-dc__av" src="/gokturk-labs-logo.png" alt="" />
        <div>
          <div className="ui-dc__who">Göktürk Labs <span className="ui-dc__tag">BOT</span> <span className="ui-dc__time">Bugün 20:02</span></div>
          <div className="ui-dc__embed" style={{ borderLeftColor: "#3ba55d" }}>
            <b>Minecraft sunucusu açık</b>
            <div className="ui-dc__fields">
              <div><span>Oyuncular</span>42 / 200</div>
              <div><span>TPS</span>19,9</div>
              <div><span>Sürüm</span>Paper 1.21.4</div>
              <div><span>Adres</span>play.sunucun.com</div>
            </div>
          </div>
        </div>
      </div>
      <div className="ui-dc__msg">
        <span className="ui-dc__av" style={{ background: "#7a5c3e" }} />
        <div>
          <div className="ui-dc__who">[Oyun] Kerem <span className="ui-dc__time">20:03</span></div>
          akşam etkinliği kaçta başlıyor?
        </div>
      </div>
    </div>
  );
}

export function useSlowIndex(n: number, ms = 3000) {
  const [i, setI] = useState(0);
  const ref = useRef<number | undefined>(undefined);
  useEffect(() => {
    ref.current = window.setInterval(() => setI((x) => (x + 1) % n), ms);
    return () => window.clearInterval(ref.current);
  }, [n, ms]);
  return i;
}
