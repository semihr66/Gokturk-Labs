import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Snowflake } from "lucide-react";

/*
 * Kış teması (1 Aralık – 28 Şubat): sayfanın üstünde tıklamayı engellemeyen tek bir canvas.
 *  - Kar yağar; ekranın altında ve kartların üst kenarında birikir.
 *  - Birikmiş kar basılı tutulup sürüklenince kar topu olur, karda yuvarlandıkça büyür.
 *  - Bir top başka bir topun üstüne bırakılınca kardan adama dönüşür.
 * Link, buton ve form alanları her zaman önceliklidir. Sol alttaki düğme temayı kapatır.
 */

const KEY = "gl-kis", HINT_KEY = "gl-kis-ipucu";
const STEP = 6; // kar yüksekliği örnekleme aralığı (px)
const MAX_BALLS = 8, MAX_MEN = 5, NAV_H = 92;

type Flake = { x: number; y: number; r: number; v: number; p: number; a: number };
type Ball = { x: number; y: number; vx: number; vy: number; r: number; rot: number; ground: boolean; dying: number };
type Man = { x: number; y: number; vy: number; body: number; head: number; born: number; blink: number; tilt: number; ground: boolean; dying: number };
type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number };
type Ledge = { el: Element; h: Float32Array; x: number; y: number; w: number; rad: number; on: boolean };
type Grab = { kind: "ball"; o: Ball } | { kind: "man"; o: Man };

const inSeason = () => { const m = new Date().getMonth(); return m === 11 || m <= 1; };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* gizli mod */ } };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const INTERACTIVE = "a,button,input,textarea,select,label,summary,[role=tab],[contenteditable=true]";

