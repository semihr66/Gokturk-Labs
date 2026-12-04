import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { formatPrice, PACKAGE_CATEGORIES, usePackages, type PackageCategory } from "../lib/packages";
import "./studio.css";

export const DM = "https://discord.com/users/937079326149595147";
export const COMMUNITY = "https://dc.gg/gokturklabs";
export const MAIL = "info@gokturklabs.tech";
/** Telefon ve WhatsApp: doldurulunca sitede görünür (ör. "+90 5xx xxx xx xx"). Boşken gizli. */
export const PHONE: string = "";
export const WHATSAPP: string = ""; // yalnız rakam, ülke koduyla: "905xxxxxxxxx"

/** Bölümün parçaları sırayla belirir. Betik yoksa içerik zaten görünür. */
export function useReveal() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".st-reveal:not(.is-in)"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("is-in")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  });
}

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) { window.scrollTo(0, 0); return; }
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 150);
    return () => window.clearTimeout(t);
  }, []);
}

/** Yazıyı kutusunun içerik genişliğine oturtur. */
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
      if (el.scrollWidth > 0) el.style.fontSize = `${Math.floor(base * (w / el.scrollWidth) * 0.995)}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  return ref;
}

const NAV: [string, string][] = [["Discord Botu", "/discord-bot"], ["Web Sitesi", "/web-sitesi"]];

type Pic = { src: string; alt: string; position?: string };

/** Kahraman: iki fotoğraf üst üste; ekranın ortasından geçen ray (başlık, cümle, menü) yukarı çıkıp üst çubuğa dönüşür. */
export function Hero({ pics, title, tag, say, caption, runes }: {
  pics: [Pic, Pic]; title: string; tag?: string; say: string; caption?: ReactNode; runes?: string;
}) {
  const [open, setOpen] = useState(false);
  const [path] = useLocation();
  const rail = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = () => rail.current?.classList.toggle("is-docked", window.scrollY > window.innerHeight * 2 - 90);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <>
      <div className="st-hero__pics">
        <div className="st-hero__pic st-hero__pic--a">
          <img src={pics[0].src} alt={pics[0].alt} style={{ objectPosition: pics[0].position }} fetchPriority="high" />
        </div>
        <div className="st-hero__pic st-hero__pic--b">
          <img src={pics[1].src} alt={pics[1].alt} style={{ objectPosition: pics[1].position }} loading="lazy" />
          {caption && (
            <p className="st-hero__cap">
              {runes && <span className="st-runes" lang="otk" dir="rtl" aria-hidden="true">{runes}</span>}
              {caption}
            </p>
          )}
        </div>
        <div className="st-hero__mobile">
          <p>{say}</p>
          <a className="st-btn" href="#iletisim">Teklif al</a>
        </div>
      </div>
      <div className="st-hero__spacer" />
      <header ref={rail} className="st-rail">
        <h1>
          <Link href="/" aria-label="Göktürk Labs ana sayfa"><img src="/gokturk-labs-logo.png" alt="" width={34} height={34} /></Link>
          {title}{tag && <small>{tag}</small>}
        </h1>
        <p className="st-rail__say">{say}</p>
        <nav className="st-rail__end" aria-label="Ana menü">
          {NAV.map(([l, h]) => <Link key={h} href={h} aria-current={path === h ? "page" : undefined}>{l}</Link>)}
          <a className="st-btn" href="#iletisim">Teklif al</a>
        </nav>
        <button className="st-rail__menu" aria-expanded={open} aria-controls="st-sheet" onClick={() => setOpen(!open)}>{open ? "Kapat" : "Menü"}</button>
      </header>
      <nav id="st-sheet" className="st-sheet" data-open={open} aria-label="Mobil menü">
        <Link href="/" onClick={() => setOpen(false)}>Ana sayfa</Link>
        {NAV.map(([l, h]) => <Link key={h} href={h} onClick={() => setOpen(false)}>{l}</Link>)}
        <a href="#iletisim" onClick={() => setOpen(false)}>Teklif al</a>
      </nav>
      <div className="st-hero__after" />
    </>
  );
}

// ───────── Paketler ─────────
export function Packages({ categories, title, intro }: { categories: PackageCategory[]; title: string; intro: string }) {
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
      <div className="st-pk__head st-reveal">
        <h2 id="pk-title">{title}</h2>
        <p>{intro}</p>
      </div>
      {categories.length > 1 && (
        <div className="st-pk__tabs" role="tablist" aria-label="Paket türü">
          {categories.map((c) => (
            <button key={c} role="tab" className="st-pk__tab" aria-selected={cat === c} onClick={() => setCat(c)}>
              {PACKAGE_CATEGORIES.find((x) => x.key === c)?.label}
            </button>
          ))}
        </div>
      )}
      <ul className="st-pk__list">
        {list.map((p) => {
          const isOpen = open === p.key;
          const numeric = /^\d/.test(p.price.trim());
          const isBot = p.category !== "site";
          const mail = `mailto:${MAIL}?subject=${encodeURIComponent(`Göktürk Labs · ${p.name}`)}&body=${encodeURIComponent(p.orderText + "\n\nAdım:\nTelefonum:\n")}`;
          return (
            <li key={p.key} className="st-pk__row" data-open={isOpen}>
              <button className="st-pk__btn" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : p.key)}>
                <span>
                  <span className="st-pk__name">{p.name}</span>
                  <span className="st-pk__desc">{p.badge ? `${p.badge}. ` : ""}{p.description}</span>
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
                      <a className="st-btn" href={isBot ? DM : mail} target={isBot ? "_blank" : undefined} rel="noopener noreferrer" aria-disabled={!tos[p.key]}
                        onClick={(e) => { if (!tos[p.key]) { e.preventDefault(); setWarn(p.key); } }}>
                        {isBot ? "Discord'dan sipariş ver" : "E-postayla sipariş ver"}
                      </a>
                      {isBot
                        ? <a className="st-btn st-btn--quiet" href={mail}>E-postayla yaz</a>
                        : <a className="st-btn st-btn--quiet" href="#iletisim">Formla sor</a>}
                      <button className="st-btn st-btn--quiet" onClick={() => copy(p.key, p.orderText)}>{copied === p.key ? "Kopyalandı" : "Mesajı kopyala"}</button>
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

export function FaqTable({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="st-section st-wrap" aria-labelledby="faq-title">
      <div className="st-faq__row st-faq__row--head st-reveal"><h2 id="faq-title" className="st-faq__q">{title}</h2></div>
      {items.map((f) => (
        <div key={f.q} className="st-faq__row st-reveal">
          <h3 className="st-faq__q">{f.q}</h3>
          <p className="st-faq__a">{f.a}</p>
        </div>
      ))}
    </section>
  );
}

/** Tengri göğü: Yedigen (Büyükayı) ve Demir Kazık (Kutup Yıldızı). Kodla çizilmiş. */
export function Sky() {
  const big: [number, number][] = [[60, 300], [140, 290], [210, 318], [285, 330], [300, 400], [395, 410], [402, 338]];
  const little: [number, number][] = [[470, 60], [430, 120], [400, 170], [380, 220], [430, 240], [470, 210], [450, 160]];
  const dust = useMemo(() => Array.from({ length: 70 }, (_, i) => [((i * 97) % 560) + 10, ((i * 53) % 470) + 10, 0.6 + ((i * 7) % 10) / 10] as [number, number, number]), []);
  const line = (pts: [number, number][]) => "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <svg className="st-sky" viewBox="0 0 580 490" role="img" aria-label="Yedigen ve Demir Kazık yıldızları">
      {dust.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} opacity={0.35} />)}
      <path d={line(big)} />
      <path d={line(little)} />
      {big.map(([x, y]) => <circle key={`b${x}`} cx={x} cy={y} r={4} />)}
      {little.slice(1).map(([x, y]) => <circle key={`l${x}${y}`} cx={x} cy={y} r={3} />)}
      <circle className="is-gold" cx={470} cy={60} r={7} />
    </svg>
  );
}

export function Contact({ prompt, sub }: { prompt: string; sub: string }) {
  const [name, setName] = useState("");
  const [reach, setReach] = useState("");
  const [msg, setMsg] = useState("");
  const send = (e: FormEvent) => {
    e.preventDefault();
    const body = `${msg}\n\nAd: ${name}\nUlaşım: ${reach}\n`;
    window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent("Göktürk Labs · teklif isteği")}&body=${encodeURIComponent(body)}`;
  };
  return (
    <section id="iletisim" className="st-contact st-wrap st-grid" aria-labelledby="contact-title">
      <div className="st-contact__col st-reveal">
        <h2 id="contact-title" className="st-contact__prompt">{prompt}</h2>
        <p className="st-contact__sub">{sub}</p>
        <form className="st-form" onSubmit={send}>
          <div className="st-form__row">
            <input aria-label="Adın" placeholder="Adın" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            <input aria-label="Telefonun ya da e-postan" placeholder="Telefon ya da e-posta" value={reach} onChange={(e) => setReach(e.target.value)} required />
          </div>
          <div className="st-form__field">
            <textarea aria-label="Ne istiyorsun?" placeholder="Örn. Kafemiz için menülü bir site istiyoruz." value={msg} onChange={(e) => setMsg(e.target.value)} required />
            <button className="st-form__send" type="submit" aria-label="Gönder">→</button>
          </div>
          <p className="st-form__hint">E-posta uygulaman açılır, mesaj hazır gelir. Genellikle 24 saat içinde dönüyoruz.</p>
        </form>
        <div className="st-contact__rows">
          <div><span>E-posta</span><a href={`mailto:${MAIL}`}>{MAIL}</a></div>
          {PHONE && <div><span>Telefon</span><a href={`tel:${PHONE.replace(/\s/g, "")}`}>{PHONE}</a></div>}
          {WHATSAPP && <div><span>WhatsApp</span><a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">Mesaj gönder</a></div>}
          <div><span>Discord</span><a href={DM} target="_blank" rel="noopener noreferrer">Bot siparişleri için doğrudan yaz</a></div>
        </div>
      </div>
      <figure className="st-contact__sky st-reveal">
        <Sky />
        <figcaption>Yedigen ve Demir Kazık: eski Türklerin Büyükayı'ya ve Kutup Yıldızı'na verdiği adlar. Yol bulmak için bunlara bakılırdı.</figcaption>
      </figure>
    </section>
  );
}

