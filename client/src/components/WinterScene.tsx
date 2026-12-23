import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { Snowflake } from "lucide-react";

/*
 * Kış teması (1 Aralık – 28 Şubat): sayfanın üstünde tıklamayı engellemeyen tek bir canvas.
 *  - Kar yağar; ekranın altında ve kartların üst kenarında birikir.
 *  - Birikmiş kar basılı tutulup sürüklenince kar topu olur, karda yuvarlandıkça büyür.
 *  - Bir top başka bir topun üstüne bırakılınca kardan adama dönüşür.
 *  - Yüksekten düşen ya da hızla çarpan toplar parçalanır, parçaların karı düştüğü yere eklenir.
 * Sürprizler: atkı/şapka çeşitleri, nadir altın kardan adam, vurulunca geri kar topu atma,
 * tıklayınca konuşma, üç kardan adamda dans, klavyede "kar" yazınca tipi, tıklanan çam ağaçları.
 * Uzaktan geçen Noel Baba'ya tıklayınca hediye düşer; açılan SSS cevabına ve basılan butondan kar dökülür.
 * Link, buton ve form alanları her zaman önceliklidir. Sol alttaki düğme temayı kapatır.
 */

const KEY = "gl-kis", HINT_KEY = "gl-kis-ipucu";
const STEP = 6; // kar yüksekliği örnekleme aralığı (px)
const MAX_BALLS = 8, MAX_MEN = 5, NAV_H = 70;

type Flake = { x: number; y: number; r: number; v: number; p: number; a: number };
type Ball = { x: number; y: number; vx: number; vy: number; r: number; rot: number; ground: boolean; dying: number };
type Man = { x: number; y: number; vy: number; body: number; head: number; born: number; blink: number; tilt: number; ground: boolean; dying: number; color: readonly [string, string]; hat: number; gold: boolean; hurt: number; toss: number; say: string; sayT: number };
type Puff = { x: number; y: number; vx: number; vy: number; r: number; life: number; note?: string };
type Chunk = { x: number; y: number; vx: number; vy: number; r: number; rot: number; color: string; rest: number };
type Toss = { x: number; y: number; tx: number; ty: number; t: number };
type Splat = { x: number; y: number; life: number; dots: [number, number, number][] };
type Ledge = { el: Element; h: Float32Array; x: number; y: number; w: number; rad: number; on: boolean; hgt: number; base: number; cool: number; docTop: number; shown: boolean; vis: number; pile: Float32Array; pileT: number };
type Drift = { l: Ledge; x: number; y: number; v: number; r: number; p: number };
type Gift = { x: number; y: number; vy: number; color: string; ground: boolean };
type Grab = { kind: "ball"; o: Ball } | { kind: "man"; o: Man };