export default function WinterScene() {
  const [path] = useLocation();
  const [season] = useState(inSeason);
  const [on, setOn] = useState(() => {
    const saved = read(KEY);
    if (saved) return saved === "acik";
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [hint, setHint] = useState(() => Number(read(HINT_KEY) ?? 0)); // 0: kar topu, 1: kardan adam, 2: bitti
  const active = season && on && !path.startsWith("/yonetim");

  const toggle = () => { write(KEY, on ? "kapali" : "acik"); setOn(!on); };

  if (!season || path.startsWith("/yonetim")) return null;
  return (
    <>
      {active && <SnowCanvas onStep={n => setHint(h => { if (n <= h) return h; write(HINT_KEY, String(n)); return n; })} />}
      {active && hint < 2 && (
        <div style={{ position: "fixed", left: "50%", bottom: 74, transform: "translateX(-50%)", zIndex: 91, pointerEvents: "none", whiteSpace: "nowrap", fontSize: 13, fontWeight: 600, color: "#1E1B4B", background: "rgba(244,247,255,.94)", borderRadius: 99, padding: "7px 15px", boxShadow: "0 6px 24px rgba(0,0,0,.35)" }}>
          {hint === 0 ? "Aşağıdaki karı sürükle, kar topu yap" : "İki topu üst üste koy"}
        </div>
      )}
      <button type="button" onClick={toggle} aria-pressed={on} aria-label={on ? "Kar efektini kapat" : "Kar efektini aç"} title={on ? "Karı kapat" : "Karı aç"}
        style={{ position: "fixed", left: 14, bottom: 14, zIndex: 92, width: 40, height: 40, borderRadius: "50%", display: "grid", placeItems: "center", color: on ? "#fff" : "#94A3B8", background: on ? "#7C3AED" : "#15151B", border: "1px solid rgba(255,255,255,.2)", boxShadow: "0 4px 16px rgba(0,0,0,.4)" }}>
        <Snowflake size={18} />
      </button>
    </>
  );
}

function SnowCanvas({ onStep }: { onStep: (n: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const stepRef = useRef(onStep);
  stepRef.current = onStep;

  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const root = document.documentElement;
    let W = 0, H = 0, raf = 0, last = performance.now(), scanAt = 0, suppressClick = false;
    let ground = new Float32Array(0);
    const flakes: Flake[] = [], balls: Ball[] = [], men: Man[] = [], puffs: Puff[] = [];
    let ledges: Ledge[] = [];
    const mouse = { x: 0, y: 0 };
    let grab: Grab | null = null;
    let from = { x: 0, y: 0 }, tapEl: Element | null = null;

    const newFlake = (top: boolean): Flake => {
      const r = 1 + Math.random() * 2.4;
      return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r, v: 24 + r * 17, p: Math.random() * 6.3, a: 0.35 + Math.random() * 0.5 };
    };

    const resize = () => {
      const oldW = W;
      W = cv.clientWidth; H = cv.clientHeight;
      const d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (oldW !== W) {
        const prev = ground;
        ground = new Float32Array(Math.ceil(W / STEP) + 2);
        // Baştan biraz kar olsun ki hemen oynanabilsin.
        for (let i = 0; i < ground.length; i++) ground[i] = prev[i] ?? 22 + Math.sin(i * 0.13) * 5 + Math.sin(i * 0.047 + 1) * 6;
      }
      const n = Math.round(clamp(W / 13, 36, 120));
      while (flakes.length < n) flakes.push(newFlake(false));
      flakes.length = n;
      for (const o of [...balls, ...men]) o.x = clamp(o.x, 20, W - 20);
    };

    /* Kar tutan kenarlar: sayfadaki yuvarlak köşeli, çerçeveli kartlar ve büyük butonlar. */
    const seen = new WeakMap<Element, { ok: boolean; rad: number }>();
    const scan = () => {
      const old = new Map(ledges.map(l => [l.el, l]));
      const next: Ledge[] = [];
      document.querySelectorAll("section div, section a, main div, main a, footer a").forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.width < 130 || r.height < 46 || r.bottom < 0 || r.top > H * 1.5 || r.width > W - 8) return;
        let c = seen.get(el);
        if (!c) {
          const s = getComputedStyle(el), rad = parseFloat(s.borderTopLeftRadius) || 0;
          const solid = parseFloat(s.borderTopWidth) > 0 || (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent");
          c = { ok: solid && rad >= 8 && rad < 60 && s.position !== "fixed" && !el.closest("[aria-hidden=true],header,nav"), rad };
          seen.set(el, c);
        }
        if (!c.ok) return;
        // İç içe kutularda sadece en dıştaki kar tutar.
        if (next.some(l => l.el.contains(el))) return;
        const n = Math.ceil(r.width / STEP) + 1, prev = old.get(el);
        const h = prev && prev.h.length === n ? prev.h : new Float32Array(n).map((_, i) => 3 + Math.sin(i * 0.4 + r.left) * 1.2);
        next.push({ el, h, x: r.left, y: r.top, w: r.width, rad: c.rad, on: false });
      });
      ledges = next.slice(0, 40);
    };

    const groundTop = (x: number) => {
      const f = clamp(x / STEP, 0, ground.length - 2), i = Math.floor(f);
      return H - (ground[i]! + (ground[i + 1]! - ground[i]!) * (f - i));
    };
    const ledgeH = (l: Ledge, x: number) => l.h[clamp(Math.round((x - l.x) / STEP), 0, l.h.length - 1)]!;

    /* Yarım genişlikteki karı alır, toplanan miktarı (px²) döndürür. */
    const scoop = (h: Float32Array, x: number, half: number, amount: number, floor: number) => {
      let got = 0;
      for (let i = Math.max(0, Math.floor((x - half) / STEP)); i <= Math.min(h.length - 1, Math.ceil((x + half) / STEP)); i++) {
        const t = Math.min(Math.max(0, h[i]! - floor), amount);
        h[i]! -= t; got += t * STEP;
      }
      return got;
    };
    const smooth = (h: Float32Array, k: number) => {
      for (let i = 1; i < h.length - 1; i++) h[i]! += ((h[i - 1]! + h[i + 1]!) / 2 - h[i]!) * k;
    };
    const puff = (x: number, y: number, n: number, s = 1) => {
      for (let i = 0; i < n; i++) {
        const a = Math.PI + Math.random() * Math.PI, v = (30 + Math.random() * 90) * s;
        puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1 + Math.random() * 2.5, life: 1 });
      }
    };
    const headY = (m: Man) => m.y - m.body - m.head * 0.72;

    const makeMan = (low: Ball, top: Ball) => {
      balls.splice(balls.indexOf(low), 1);
      balls.splice(balls.indexOf(top), 1);
      const body = Math.max(low.r, top.r, 24), head = clamp(Math.min(low.r, top.r), body * 0.62, body * 0.82);
      men.push({ x: low.x, y: low.y + low.r - body, vy: -120, body, head, born: performance.now(), blink: 2, tilt: 0, ground: false, dying: 0 });
      if (men.filter(m => !m.dying).length > MAX_MEN) men.find(m => !m.dying)!.dying = 0.01;
      puff(low.x, low.y - low.r, 26, 1.4);
      stepRef.current(2);
    };

    /* ── Tutma ── */
    const hitObject = (x: number, y: number, pad: number): Grab | null => {
      for (let i = men.length - 1; i >= 0; i--) {
        const m = men[i]!;
        if (!m.dying && (Math.hypot(x - m.x, y - m.y) < m.body + pad || Math.hypot(x - m.x, y - headY(m)) < m.head + pad)) return { kind: "man", o: m };
      }
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i]!;
        if (!b.dying && Math.hypot(x - b.x, y - b.y) < b.r + pad) return { kind: "ball", o: b };
      }
      return null;
    };
    const hitSnow = (x: number, y: number) =>
      (y > groundTop(x) - 6 && H - groundTop(x) > 5) ||
      ledges.some(l => l.on && x > l.x + 6 && x < l.x + l.w - 6 && y > l.y - ledgeH(l, x) - 7 && y < l.y + 7);

    const start = (x: number, y: number, target: EventTarget | null, pad: number) => {
      mouse.x = x; mouse.y = y;
      const o = hitObject(x, y, pad);
      if (o) { grab = o; return true; }
      if (target instanceof Element && target.closest(INTERACTIVE)) return false;
      if (!hitSnow(x, y)) return false;
      const alive = balls.filter(b => !b.dying);
      if (alive.length >= MAX_BALLS) alive[0]!.dying = 0.01;
      const b: Ball = { x, y: y - 4, vx: 0, vy: 0, r: 8, rot: 0, ground: false, dying: 0 };
      balls.push(b);
      grab = { kind: "ball", o: b };
      puff(x, y, 6);
      return true;
    };
    const release = () => {
      if (!grab) return;
      const g = grab;
      grab = null;
      root.classList.remove("kar-tutuyor");
      if (g.kind === "ball") {
        g.o.vx = clamp(g.o.vx, -700, 700); g.o.vy = clamp(g.o.vy, -700, 500);
        if (g.o.r >= 14) stepRef.current(1);
      } else g.o.vy = 0;
    };

    const onDown = (e: PointerEvent) => {
      suppressClick = false;
      if (e.pointerType === "touch" || e.button !== 0) return;
      if (start(e.clientX, e.clientY, e.target, 2)) { from = { x: e.clientX, y: e.clientY }; e.preventDefault(); e.stopPropagation(); root.classList.add("kar-tutuyor"); }
    };
    const onMouseDown = (e: MouseEvent) => { if (grab) e.preventDefault(); }; // metin seçimini önler
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.x = e.clientX; mouse.y = e.clientY;
      // Sadece sürüklenince tıklamayı yut; topun arkasındaki linke tıklamak çalışmaya devam eder.
      if (grab && Math.hypot(mouse.x - from.x, mouse.y - from.y) > 5) suppressClick = true;
      if (!grab) {
        const free = !(e.target instanceof Element && e.target.closest(INTERACTIVE));
        root.classList.toggle("kar-tutulur", !!hitObject(mouse.x, mouse.y, 2) || (free && hitSnow(mouse.x, mouse.y)));
      }
    };
    const onClick = (e: MouseEvent) => { if (suppressClick) { suppressClick = false; e.preventDefault(); e.stopPropagation(); } };

    /* Dokunmada: top/kardan adam hemen tutulur; karda yatay hareket top yapar, dikey hareket sayfayı kaydırır. */
    let touch: { x: number; y: number; t: EventTarget | null } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]!;
      touch = null; tapEl = null;
      if (e.touches.length > 1) { release(); return; }
      if (hitObject(t.clientX, t.clientY, 8)) {
        start(t.clientX, t.clientY, e.target, 8); e.preventDefault();
        from = { x: t.clientX, y: t.clientY };
        tapEl = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      }
      else if (hitSnow(t.clientX, t.clientY)) touch = { x: t.clientX, y: t.clientY, t: e.target };
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]!;
      if (touch) {
        const dx = Math.abs(t.clientX - touch.x), dy = Math.abs(t.clientY - touch.y);
        if (dx + dy < 4) return;
        if (dx > dy && e.cancelable) start(touch.x, touch.y, touch.t, 0);
        touch = null;
      }
      if (Math.hypot(t.clientX - from.x, t.clientY - from.y) > 8) tapEl = null;
      if (grab) { mouse.x = t.clientX; mouse.y = t.clientY; if (e.cancelable) e.preventDefault(); }
    };
    const onTouchEnd = (e: TouchEvent) => {
      const el = tapEl;
      touch = null; tapEl = null; release();
      if (el instanceof HTMLElement && e.type === "touchend") el.click();
    };

    /* ── Fizik ── */
    const roll = (b: Ball, dx: number) => {
      b.rot += dx / b.r;
      const max = Math.min(48, W * 0.12), moved = Math.min(Math.abs(dx), 40);
      if (moved < 0.3) return;
      let got = 0;
      if (b.y + b.r > groundTop(b.x) - 4) got += scoop(ground, b.x, b.r * 0.8, moved * 0.12, 4);
      for (const l of ledges) {
        if (l.on && b.x > l.x && b.x < l.x + l.w && Math.abs(b.y + b.r - l.y) < b.r + 10) got += scoop(l.h, b.x - l.x, b.r, moved * 0.3, 0) * 2;
      }
      if (got > 0 && b.r < max) {
        b.r = Math.min(max, b.r + (got * 1.5) / (6.28 * b.r));
        if (Math.random() < 0.3) puff(b.x, b.y + b.r, 1, 0.6);
      }
    };

    const step = (dt: number, now: number) => {
      const wind = Math.sin(now / 5200) * 16;
      for (const l of ledges) {
        const r = l.el.getBoundingClientRect();
        l.x = r.left; l.y = r.top; l.w = r.width;
        l.on = l.el.isConnected && r.width > 0 && r.top > NAV_H && r.top < H - 20;
        if (!l.on) continue;
        for (let i = 0; i < l.h.length; i++) if (l.h[i]! < 9) l.h[i]! += dt * 0.12;
        smooth(l.h, 0.02);
      }
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        f.y += f.v * dt; f.x += (wind + Math.sin(now / 900 + f.p) * 12) * dt;
        if (f.x < -10) f.x = W + 8; else if (f.x > W + 10) f.x = -8;
        const l = ledges.find(q => q.on && f.x > q.x + 4 && f.x < q.x + q.w - 4 && f.y > q.y - 3 && f.y < q.y + 5);
        // Kart kenarına denk gelen tanelerin bir kısmı orada kalır, kalanı arkadan geçer gibi devam eder.
        if (l && Math.random() < 0.4) {
          const k = clamp(Math.round((f.x - l.x) / STEP), 0, l.h.length - 1);
          if (l.h[k]! < 13) l.h[k]! += f.r * 0.9;
          flakes[i] = newFlake(true);
        } else if (f.y > groundTop(f.x)) {
          const k = clamp(Math.round(f.x / STEP), 0, ground.length - 1);
          if (ground[k]! < 46) for (let j = -2; j <= 2; j++) if (ground[k + j] !== undefined) ground[k + j]! += f.r * (0.7 - Math.abs(j) * 0.2);
          flakes[i] = newFlake(true);
        }
      }
      // Kazılan yerler zamanla yeniden dolar.
      for (let i = 0; i < ground.length; i++) if (ground[i]! < 20) ground[i]! += dt * 0.7;
      smooth(ground, 0.03);

      if (grab) {
        const o = grab.o, px = o.x, py = o.y, size = grab.kind === "ball" ? grab.o.r : grab.o.body;
        o.x += (clamp(mouse.x, size, W - size) - o.x) * Math.min(1, dt * 22);
        o.y = Math.min(o.y + (mouse.y - o.y) * Math.min(1, dt * 22), groundTop(o.x) - size + 3);
        o.ground = false;
        if (grab.kind === "ball") {
          grab.o.vx = grab.o.vx * 0.6 + ((o.x - px) / dt) * 0.4;
          grab.o.vy = grab.o.vy * 0.6 + ((o.y - py) / dt) * 0.4;
          roll(grab.o, o.x - px);
        } else grab.o.tilt += (clamp((o.x - px) / dt / 1400, -0.4, 0.4) - grab.o.tilt) * 0.2;
      }

      for (const b of [...balls]) {
        if (b.dying) { b.dying += dt; continue; }
        if (grab?.o === b) continue;
        b.vy += 1500 * dt; b.y += b.vy * dt;
        const dx = b.vx * dt;
        b.x += dx;
        if (b.x < b.r || b.x > W - b.r) { b.x = clamp(b.x, b.r, W - b.r); b.vx *= -0.4; }
        // Yerdeki bir topun üstüne indi mi? Kardan adam!
        const low = balls.find(o => o !== b && !o.dying && grab?.o !== o && o.ground && b.y < o.y - o.r * 0.35 && Math.abs(b.x - o.x) < (o.r + b.r) * 0.6 && Math.hypot(b.x - o.x, b.y - o.y) < o.r + b.r);
        if (low && b.vy > 0) { makeMan(low, b); break; }
        const floor = groundTop(b.x) - b.r + 3;
        if (b.y >= floor) {
          if (b.vy > 260) puff(b.x, floor + b.r, 7, 0.8);
          b.y = floor; b.vy = b.vy > 320 ? -b.vy * 0.18 : 0; b.ground = b.vy === 0;
          b.rot += dx / b.r; b.vx *= Math.exp(-dt * 4);
        } else { b.ground = false; b.rot += dx / b.r; }
      }
      // Yan yana duran toplar iç içe girmesin.
      const solid = [...balls.filter(b => b.ground && !b.dying && grab?.o !== b).map(o => ({ o: o as Ball | Man, r: o.r })), ...men.filter(m => m.ground && !m.dying && grab?.o !== m).map(o => ({ o: o as Ball | Man, r: o.body }))];
      for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
        const p = solid[i]!, q = solid[j]!, d = q.o.x - p.o.x, gap = p.r + q.r - Math.abs(d);
        if (gap > 0) { const s = (d < 0 ? -1 : 1) * Math.min(gap, 200 * dt) / 2; p.o.x = clamp(p.o.x - s, p.r, W - p.r); q.o.x = clamp(q.o.x + s, q.r, W - q.r); }
      }
      for (const m of men) {
        if (m.dying) { m.dying += dt; continue; }
        m.blink -= dt; if (m.blink < -0.14) m.blink = 2 + Math.random() * 3;
        if (grab?.o === m) continue;
        m.tilt *= Math.exp(-dt * 7);
        m.vy += 1500 * dt; m.y += m.vy * dt;
        const floor = groundTop(m.x) - m.body + 5;
        if (m.y >= floor) { if (m.vy > 320) puff(m.x, floor + m.body, 10); m.y = floor; m.vy = 0; m.ground = true; } else m.ground = false;
      }
      for (const p of puffs) { p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.7; }
      for (const [a, dead] of [[puffs, (p: Puff) => p.life <= 0], [balls, (b: Ball) => b.dying > 0.8], [men, (m: Man) => m.dying > 0.8]] as [any[], (o: any) => boolean][])
        for (let i = a.length - 1; i >= 0; i--) if (dead(a[i])) a.splice(i, 1);
    };

    /* ── Çizim ── */
    const circle = (x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); };
    const snowball = (x: number, y: number, r: number, rot: number) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.6, "#EDF1FF"); g.addColorStop(1, "#B4C0EA");
      ctx.fillStyle = g; circle(x, y, r); ctx.fill();
      ctx.fillStyle = "rgba(150,166,218,.32)";
      for (const [a, d, s] of [[0.3, 0.55, 0.13], [2.1, 0.62, 0.1], [3.7, 0.45, 0.15], [5.2, 0.66, 0.09]] as const) { circle(x + Math.cos(a + rot) * r * d, y + Math.sin(a + rot) * r * d, r * s); ctx.fill(); }
    };
    const drawMan = (m: Man, now: number) => {
      const { body: B, head: R } = m, held = grab?.o === m, age = (now - m.born) / 1000;
      const pop = age < 0.5 ? 1 + Math.sin(age * 14) * 0.16 * (1 - age * 2) : 1, hy = -B - R * 0.72;
      ctx.save();
      ctx.translate(m.x, m.y + B); ctx.rotate(m.tilt + Math.sin(now / 900 + m.born) * 0.02); ctx.scale(2 - pop, pop); ctx.translate(0, -B);
      ctx.lineCap = "round";
      // Kollar
      const wave = held ? Math.sin(now / 70) * 0.5 : Math.sin(now / 420 + m.born) * 0.16;
      ctx.strokeStyle = "#7A4E2D"; ctx.lineWidth = Math.max(2, B * 0.08);
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(s * B * 0.82, -B * 0.25); ctx.rotate(s * (-0.55 - wave)); ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(s * B * 0.75, 0); ctx.moveTo(s * B * 0.52, 0); ctx.lineTo(s * B * 0.7, -B * 0.2); ctx.stroke(); ctx.restore();
      }
      snowball(0, 0, B, 0.4);
      ctx.fillStyle = "#2A2640";
      for (const y of [-0.12, 0.24]) { circle(0, y * B, B * 0.075); ctx.fill(); }
      snowball(0, hy, R, 2);
      // Atkı
      ctx.fillStyle = "#6D28D9"; ctx.beginPath(); ctx.roundRect(R * 0.22, hy + R * 0.72, R * 0.36, R * 0.95, R * 0.12); ctx.fill();
      ctx.fillStyle = "#7C3AED"; ctx.beginPath(); ctx.roundRect(-R * 0.82, hy + R * 0.62, R * 1.64, R * 0.36, R * 0.18); ctx.fill();
      // Bere
      ctx.beginPath(); ctx.arc(0, hy - R * 0.42, R * 0.8, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#EDE9FE"; ctx.beginPath(); ctx.roundRect(-R * 0.92, hy - R * 0.58, R * 1.84, R * 0.28, R * 0.14); ctx.fill();
      circle(0, hy - R * 1.24, R * 0.22); ctx.fill();
      // Gözler: imleci takip eder, kırpar
      const a = Math.atan2(mouse.y - (m.y + hy), mouse.x - m.x), look = R * 0.05, open = m.blink < 0 ? 0.12 : 1;
      for (const s of [-1, 1]) {
        const ex = s * R * 0.36 + Math.cos(a) * look, ey = hy + R * 0.02 + Math.sin(a) * look;
        ctx.fillStyle = "#1B1830"; ctx.beginPath(); ctx.ellipse(ex, ey, R * 0.15, R * 0.19 * open, 0, 0, 6.2832); ctx.fill();
        if (open === 1) { ctx.fillStyle = "#fff"; circle(ex + R * 0.05, ey - R * 0.07, R * 0.06); ctx.fill(); }
        ctx.fillStyle = "rgba(244,114,182,.45)"; ctx.beginPath(); ctx.ellipse(s * R * 0.6, hy + R * 0.32, R * 0.14, R * 0.09, 0, 0, 6.2832); ctx.fill();
      }
      // Ağız ve havuç burun
      ctx.strokeStyle = "#1B1830"; ctx.fillStyle = "#1B1830"; ctx.lineWidth = Math.max(1.4, R * 0.06); ctx.beginPath();
      if (held) { ctx.ellipse(0, hy + R * 0.5, R * 0.09, R * 0.11, 0, 0, 6.2832); ctx.fill(); } else { ctx.arc(0, hy + R * 0.32, R * 0.22, 0.35, Math.PI - 0.35); ctx.stroke(); }
      ctx.fillStyle = "#FB923C"; ctx.beginPath(); ctx.moveTo(-R * 0.06, hy + R * 0.12); ctx.lineTo(R * 0.4, hy + R * 0.24); ctx.lineTo(-R * 0.05, hy + R * 0.32); ctx.closePath(); ctx.fill();
      ctx.restore();
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fff";
      for (const f of flakes) { ctx.globalAlpha = f.a; circle(f.x, f.y, f.r); ctx.fill(); }
      ctx.globalAlpha = 1;
      for (const l of ledges) {
        if (!l.on) continue;
        const inset = l.rad * 0.35, x0 = l.x + inset, x1 = l.x + l.w - inset, base = l.y + 2;
        ctx.globalAlpha = clamp((l.y - NAV_H) / 30, 0, 1);
        ctx.fillStyle = "#EEF2FF"; ctx.beginPath(); ctx.moveTo(x0, base + 1);
        for (let x = x0; x <= x1; x += STEP) ctx.lineTo(x, base - ledgeH(l, x) * Math.sqrt(clamp(Math.min(x - x0, x1 - x) / 14, 0, 1)));
        ctx.lineTo(x1, base + 1); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 1;
      const snow = () => {
        const g = ctx.createLinearGradient(0, H - 50, 0, H);
        g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#C3CEF5");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H);
        for (let i = 0; i < ground.length; i++) ctx.lineTo(i * STEP, H - ground[i]!);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      };
      snow();
      for (const m of men) { ctx.globalAlpha = m.dying ? clamp(1 - m.dying / 0.8, 0, 1) : 1; drawMan(m, now); }
      for (const b of balls) { ctx.globalAlpha = b.dying ? clamp(1 - b.dying / 0.8, 0, 1) : 1; snowball(b.x, b.y, b.r, b.rot); }
      ctx.fillStyle = "#fff";
      for (const p of puffs) { ctx.globalAlpha = clamp(p.life, 0, 1); circle(p.x, p.y, p.r); ctx.fill(); }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = clamp((now - last) / 1000, 0.001, 0.034);
      last = now;
      if (now > scanAt) { scan(); scanAt = now + 700; }
      step(dt, now); draw(now);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("mousedown", onMouseDown, true);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    window.addEventListener("click", onClick, true);
    window.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchEnd);
    // Sayfanın en altındaki yazılar karın altında kalmasın.
    const pad = document.body.style.paddingBottom;
    document.body.style.paddingBottom = "56px";
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("mousedown", onMouseDown, true);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      root.classList.remove("kar-tutulur", "kar-tutuyor");
      document.body.style.paddingBottom = pad;
    };
  }, []);

  return (
    <>
      <canvas ref={ref} aria-hidden="true" style={{ position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 90, pointerEvents: "none" }} />
      <style>{".kar-tutulur, .kar-tutulur * { cursor: grab !important } .kar-tutuyor, .kar-tutuyor * { cursor: grabbing !important; user-select: none !important }"}</style>
    </>
  );
}