function FooterName() {
  const ref = useFitText<HTMLDivElement>();
  return <div ref={ref} className="st-footer__name st-display" aria-hidden="true">Göktürk Labs</div>;
}

export function Footer() {
  return (
    <footer className="st-footer">
      <img src="/img/tonyukuk-bozkir.jpg" alt="Moğolistan bozkırında Tonyukuk yazıtının taşları" width={1600} height={1067} loading="lazy" />
      <div className="st-footer__top">
        <nav aria-label="Alt menü">
          <Link href="/discord-bot">Discord Botu</Link>
          <Link href="/web-sitesi">Web Sitesi</Link>
          <Link href="/gizlilik-politikasi">Gizlilik Politikası</Link>
          <Link href="/hizmet-sartlari">Hizmet Şartları</Link>
        </nav>
        <div className="st-footer__contact">
          <a href={`mailto:${MAIL}`}>{MAIL}</a>
          {PHONE && <a href={`tel:${PHONE.replace(/\s/g, "")}`}>{PHONE}</a>}
          <a href={COMMUNITY} target="_blank" rel="noopener noreferrer">Discord topluluğu</a>
        </div>
      </div>
      <div className="st-footer__bottom">
        <FooterName />
        <div className="st-footer__legal">
          <span>© {new Date().getFullYear()} Göktürk Labs · Discord botları ve yazılım</span>
          <span>Fotoğraflar: Vezirtonyukuk ve Wikimedia Commons (CC BY-SA 4.0), serg_ulixes (CC BY 2.0)</span>
        </div>
      </div>
    </footer>
  );
}