/* Atkı renkleri: [koyu, açık]. Hepsi kullanılmadan aynı renk tekrar gelmez. */
const SCARVES = [["#1D4ED8", "#3B82F6"], ["#CA8A04", "#FACC15"], ["#6D28D9", "#7C3AED"], ["#B91C1C", "#EF4444"], ["#15803D", "#22C55E"], ["#BE185D", "#EC4899"], ["#0E7490", "#22D3EE"]] as const;
const GOLD = ["#B45309", "#F59E0B"] as const;
const LIGHTS = ["#F87171", "#FACC15", "#4ADE80", "#60A5FA", "#F472B6"];
const WORDS = ["Brrr!", "Hava tam bana göre", "Havucuma dokunma!", "Bana sıcak çay verme", "Kar topu savaşı?", "Klavyede \"kar\" yaz", "Bir arkadaş yapsana"];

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
    let ground = new Float32Array(0), bare = new Float32Array(0);
    const flakes: Flake[] = [], balls: Ball[] = [], men: Man[] = [], puffs: Puff[] = [], chunks: Chunk[] = [], tosses: Toss[] = [], splats: Splat[] = [], drifts: Drift[] = [], gifts: Gift[] = [];
    let sleigh: { x: number; y: number; dir: number; hoho: number; gave: boolean } | null = null, sleighIn = 25;
    let ledges: Ledge[] = [];
    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let bag: (readonly [string, string])[] = [], hatNo = Math.floor(Math.random() * 4), wordNo = Math.floor(Math.random() * WORDS.length);
    let storm = 0, stormT = 0, party = 0, typed = "", treeShake = 0, treeMode = 0, baseFlakes = 60, slow = 0, light = false;
    const born = performance.now();
    const opts = { gold: 0.1 };
    let grab: Grab | null = null;
    let from = { x: 0, y: 0 }, tapEl: Element | null = null;

    const newFlake = (top: boolean): Flake => {
      const r = 1 + Math.random() * 2.4;
      let x = Math.random() * W;
      // Taneler biraz daha çok, karı az kalan yerlere yağar; temizlenen yer önce dolar.
      if (top && ground.length) { const x2 = Math.random() * W; if (ground[Math.floor(x2 / STEP)]! < ground[Math.floor(x / STEP)]!) x = x2; }
      return { x, y: top ? -10 : Math.random() * H, r, v: 24 + r * 17, p: Math.random() * 6.3, a: 0.35 + Math.random() * 0.5 };
    };

    /* Karın doğal yüksekliği: hafif dalgalı. */
    const natural = (i: number) => 22 + Math.sin(i * 0.13) * 5 + Math.sin(i * 0.047 + 1) * 6;

    const resize = () => {
      const oldW = W;
      W = cv.clientWidth; H = cv.clientHeight;
      const d = Math.min(light ? 1 : 2, window.devicePixelRatio || 1);
      cv.width = W * d; cv.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (oldW !== W) {
        const prev = ground;
        ground = new Float32Array(Math.ceil(W / STEP) + 2);
        // Baştan biraz kar olsun ki hemen oynanabilsin.
        for (let i = 0; i < ground.length; i++) ground[i] = prev[i] ?? natural(i);
        bare = new Float32Array(ground.length);
      }
      const n = Math.round(clamp(W / 13, 36, 120) * (light ? 0.55 : 1));
      baseFlakes = n;
      while (flakes.length < n) flakes.push(newFlake(false));
      for (const o of [...balls, ...men]) o.x = clamp(o.x, 20, W - 20);
    };

    /* Kar tutan kenarlar: sayfadaki yuvarlak köşeli, çerçeveli kartlar ve büyük butonlar. */
    const seen = new WeakMap<Element, { ok: boolean; rad: number }>();
    const store = new WeakMap<Element, Ledge>(); // ekrandan çıkan kartların karı burada durur
    const opacityOf = (el: Element) => {
      let o = 1;
      for (let e: Element | null = el; e && e !== document.body && o > 0.05; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
      return o;
    };
    const resample = (h: Float32Array, n: number) => new Float32Array(n).map((_, i) => h[Math.round((i / Math.max(1, n - 1)) * (h.length - 1))]!);
    const scan = () => {
      const next: Ledge[] = [], kept = new Set<Element>();
      document.querySelectorAll("main div, main a, main article, main details, main table, main img, main button").forEach(el => {
        let c = seen.get(el);
        if (c && !c.ok) return;
        const r = el.getBoundingClientRect();
        if (r.width < 130 || r.height < 46 || r.width > W - 8) return;
        if (!c) {
          const s = getComputedStyle(el), rad = parseFloat(s.borderTopLeftRadius) || 0;
          const solid = parseFloat(s.borderTopWidth) > 0 || (s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== "transparent");
          c = { ok: solid && rad >= 8 && rad < 60 && s.position !== "fixed" && !el.closest("[aria-hidden=true],header,nav"), rad };
          seen.set(el, c);
        }
        if (!c.ok) return;
        // İç içe kutularda sadece en dıştaki kar tutar.
        for (let e = el.parentElement; e; e = e.parentElement) if (kept.has(e)) return;
        kept.add(el);
        const n = Math.ceil(r.width / STEP) + 1;
        let l = store.get(el);
        if (!l) {
          // Animasyonla açılan öğe henüz görünmüyorsa karı da bekler; önce öğe, sonra kar gelir.
          const shown = opacityOf(el) > 0.95;
          l = { el, h: new Float32Array(n).map((_, i) => (shown ? 4 + Math.sin(i * 0.4 + r.left) * 1.2 : 0)), x: r.left, y: r.top, w: r.width, rad: c.rad, on: false, hgt: r.height, base: r.height, cool: 0, docTop: 0, shown, vis: shown ? 1 : 0, pile: new Float32Array(n), pileT: 0 };
          store.set(el, l);
        } else if (l.h.length !== n) { l.h = resample(l.h, n); l.pile = resample(l.pile, n); }
        l.docTop = r.top + window.scrollY;
        next.push(l);
      });
      ledges = next;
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
    const smooth = (h: Float32Array, k: number, hold?: Float32Array) => {
      for (let i = 1; i < h.length - 1; i++) h[i]! += ((h[i - 1]! + h[i + 1]!) / 2 - h[i]!) * (hold && hold[i]! > 0 ? 0 : k);
    };
    const puff = (x: number, y: number, n: number, s = 1) => {
      for (let i = 0; i < n; i++) {
        const a = Math.PI + Math.random() * Math.PI, v = (30 + Math.random() * 90) * s;
        puffs.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1 + Math.random() * 2.5, life: 1 });
      }
    };
    const headY = (m: Man) => m.y - m.body - m.head * 0.72;

    /* Düşen karı yere tepecik olarak ekler (alan: px²). */
    const addSnow = (x: number, area: number) => {
      const c = Math.round(x / STEP), peak = area / (STEP * 5);
      for (let j = -5; j <= 5; j++) if (ground[c + j] !== undefined) ground[c + j] = Math.max(ground[c + j]!, Math.min(44, ground[c + j]! + peak * (1 - Math.abs(j) / 6)));
    };
    const shatter = (x: number, y: number, r: number, vx: number, vy: number) => {
      const n = Math.round(clamp(r / 2.6, 5, 16));
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.283, v = 60 + Math.random() * 220;
        chunks.push({ x: x + Math.cos(a) * r * 0.5, y: y + Math.sin(a) * r * 0.5, vx: Math.cos(a) * v + vx * 0.25, vy: Math.sin(a) * v - 120 - Math.min(160, Math.abs(vy) * 0.15), r: r * (0.16 + Math.random() * 0.2), rot: a, color: "", rest: 0 });
      }
      puff(x, y, Math.round(clamp(r * 0.8, 10, 34)), 1.6);
    };
    const breakBall = (b: Ball) => { const i = balls.indexOf(b); if (i >= 0) balls.splice(i, 1); shatter(b.x, b.y, b.r, b.vx, b.vy); };
    const breakMan = (m: Man) => {
      men.splice(men.indexOf(m), 1);
      shatter(m.x, m.y, m.body, 0, m.vy); shatter(m.x, headY(m), m.head, 0, m.vy);
      // Atkı, bere ve havuç ortada kalır, sonra kaybolur.
      for (const [color, k] of [[m.color[1], 0.34], [m.color[0], 0.26], ["#FB923C", 0.16]] as const)
        chunks.push({ x: m.x, y: headY(m), vx: (Math.random() - 0.5) * 320, vy: -260 - Math.random() * 160, r: m.head * k, rot: Math.random() * 6, color, rest: 0 });
    };
    const speak = (m: Man, text: string, t = 2.2) => { m.say = text; m.sayT = t; };
    const hitMan = (m: Man, dir: number) => {
      m.hurt = 0.8; m.tilt = 0.4 * dir;
      if (m.toss <= 0) { m.toss = 1.1; speak(m, "Hey!", 1); }
    };

    const makeMan = (low: Ball, top: Ball) => {
      balls.splice(balls.indexOf(low), 1);
      balls.splice(balls.indexOf(top), 1);
      const body = Math.max(low.r, top.r, 24), head = clamp(Math.min(low.r, top.r), body * 0.62, body * 0.82);
      if (!bag.length) bag = [...SCARVES].sort(() => Math.random() - 0.5);
      const gold = Math.random() < opts.gold;
      const m: Man = { x: low.x, y: low.y + low.r - body, vy: -120, body, head, born: performance.now(), blink: 2, tilt: 0, ground: false, dying: 0, color: gold ? GOLD : bag.pop()!, hat: hatNo++ % 4, gold, hurt: 0, toss: 0, say: "", sayT: 0 };
      men.push(m);
      const alive = men.filter(q => !q.dying), mo = new Date();
      if (alive.length > MAX_MEN) alive[0]!.dying = 0.01;
      if (alive.length >= 3) party = 9;
      if (gold) speak(m, "Altın kardan adam! Çok şanslısın", 4);
      else if (alive.length === 3) speak(m, "Parti başlasın!", 3);
      else if ((mo.getMonth() === 11 && mo.getDate() === 31) || (mo.getMonth() === 0 && mo.getDate() < 3)) speak(m, "Mutlu yıllar!", 3);
      else speak(m, "Merhaba!");
      puff(low.x, low.y - low.r, 26, 1.4);
      stepRef.current(2);
    };

    /* Sağ alttaki çam ağaçları: [merkez x, boy] */
    const trees = (): [number, number][] => (W < 700 ? [[W - 34, 62]] : [[W - 58, 112], [W - 122, 78]]);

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
      ledges.some(l => l.on && l.y > NAV_H && l.vis > 0.5 && x > l.x + 6 && x < l.x + l.w - 6 && y > l.y - ledgeH(l, x) - 7 && y < l.y + 7);

    const start = (x: number, y: number, target: EventTarget | null, pad: number) => {
      mouse.x = x; mouse.y = y; from = { x, y };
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
    /* Sürüklemesiz tıklama / dokunma: hediye, Noel Baba, çam ağacı ve karlı butonlar. */
    const hitGift = (x: number, y: number) => gifts.find(g => Math.abs(x - g.x) < 24 && Math.abs(y - g.y + 4) < 26);
    const hitSleigh = (x: number, y: number) => !!sleigh && Math.abs(x - sleigh.x) < 95 && Math.abs(y - sleigh.y) < 42;
    const tap = (x: number, y: number, target: EventTarget | null) => {
      const g = hitGift(x, y);
      if (g) {
        gifts.splice(gifts.indexOf(g), 1);
        for (let i = 0; i < 26; i++) puffs.push({ x: g.x, y: g.y, vx: (Math.random() - 0.5) * 360, vy: -60 - Math.random() * 260, r: 5 + Math.random() * 5, life: 1.2, note: "✦" });
        const ball = (rad: number, dy: number): Ball => ({ x: clamp(g.x, 40, W - 40), y: groundTop(g.x) - rad - dy, vx: 0, vy: 0, r: rad, rot: 0, ground: false, dying: 0 });
        const low = ball(34, 0), top = ball(26, 50), chance = opts.gold;
        balls.push(low, top);
        opts.gold = Math.max(chance, 0.35); // hediyeden altın çıkma ihtimali daha yüksek
        makeMan(low, top);
        opts.gold = chance;
        return true;
      }
      const link = target instanceof Element ? target.closest(INTERACTIVE) : null;
      if (link) {
        const l = ledges.find(q => q.on && q.el === link);
        if (l) for (let i = 0; i < l.h.length; i++) {
          if (i % 4 === 0 && l.h[i]! > 2) chunks.push({ x: l.x + i * STEP, y: l.y - 4, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 90, r: 2.5 + Math.random() * 3, rot: 0, color: "", rest: 0 });
          l.h[i]! *= 0.1;
        }
        return false;
      }
      if (sleigh && hitSleigh(x, y)) {
        sleigh.hoho = 2.5;
        if (!sleigh.gave && gifts.length < 3) { sleigh.gave = true; gifts.push({ x: clamp(sleigh.x - sleigh.dir * 40, 30, W - 30), y: sleigh.y + 20, vy: 0, color: SCARVES[Math.floor(Math.random() * SCARVES.length)]![1], ground: false }); }
        return true;
      }
      const tree = trees().find(([tx, th]) => { const up = groundTop(tx) + 6 - y; return up > 0 && up < th && Math.abs(x - tx) < (1 - up / th) * th * 0.36 + 5; });
      if (tree) { treeShake = 1; treeMode++; for (let i = 0; i < 5; i++) puff(tree[0] + (Math.random() - 0.5) * 40, groundTop(tree[0]) - tree[1] * Math.random() * 0.8, 4, 0.5); }
      return false;
    };
    const release = () => {
      if (!grab) return;
      const g = grab;
      grab = null;
      root.classList.remove("kar-tutuyor");
      if (g.kind === "ball") {
        g.o.vx = clamp(g.o.vx, -700, 700); g.o.vy = clamp(g.o.vy, -700, 500);
        if (g.o.r >= 14) stepRef.current(1);
      } else {
        const m = g.o;
        m.vy = 0;
        // Sürüklemeden tıklanınca zıplar ve konuşur.
        if (Math.hypot(mouse.x - from.x, mouse.y - from.y) < 6) { m.vy = -430; speak(m, WORDS[wordNo++ % WORDS.length]!); }
      }
    };

    const onDown = (e: PointerEvent) => {
      suppressClick = false;
      if (e.pointerType === "touch" || e.button !== 0) return;
      if (start(e.clientX, e.clientY, e.target, 2)) { e.preventDefault(); e.stopPropagation(); root.classList.add("kar-tutuyor"); }
    };
    const onMouseDown = (e: MouseEvent) => { if (grab) e.preventDefault(); }; // metin seçimini önler
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      mouse.x = e.clientX; mouse.y = e.clientY;
      // Sadece sürüklenince tıklamayı yut; topun arkasındaki linke tıklamak çalışmaya devam eder.
      if (grab && Math.hypot(mouse.x - from.x, mouse.y - from.y) > 5) suppressClick = true;
      if (!grab) {
        const free = !(e.target instanceof Element && e.target.closest(INTERACTIVE));
        root.classList.toggle("kar-tutulur", !!hitObject(mouse.x, mouse.y, 2) || !!hitGift(mouse.x, mouse.y) || (free && (hitSnow(mouse.x, mouse.y) || hitSleigh(mouse.x, mouse.y))));
      }
    };
    const onClick = (e: MouseEvent) => { if (suppressClick || (e.isTrusted && tap(e.clientX, e.clientY, e.target))) { suppressClick = false; e.preventDefault(); e.stopPropagation(); } };

    const onKey = (e: KeyboardEvent) => {
      if (e.key.length !== 1 || (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable=true]"))) return;
      typed = (typed + e.key.toLocaleLowerCase("tr-TR")).slice(-3);
      if (typed === "kar") { stormT = 10; typed = ""; men.forEach(m => speak(m, "Tipi geliyor!", 3)); }
    };

    /* Dokunmada: top/kardan adam hemen tutulur; karda yatay hareket top yapar, dikey hareket sayfayı kaydırır. */
    let touch: { x: number; y: number; t: EventTarget | null } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]!;
      touch = null; tapEl = null;
      if (e.touches.length > 1) { release(); return; }
      if (hitObject(t.clientX, t.clientY, 8)) {
        start(t.clientX, t.clientY, e.target, 8); e.preventDefault();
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
      if (b.y + b.r > groundTop(b.x) - 4) {
        got += scoop(ground, b.x, b.r * 0.8, moved * 0.65, 0);
        // Kazınan yer bir süre çıplak kalır, sonra yeniden kar tutar.
        for (let i = Math.max(0, Math.floor((b.x - b.r * 0.8) / STEP)); i <= Math.min(ground.length - 1, Math.ceil((b.x + b.r * 0.8) / STEP)); i++) { bare[i] = 5; if (ground[i]! < 3) ground[i] = 0; }
      }
      for (const l of ledges) {
        if (l.on && b.x > l.x && b.x < l.x + l.w && Math.abs(b.y + b.r - l.y) < b.r + 10) got += scoop(l.h, b.x - l.x, b.r, moved * 0.3, 0) * 2;
      }
      if (got > 0 && b.r < max) {
        b.r = Math.min(max, b.r + (got * 1.5) / (6.28 * b.r));
        if (Math.random() < 0.3) puff(b.x, b.y + b.r, 1, 0.6);
      }
    };

    const step = (dt: number, now: number) => {
      stormT = Math.max(0, stormT - dt); party = Math.max(0, party - dt); treeShake *= Math.exp(-dt * 3);
      storm += ((stormT > 0 ? 1 : 0) - storm) * Math.min(1, dt * 1.5);
      const want = Math.round(baseFlakes * (1 + storm * 1.6));
      while (flakes.length < want) flakes.push(newFlake(true));
      if (flakes.length > want) flakes.length = want;
      const wind = Math.sin(now / 5200) * 16 + storm * 260;
      for (const l of ledges) {
        const near = l.docTop - window.scrollY;
        if (near < -900 || near > H + 400) { l.on = false; continue; }
        const r = l.el.getBoundingClientRect();
        l.x = r.left; l.y = r.top; l.w = r.width; l.hgt = r.height;
        l.on = l.el.isConnected && r.width > 0 && r.bottom > NAV_H && r.top < H - 20;
        if (!l.on) continue;
        if (!l.shown) { if (opacityOf(l.el) < 0.95) { l.base = l.hgt; continue; } l.shown = true; }
        l.vis = Math.min(1, l.vis + dt * 1.5);
        // Kutu aşağı doğru açıldı (SSS cevabı): üstündeki kar cevabın içine dökülür.
        l.cool = Math.max(0, l.cool - dt); l.pileT = Math.max(0, l.pileT - dt);
        if (l.hgt < l.base - 20 && l.pile.some(v => v > 0.5)) { puff(l.x + l.w / 2, l.y + l.hgt, 8, 0.7); l.pile.fill(0); }
        if (l.hgt < l.base) l.base = l.hgt;
        if (l.hgt - l.base > 24) {
          l.base = l.hgt;
          if (l.cool <= 0) {
            l.cool = 1.5; l.pileT = 5;
            const n = Math.round(clamp(l.w / 7, 30, 90));
            for (let i = 0; i < n; i++) drifts.push({ l, x: 8 + Math.random() * (l.w - 16), y: -6 - Math.random() * 70, v: 75 + Math.random() * 70, r: 1.2 + Math.random() * 2.2, p: Math.random() * 6 });
            for (let i = 0; i < l.h.length; i++) l.h[i]! *= 0.25;
          }
        }
        if (l.pileT <= 0) for (let i = 0; i < l.pile.length; i++) l.pile[i] = Math.max(0, l.pile[i]! - dt * 1.6);
        smooth(l.pile, Math.min(0.5, dt * 3));
        for (let i = 0; i < l.h.length; i++) if (l.h[i]! < 9) l.h[i]! += dt * (0.9 + storm * 2);
        smooth(l.h, Math.min(0.5, dt * 1.2));
      }
      for (let i = drifts.length - 1; i >= 0; i--) {
        const d = drifts[i]!, l = d.l, k = clamp(Math.round(d.x / STEP), 0, l.pile.length - 1);
        d.y += d.v * dt; d.x = clamp(d.x + Math.sin(now / 260 + d.p) * 22 * dt, 6, l.w - 6);
        if (!l.on) { drifts.splice(i, 1); continue; }
        if (d.y > l.hgt - 3 - l.pile[k]!) { for (let j = -1; j <= 1; j++) if (l.pile[k + j] !== undefined) l.pile[k + j] = Math.min(9, l.pile[k + j]! + d.r * (j ? 0.7 : 1.1)); drifts.splice(i, 1); }
      }
      // Noel Baba ara sıra gökyüzünden geçer.
      if (sleigh) {
        sleigh.x += sleigh.dir * 125 * dt; sleigh.y += Math.sin(now / 700) * 9 * dt; sleigh.hoho = Math.max(0, sleigh.hoho - dt);
        if (Math.random() < dt * 14) puffs.push({ x: sleigh.x - sleigh.dir * 60, y: sleigh.y + 8, vx: 0, vy: 26, r: 5, life: 0.9, note: "✦" });
        if (sleigh.x < -180 || sleigh.x > W + 180) { sleigh = null; sleighIn = 70 + Math.random() * 60; }
      } else if ((sleighIn -= dt) <= 0) { const dir = Math.random() < 0.5 ? 1 : -1; sleigh = { x: dir > 0 ? -170 : W + 170, y: 150 + Math.random() * 60, dir, hoho: 0, gave: false }; }
      for (const g of gifts) {
        g.vy = Math.min(g.vy + 500 * dt, 260); g.y += g.vy * dt;
        const floor = groundTop(g.x) - 14;
        if (g.y >= floor) { if (!g.ground) puff(g.x, floor + 14, 8); g.y = floor; g.vy = 0; g.ground = true; }
      }
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i]!;
        f.y += f.v * dt * (1 + storm * 1.8); f.x += (wind + Math.sin(now / 900 + f.p) * 12) * dt;
        if (f.x < -10) f.x = W + 8; else if (f.x > W + 10) f.x = -8;
        const l = ledges.find(q => q.on && q.vis > 0.5 && f.x > q.x + 4 && f.x < q.x + q.w - 4 && f.y > q.y - 3 && f.y < q.y + 5);
        // Kart kenarına denk gelen tanelerin bir kısmı orada kalır, kalanı arkadan geçer gibi devam eder.
        if (l && Math.random() < 0.4) {
          const k = clamp(Math.round((f.x - l.x) / STEP), 0, l.h.length - 1);
          if (l.h[k]! < 13) l.h[k]! += f.r * 0.9;
          flakes[i] = newFlake(true);
        } else if (f.y > groundTop(f.x)) {
          const k = clamp(Math.round(f.x / STEP), 0, ground.length - 1);
          if (ground[k]! < 46 && bare[k]! <= 0) for (let j = -2; j <= 2; j++) if (ground[k + j] !== undefined) ground[k + j]! += f.r * (0.7 - Math.abs(j) * 0.2);
          flakes[i] = newFlake(true);
        }
      }
      // Kazılan yerler zamanla yeniden dolar.
      for (let i = 0; i < ground.length; i++) {
        if (bare[i]! > 0) bare[i]! -= dt * (1 + storm * 2);
        else if (ground[i]! < natural(i)) ground[i]! += dt * (2.2 + Math.sin(i * 0.31) * 0.9 + storm * 4);
      }
      smooth(ground, Math.min(0.5, dt * 1.8), bare);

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
        const speed = Math.hypot(b.vx, b.vy);
        const hit = speed > 180 && men.find(m => !m.dying && grab?.o !== m && (Math.hypot(b.x - m.x, b.y - m.y) < b.r + m.body - 4 || Math.hypot(b.x - m.x, b.y - headY(m)) < b.r + m.head - 4));
        if (hit) { hitMan(hit, Math.sign(b.vx) || (b.x < hit.x ? 1 : -1)); breakBall(b); continue; }
        const dx = b.vx * dt;
        b.x += dx;
        if (b.x < b.r || b.x > W - b.r) {
          if (Math.abs(b.vx) > 420) { b.x = clamp(b.x, b.r, W - b.r); breakBall(b); continue; }
          b.x = clamp(b.x, b.r, W - b.r); b.vx *= -0.4;
        }
        // Yerdeki bir topun üstüne indi mi? Kardan adam!
        const low = balls.find(o => o !== b && !o.dying && grab?.o !== o && o.ground && b.y < o.y - o.r * 0.35 && Math.abs(b.x - o.x) < (o.r + b.r) * 0.6 && Math.hypot(b.x - o.x, b.y - o.y) < o.r + b.r);
        if (low && b.vy > 0) {
          // Nazikçe bırakılırsa kardan adam, hızlı çarparsa kırılır.
          if (b.vy < 900 && Math.abs(b.vx) < 450) makeMan(low, b); else breakBall(b);
          break;
        }
        const floor = groundTop(b.x) - b.r + 3;
        if (b.y >= floor) {
          if (b.vy > 620) { b.y = floor; breakBall(b); continue; }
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
      for (const m of [...men]) {
        if (m.dying) { m.dying += dt; continue; }
        m.hurt = Math.max(0, m.hurt - dt); m.sayT = Math.max(0, m.sayT - dt);
        if (m.toss > 0 && (m.toss -= dt) <= 0) tosses.push({ x: m.x, y: headY(m), tx: mouse.x, ty: mouse.y, t: 0 });
        if (m.gold && Math.random() < dt * 7) puffs.push({ x: m.x + (Math.random() - 0.5) * m.body * 2.4, y: m.y - Math.random() * m.body * 2.4, vx: 0, vy: -70, r: 7, life: 1, note: "✦" });
        if (party > 0 && m.ground && grab?.o !== m) {
          m.vy = -210; m.tilt = Math.sin(now / 150) * 0.22;
          if (Math.random() < 0.5) puffs.push({ x: m.x + (Math.random() - 0.5) * m.body * 2, y: headY(m) - m.head, vx: (Math.random() - 0.5) * 60, vy: -190, r: 9, life: 1.4, note: Math.random() < 0.5 ? "♪" : "♫" });
        }
        m.blink -= dt; if (m.blink < -0.14) m.blink = 2 + Math.random() * 3;
        if (grab?.o === m) continue;
        m.tilt *= Math.exp(-dt * 7);
        m.vy += 1500 * dt; m.y += m.vy * dt;
        const floor = groundTop(m.x) - m.body + 5;
        if (m.y >= floor) {
          if (m.vy > 900) { m.y = floor; breakMan(m); continue; }
          if (m.vy > 320) puff(m.x, floor + m.body, 10); m.y = floor; m.vy = 0; m.ground = true;
        } else m.ground = false;
      }
      for (const c of chunks) {
        if (c.rest) { c.rest += dt; continue; }
        c.vy += 1500 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += dt * 7;
        if (c.x < 0 || c.x > W) { c.x = clamp(c.x, 0, W); c.vx *= -0.4; }
        const top = groundTop(c.x);
        if (c.y + c.r * 0.6 < top) continue;
        c.y = top - c.r * 0.6; c.rest = 0.001;
        if (!c.color) { addSnow(c.x, 3.14 * c.r * c.r); puff(c.x, c.y, 2, 0.6); c.rest = 9; }
      }
      for (const t of tosses) {
        t.t += dt / 0.55;
        if (t.t >= 1) {
          const dots: [number, number, number][] = [[0, 0, 24]];
          for (let i = 0; i < 15; i++) { const a = Math.random() * 6.283, d = 16 + Math.random() * 30; dots.push([Math.cos(a) * d, Math.sin(a) * d, 3 + Math.random() * 9]); }
          splats.push({ x: t.tx, y: t.ty, life: 1.8, dots });
          puff(t.tx, t.ty, 16, 1.5);
        }
      }
      for (const q of splats) { q.life -= dt; q.y += dt * 12; }
      for (const p of puffs) { if (p.note) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; continue; }
        p.vy += 320 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 1.7; }
      for (const [a, dead] of [[puffs, (p: Puff) => p.life <= 0], [chunks, (c: Chunk) => c.rest > 3], [tosses, (t: Toss) => t.t >= 1], [splats, (q: Splat) => q.life <= 0], [balls, (b: Ball) => b.dying > 0.8], [men, (m: Man) => m.dying > 0.8]] as [any[], (o: any) => boolean][])
        for (let i = a.length - 1; i >= 0; i--) if (dead(a[i])) a.splice(i, 1);
    };

    /* ── Çizim ── */
    const circle = (x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); };
    const snowball = (x: number, y: number, r: number, rot: number, gold = false) => {
      const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      g.addColorStop(0, "#FFFFFF"); g.addColorStop(0.6, gold ? "#FDE68A" : "#EDF1FF"); g.addColorStop(1, gold ? "#E0A021" : "#B4C0EA");
      ctx.fillStyle = g; circle(x, y, r); ctx.fill();
      ctx.fillStyle = gold ? "rgba(202,138,4,.28)" : "rgba(150,166,218,.32)";
      for (const [a, d, s] of [[0.3, 0.55, 0.13], [2.1, 0.62, 0.1], [3.7, 0.45, 0.15], [5.2, 0.66, 0.09]] as const) { circle(x + Math.cos(a + rot) * r * d, y + Math.sin(a + rot) * r * d, r * s); ctx.fill(); }
    };
    const drawMan = (m: Man, now: number) => {
      const { body: B, head: R } = m, held = grab?.o === m || (!m.ground && m.vy > 300), age = (now - m.born) / 1000;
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
      snowball(0, 0, B, 0.4, m.gold);
      ctx.fillStyle = "#2A2640";
      for (const y of [-0.12, 0.24]) { circle(0, y * B, B * 0.075); ctx.fill(); }
      snowball(0, hy, R, 2, m.gold);
      // Atkı
      ctx.fillStyle = m.color[0]; ctx.beginPath(); ctx.roundRect(R * 0.22, hy + R * 0.72, R * 0.36, R * 0.95, R * 0.12); ctx.fill();
      ctx.fillStyle = m.color[1]; ctx.beginPath(); ctx.roundRect(-R * 0.82, hy + R * 0.62, R * 1.64, R * 0.36, R * 0.18); ctx.fill();
      // Başlık: altın olanda taç, diğerlerinde bere / silindir şapka / yılbaşı şapkası / kulaklık
      if (m.gold) {
        ctx.fillStyle = "#FBBF24"; ctx.beginPath(); ctx.moveTo(-R * 0.62, hy - R * 0.62);
        for (const [x, y] of [[-0.7, -1.3], [-0.32, -0.95], [0, -1.45], [0.32, -0.95], [0.7, -1.3], [0.62, -0.62]] as const) ctx.lineTo(x * R, hy + y * R);
        ctx.closePath(); ctx.fill(); ctx.fillStyle = "#DC2626"; circle(0, hy - R * 0.82, R * 0.1); ctx.fill();
      } else if (m.hat === 0) {
        ctx.beginPath(); ctx.arc(0, hy - R * 0.42, R * 0.8, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#EDE9FE"; ctx.beginPath(); ctx.roundRect(-R * 0.92, hy - R * 0.58, R * 1.84, R * 0.28, R * 0.14); ctx.fill();
        circle(0, hy - R * 1.24, R * 0.22); ctx.fill();
      } else if (m.hat === 1) {
        ctx.fillStyle = "#4A4468"; ctx.beginPath(); ctx.roundRect(-R * 0.58, hy - R * 1.55, R * 1.16, R * 1.05, R * 0.1); ctx.fill();
        ctx.beginPath(); ctx.roundRect(-R * 0.98, hy - R * 0.66, R * 1.96, R * 0.2, R * 0.1); ctx.fill();
        ctx.fillStyle = m.color[1]; ctx.fillRect(-R * 0.58, hy - R * 0.9, R * 1.16, R * 0.24);
      } else if (m.hat === 2) {
        ctx.fillStyle = "#DC2626"; ctx.beginPath(); ctx.moveTo(-R * 0.82, hy - R * 0.48); ctx.quadraticCurveTo(-R * 0.3, hy - R * 1.7, R * 0.95, hy - R * 1.2); ctx.quadraticCurveTo(R * 0.6, hy - R * 1.05, R * 0.82, hy - R * 0.48); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-R * 0.94, hy - R * 0.62, R * 1.88, R * 0.28, R * 0.14); ctx.fill(); circle(R * 0.98, hy - R * 1.16, R * 0.2); ctx.fill();
      } else {
        ctx.strokeStyle = m.color[0]; ctx.lineWidth = R * 0.14; ctx.beginPath(); ctx.arc(0, hy, R * 1.04, Math.PI * 1.02, -0.06); ctx.stroke();
        for (const q of [-1, 1]) { ctx.beginPath(); ctx.ellipse(q * R * 1.02, hy + R * 0.05, R * 0.2, R * 0.34, 0, 0, 6.2832); ctx.fill(); }
      }
      // Gözler: imleci takip eder, kırpar
      const a = Math.atan2(mouse.y - (m.y + hy), mouse.x - m.x), look = R * 0.05, open = m.blink < 0 ? 0.12 : 1;
      for (const s of [-1, 1]) {
        const ex = s * R * 0.36 + Math.cos(a) * look, ey = hy + R * 0.02 + Math.sin(a) * look;
        if (m.hurt > 0) { // > < gözler
          ctx.strokeStyle = "#1B1830"; ctx.lineWidth = R * 0.08; ctx.beginPath();
          ctx.moveTo(s * R * 0.5, hy - R * 0.14); ctx.lineTo(s * R * 0.24, hy + R * 0.02); ctx.lineTo(s * R * 0.5, hy + R * 0.16); ctx.stroke();
        } else { ctx.fillStyle = "#1B1830"; ctx.beginPath(); ctx.ellipse(ex, ey, R * 0.15, R * 0.19 * open, 0, 0, 6.2832); ctx.fill(); }
        if (open === 1 && m.hurt <= 0) { ctx.fillStyle = "#fff"; circle(ex + R * 0.05, ey - R * 0.07, R * 0.06); ctx.fill(); }
        ctx.fillStyle = "rgba(244,114,182,.45)"; ctx.beginPath(); ctx.ellipse(s * R * 0.6, hy + R * 0.32, R * 0.14, R * 0.09, 0, 0, 6.2832); ctx.fill();
      }
      // Ağız ve havuç burun
      ctx.strokeStyle = "#1B1830"; ctx.fillStyle = "#1B1830"; ctx.lineWidth = Math.max(1.4, R * 0.06); ctx.beginPath();
      if (held) { ctx.ellipse(0, hy + R * 0.5, R * 0.09, R * 0.11, 0, 0, 6.2832); ctx.fill(); } else { ctx.arc(0, hy + R * 0.32, R * 0.22, 0.35, Math.PI - 0.35); ctx.stroke(); }
      ctx.fillStyle = "#FB923C"; ctx.beginPath(); ctx.moveTo(-R * 0.06, hy + R * 0.12); ctx.lineTo(R * 0.4, hy + R * 0.24); ctx.lineTo(-R * 0.05, hy + R * 0.32); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (m.sayT > 0) {
        bubble(m.say, m.x, Math.max(24, m.y + hy - R * 1.7 - 20), clamp(m.sayT * 4, 0, 1));
      }
    };
    const drawTree = (x: number, h: number, now: number, k: number) => {
      ctx.save(); ctx.translate(x, groundTop(x) + 6); ctx.rotate(Math.sin(now / 45) * 0.07 * treeShake + storm * 0.05);
      ctx.fillStyle = "#6B4226"; ctx.fillRect(-h * 0.05, -h * 0.2, h * 0.1, h * 0.2);
      for (let i = 0; i < 3; i++) {
        const y = -h * (0.14 + i * 0.24), w = h * (0.36 - i * 0.085), t = h * 0.38;
        ctx.fillStyle = ["#14532D", "#166534", "#15803D"][i]!; ctx.beginPath(); ctx.moveTo(-w, y); ctx.quadraticCurveTo(0, y + h * 0.05, w, y); ctx.lineTo(0, y - t); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#EEF2FF"; ctx.beginPath(); ctx.moveTo(0, y - t); ctx.lineTo(w * 0.42, y - t * 0.58); ctx.quadraticCurveTo(w * 0.2, y - t * 0.46, 0, y - t * 0.58); ctx.quadraticCurveTo(-w * 0.2, y - t * 0.46, -w * 0.42, y - t * 0.58); ctx.closePath(); ctx.fill();
        for (let j = 0; j < 4 - i; j++) {
          const lit = treeMode % 3 === 2 ? 1 : 0.35 + 0.65 * Math.max(0, Math.sin(now / (treeMode % 3 ? 130 : 520) + i * 2 + j * 1.7 + k));
          ctx.globalAlpha = lit; ctx.fillStyle = LIGHTS[(i * 2 + j + k + treeMode) % LIGHTS.length]!; circle((j - (3 - i) / 2) * w * 0.48, y - h * 0.045, h * 0.022 + 0.6); ctx.fill(); ctx.globalAlpha = 1;
        }
      }
      ctx.fillStyle = "#FACC15"; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = h * (i % 2 ? 0.032 : 0.075); ctx.lineTo(Math.cos(a) * q, -h + Math.sin(a) * q); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    };

    const bubble = (text: string, x: number, y: number, a: number) => {
      ctx.font = "700 13px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      const w = ctx.measureText(text).width + 24, bx = clamp(x, w / 2 + 6, W - w / 2 - 6);
      ctx.globalAlpha = a; ctx.fillStyle = "#F4F7FF";
      ctx.beginPath(); ctx.roundRect(bx - w / 2, y - 15, w, 30, 15); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 6, y + 13); ctx.lineTo(x + 6, y + 13); ctx.lineTo(x, y + 22); ctx.fill();
      ctx.fillStyle = "#1E1B4B"; ctx.fillText(text, bx, y + 1); ctx.globalAlpha = 1;
    };
    const drawSleigh = (now: number) => {
      const q = sleigh!, line = (pts: number[], color: string, w: number) => { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i]!, pts[i + 1]!); ctx.stroke(); };
      ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.dir * (W < 700 ? 0.7 : 1), W < 700 ? 0.7 : 1); ctx.rotate(-0.06); ctx.lineCap = ctx.lineJoin = "round";
      line([-14, 0, 24, -2, 68, -2], "#FACC15", 1.5);
      [30, 68].forEach((x, i) => { // geyikler
        const y = Math.sin(now / 170 + i * 1.6) * 3, a = Math.sin(now / 110 + i) * 5;
        ctx.fillStyle = "#A16207"; ctx.beginPath(); ctx.ellipse(x, y, 14, 7, 0, 0, 6.2832); ctx.fill();
        line([x - 9, y + 4, x - 12 - a, y + 17], "#A16207", 3); line([x + 9, y + 4, x + 12 + a, y + 17], "#A16207", 3);
        line([x + 10, y - 3, x + 17, y - 14], "#A16207", 6);
        ctx.beginPath(); ctx.ellipse(x + 21, y - 16, 7, 4.5, 0.25, 0, 6.2832); ctx.fill();
        line([x + 16, y - 19, x + 13, y - 30, x + 18, y - 34], "#D6B98C", 1.8); line([x + 13, y - 27, x + 7, y - 31], "#D6B98C", 1.8);
        ctx.fillStyle = "#1B1830"; circle(x + 20, y - 17, 1.2); ctx.fill();
        ctx.fillStyle = i ? "#EF4444" : "#1B1830"; circle(x + 28, y - 14, i ? 2.8 : 1.6); ctx.fill();
      });
      ctx.fillStyle = "#92603A"; circle(-56, -14, 14); ctx.fill(); // çuval
      ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.ellipse(-30, -14, 12, 14, 0, 0, 6.2832); ctx.fill(); // Noel Baba
      ctx.fillStyle = "#FBCFA8"; circle(-28, -31, 8); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-26, -26, 8, 6.5, 0, 0, 6.2832); ctx.fill();
      ctx.fillStyle = "#1B1830"; circle(-25, -33, 1.2); ctx.fill();
      ctx.fillStyle = "#EF4444"; ctx.beginPath(); ctx.moveTo(-37, -36); ctx.quadraticCurveTo(-34, -52, -48, -46); ctx.lineTo(-20, -38); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(-38, -40, 20, 5, 2.5); ctx.fill(); circle(-48, -45, 3.4); ctx.fill();
      ctx.fillStyle = "#B91C1C"; ctx.beginPath(); ctx.moveTo(-74, -14); ctx.quadraticCurveTo(-70, 9, -52, 9); ctx.lineTo(-20, 9); ctx.quadraticCurveTo(-6, 8, -8, -8); ctx.quadraticCurveTo(-18, -4, -30, -4); ctx.lineTo(-58, -4); ctx.quadraticCurveTo(-68, -6, -74, -14); ctx.closePath(); ctx.fill();
      line([-72, 17, -12, 17, -2, 9], "#FACC15", 2.6); line([-54, 9, -54, 17], "#FACC15", 2); line([-24, 9, -24, 17], "#FACC15", 2);
      ctx.restore();
      if (q.hoho > 0) bubble("Ho ho ho!", q.x - q.dir * 30, q.y - 74, clamp(q.hoho * 4, 0, 1));
    };
    const drawGift = (g: Gift, now: number) => {
      ctx.save(); ctx.translate(g.x, g.y + (g.ground ? -Math.abs(Math.sin(now / 320)) * 5 : 0)); if (!g.ground) ctx.rotate(Math.sin(now / 200) * 0.2);
      ctx.fillStyle = g.color; ctx.beginPath(); ctx.roundRect(-16, -14, 32, 28, 4); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(-3, -14, 6, 28); ctx.fillRect(-16, -4, 32, 5);
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(-6, -19, 6, 4, 0.5, 0, 6.2832); ctx.stroke(); ctx.beginPath(); ctx.ellipse(6, -19, 6, 4, -0.5, 0, 6.2832); ctx.stroke();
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
        ctx.fillStyle = "#EEF2FF";
        if (l.pile.some(v => v > 0.4)) { // cevap kutusunun dibindeki kar
          const fl = l.y + l.hgt - 1;
          ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.moveTo(x0, fl);
          for (let x = x0; x <= x1; x += STEP) ctx.lineTo(x, fl - l.pile[clamp(Math.round((x - l.x) / STEP), 0, l.pile.length - 1)]! * Math.sqrt(clamp(Math.min(x - x0, x1 - x) / 14, 0, 1)));
          ctx.lineTo(x1, fl); ctx.closePath(); ctx.fill();
        }
        if (l.y < NAV_H) continue;
        ctx.globalAlpha = clamp((l.y - NAV_H) / 30, 0, 1) * l.vis;
        ctx.beginPath(); ctx.moveTo(x0, base + 1);
        for (let x = x0; x <= x1; x += STEP) ctx.lineTo(x, base - ledgeH(l, x) * Math.sqrt(clamp(Math.min(x - x0, x1 - x) / 14, 0, 1)));
        ctx.lineTo(x1, base + 1); ctx.closePath(); ctx.fill();
      }
      ctx.globalAlpha = 0.95;
      for (const d of drifts) if (d.y > -8 && d.l.y + d.y > NAV_H) { circle(d.l.x + d.x, d.l.y + d.y, d.r); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (sleigh) drawSleigh(now);
      const snow = () => {
        const g = ctx.createLinearGradient(0, H - 50, 0, H);
        g.addColorStop(0, "#FFFFFF"); g.addColorStop(1, "#C3CEF5");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H + 2);
        // İnce kar tabakası çizilmez; temizlenen yerde çizgi kalmasın.
        for (let i = 0; i < ground.length; i++) { const h = ground[i]!, k = clamp((h - 2) / 6, 0, 1); ctx.lineTo(i * STEP, H + 2 - (h + 2) * k * k * (3 - 2 * k)); }
        ctx.lineTo(W, H + 2); ctx.closePath(); ctx.fill();
      };
      trees().forEach(([x, h], k) => drawTree(x, h, now, k));
      snow();
      for (const m of men) { ctx.globalAlpha = m.dying ? clamp(1 - m.dying / 0.8, 0, 1) : 1; drawMan(m, now); }
      for (const b of balls) { ctx.globalAlpha = b.dying ? clamp(1 - b.dying / 0.8, 0, 1) : 1; snowball(b.x, b.y, b.r, b.rot); }
      for (const g of gifts) drawGift(g, now);
      for (const c of chunks) {
        if (!c.color) { if (c.rest < 3) snowball(c.x, c.y, c.r, c.rot); continue; }
        ctx.save(); ctx.globalAlpha = clamp(3 - c.rest, 0, 1); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.color;
        ctx.beginPath(); ctx.roundRect(-c.r * 1.5, -c.r * 0.6, c.r * 3, c.r * 1.2, c.r * 0.5); ctx.fill(); ctx.restore();
      }
      for (const t of tosses) snowball(t.x + (t.tx - t.x) * t.t, t.y + (t.ty - t.y) * t.t - Math.sin(t.t * Math.PI) * 90, 8 + t.t * 16, t.t * 12);
      ctx.fillStyle = "#F1F5FF";
      for (const q of splats) {
        ctx.globalAlpha = clamp(q.life, 0, 1) * 0.95;
        for (const [x, y, d] of q.dots) { circle(q.x + x, q.y + y, d); ctx.fill(); }
      }
      for (const p of puffs) {
        ctx.globalAlpha = clamp(p.life, 0, 1);
        if (p.note) { ctx.fillStyle = p.note === "✦" ? "#FDE047" : "#C4B5FD"; ctx.font = `${p.r * 2}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.fillText(p.note, p.x, p.y); continue; }
        ctx.fillStyle = "#fff"; circle(p.x, p.y, p.r); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = clamp((now - last) / 1000, 0.001, 0.034);
      // Cihaz zorlanıyorsa (sürekli 35 fps altı) çözünürlüğü ve tane sayısını düşür.
      if (!light && now - born > 5000 && now - last < 250) { slow = slow * 0.99 + (now - last) * 0.01; if (slow > 28) { light = true; resize(); } }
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
    document.body.style.paddingBottom = window.innerWidth < 700 ? "84px" : "128px";
    window.addEventListener("keydown", onKey);
    if (import.meta.env.DEV) (window as any).__kis = { balls, men, opts, ground: (x: number) => H - groundTop(x), chunks: () => chunks.length, splats: () => splats.length, storm: () => storm, party: () => party, tree: () => treeMode, light: () => light, ledges: () => ledges, gifts, drifts, natural, callSleigh: () => { sleighIn = 0; }, sleigh: () => sleigh };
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
      window.removeEventListener("keydown", onKey);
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