// ───────── Göktürk harfleri (sadeleştirilmiş) ─────────
const BACK = new Set(["a", "ı", "o", "u"]);
const MAP: Record<string, [string, string]> = {
  b: ["𐰉", "𐰋"], d: ["𐰑", "𐰓"], g: ["𐰍", "𐰏"], "ğ": ["𐰍", "𐰏"], k: ["𐰴", "𐰚"], l: ["𐰞", "𐰠"],
  n: ["𐰣", "𐰤"], r: ["𐰺", "𐰼"], s: ["𐰽", "𐰾"], t: ["𐱃", "𐱅"], y: ["𐰖", "𐰘"], v: ["𐰉", "𐰋"], h: ["𐰴", "𐰚"],
  "ñ": ["𐰭", "𐰭"], "ç": ["𐰲", "𐰲"], c: ["𐰲", "𐰲"], m: ["𐰢", "𐰢"], p: ["𐰯", "𐰯"], f: ["𐰯", "𐰯"], "ş": ["𐱁", "𐱁"], z: ["𐰔", "𐰔"], j: ["𐰖", "𐰘"],
  a: ["𐰀", "𐰀"], e: ["𐰀", "𐰀"], "ı": ["𐰃", "𐰃"], i: ["𐰃", "𐰃"], o: ["𐰆", "𐰆"], u: ["𐰆", "𐰆"], "ö": ["𐰇", "𐰇"], "ü": ["𐰇", "𐰇"],
};
export function toRunes(text: string): string {
  return text.toLocaleLowerCase("tr").split(/\s+/).filter(Boolean).map((w) => {
    const vowels = Array.from(w).filter((c) => "aeıioöuü".includes(c));
    const back = vowels.length ? BACK.has(vowels[0]!) : true;
    return Array.from(w).map((c) => MAP[c]?.[back ? 0 : 1] ?? "").join("");
  }).filter(Boolean).join("⁚");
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
            <div className="ui-dc__fields"><div><span>Kategori</span>Satın alma</div><div><span>Talep</span>#0142</div></div>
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
              <div><span>Oyuncular</span>42 / 200</div><div><span>TPS</span>19,9</div>
              <div><span>Sürüm</span>Paper 1.21.4</div><div><span>Adres</span>play.sunucun.com</div>
            </div>
          </div>
        </div>
      </div>
      <div className="ui-dc__msg">
        <span className="ui-dc__av" style={{ background: "#7a5c3e" }} />
        <div><div className="ui-dc__who">[Oyun] Kerem <span className="ui-dc__time">20:03</span></div>akşam etkinliği kaçta başlıyor?</div>
      </div>
    </div>
  );
}

export function MailFragment() {
  return (
    <div className="ui-site" data-ui style={{ background: "#f6f7f9", color: "#111827" }}>
      <div className="ui-site__bar" style={{ background: "#e5e7eb" }}>Gelen kutusu<nav><span>info@gokturklabs.tech</span></nav></div>
      <div className="ui-site__body">
        <div style={{ fontWeight: 700, fontSize: 16 }}>Kafemiz için site</div>
        <div style={{ opacity: .7 }}>Gönderen: Ayşe · Bugün 14:20</div>
        <div>Merhaba, Moda'daki kafemiz için menü ve rezervasyon olan bir site istiyoruz. Instagram'ı da bağlayabilir miyiz?</div>
        <div style={{ background: "#fff", padding: 10 }}>
          <div style={{ fontWeight: 700 }}>Göktürk Labs · 14:41</div>
          Selam Ayşe Hanım! Menünüz kaç kalem? Önizlemeyi iki gün içinde gönderebiliriz.
        </div>
      </div>
    </div>
  );
}
