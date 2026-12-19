import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Hash, Volume2, Users, ClipboardList, Music, Images, UserCheck, Star, SkipForward, Pause, MousePointer2, Lock, Server } from "lucide-react";

/*
 * Ana sayfadaki canlı bot gösterisi: Discord'a benzeyen bir pencerede
 * kayıt, ticket, müzik ve web ticket kaydı sahneleri sırayla oynar;
 * sahte bir imleç butona gidip tıklar, sonuç kartı belirir.
 * Tasarım sabit boyutta çizilir, kutuya sığacak kadar ölçeklenir.
 * Telefonda kanal ve üye listesi gizlenir, sohbet alanı büyük kalır.
 * Hareketi azalt açıksa her sahnenin son hali durağan gösterilir.
 */

const P = "#7C3AED", PL = "#A78BFA", G = "#10B981", A = "#F59E0B";
const TEXT = "#F2F3F5", SUB = "#B5BAC1", MUT = "#80848E";
const BG_CHAT = "#1E1F22", BG_SIDE = "#16171A", BG_CARD = "#26272B", LINE = "rgba(255,255,255,0.07)";

type SceneId = "kayit" | "ticket" | "muzik" | "weblog";
const SCENES: { id: SceneId; label: string; Icon: React.ElementType; channel: string }[] = [
  { id: "kayit", label: "Kayıt", Icon: UserCheck, channel: "kayıt" },
  { id: "ticket", label: "Ticket", Icon: ClipboardList, channel: "destek" },
  { id: "muzik", label: "Müzik", Icon: Music, channel: "müzik" },
  { id: "weblog", label: "Web Kaydı", Icon: Images, channel: "ticket-log" },
];

const SONGS = [
  { t: "Gece Yolculuğu", a: "Örnek Sanatçı", d: "3:42" },
  { t: "Mavi Saatler", a: "Örnek Grup", d: "4:05" },
];

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

function BotAvatar({ size = 34 }: { size?: number }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${P}, #4C1D95)`, display: "grid", placeItems: "center", color: "#fff", fontWeight: 900, fontSize: size * 0.38, flexShrink: 0 }}>GL</div>
  );
}

function BotHeader() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
      <span style={{ color: TEXT, fontWeight: 700, fontSize: 14 }}>Göktürk Labs</span>
      <span style={{ background: "#5865F2", color: "#fff", fontSize: 9, fontWeight: 800, padding: "1px 5px", borderRadius: 4 }}>UYGULAMA</span>
      <span style={{ color: MUT, fontSize: 11 }}>bugün 21:04</span>
    </div>
  );
}

/** Components V2 tarzı kart: solda renkli şerit. */
function Card({ accent = P, children }: { accent?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: BG_CARD, borderRadius: 8, borderLeft: `3px solid ${accent}`, padding: "12px 14px", maxWidth: 430 }}>{children}</div>
  );
}

function Btn({ children, color = "#4E5058", innerRef, pressed }: { children: React.ReactNode; color?: string; innerRef?: React.Ref<HTMLSpanElement>; pressed?: boolean }) {
  return (
    <span ref={innerRef} style={{ display: "inline-flex", alignItems: "center", gap: 6, background: color, color: "#fff", fontSize: 13, fontWeight: 600, padding: "7px 14px", borderRadius: 6, transform: pressed ? "scale(0.94)" : "scale(1)", filter: pressed ? "brightness(1.25)" : "none", transition: "transform .12s, filter .12s" }}>{children}</span>
  );
}

function Reply({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} style={{ display: "flex", gap: 12, marginTop: 14 }}>
      <BotAvatar />
      <div style={{ flex: 1, minWidth: 0 }}>
        <BotHeader />
        {children}
      </div>
    </motion.div>
  );
}

export default function DiscordDemo() {
  const reduce = useReducedMotion();
  const outerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(900);
  const [scene, setScene] = useState(0);
  const [phase, setPhase] = useState(0); // 0: kart, 1: imleç gidiyor, 2: tıklandı, 3: sonuç
  const [cursor, setCursor] = useState({ x: 640, y: 420 });
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  const narrow = width < 640;
  const W = narrow ? 440 : 900;
  const H = narrow ? 500 : 500;
  const scale = width / W;
  const sc = SCENES[scene]!;

  useLayoutEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, e!.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Ekranda değilse oynatmayı durdur (pil ve işlemci için).
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Sahne akışı.
  useEffect(() => {
    if (reduce) { setPhase(3); return; }
    if (paused || !visible) return;
    const t: number[] = [];
    setPhase(0);
    t.push(window.setTimeout(() => setPhase(1), 1100));
    t.push(window.setTimeout(() => setPhase(2), 2300));
    t.push(window.setTimeout(() => setPhase(3), 2650));
    t.push(window.setTimeout(() => setScene(s => (s + 1) % SCENES.length), 7200));
    return () => t.forEach(clearTimeout);
  }, [scene, reduce, paused, visible]);

  // İmleci butona götür.
  useEffect(() => {
    if (phase !== 1) return;
    const b = targetRef.current, st = stageRef.current;
    if (!b || !st) return;
    const br = b.getBoundingClientRect(), sr = st.getBoundingClientRect();
    setCursor({ x: (br.left - sr.left) / scale + br.width / scale * 0.55, y: (br.top - sr.top) / scale + br.height / scale * 0.6 });
  }, [phase, scale]);

  // Sahne değişince imleç köşeye döner.
  useEffect(() => { if (phase === 0) setCursor(c => ({ x: Math.min(W - 60, c.x + 80), y: H - 70 })); }, [phase, W, H]);

  const clicked = phase >= 2;
  const done = phase >= 3;

  return (
    <div ref={outerRef} style={{ width: "100%" }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* Sekmeler */}
      <div role="tablist" aria-label="Bot gösterisi" style={{ display: "flex", gap: 6, justifyContent: "center", flexWrap: "wrap", marginBottom: 14 }}>
        {SCENES.map((s, i) => (
          <button key={s.id} role="tab" type="button" aria-selected={i === scene} onClick={() => setScene(i)}
            style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 99, fontSize: 13, fontWeight: 700, cursor: "pointer", color: i === scene ? "#fff" : SUB, background: i === scene ? `${P}40` : "rgba(255,255,255,0.04)", border: `1px solid ${i === scene ? `${P}90` : "rgba(255,255,255,0.1)"}`, transition: "all .2s" }}>
            <s.Icon size={14} /> {s.label}
          </button>
        ))}
      </div>

      {/* Ölçeklenen sahne */}
      <div style={{ width: "100%", height: H * scale, position: "relative", borderRadius: 16, overflow: "hidden", border: `1px solid ${P}35`, boxShadow: `0 0 80px ${P}22` }}>
        <div ref={stageRef} aria-hidden="true" style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left", position: "absolute", top: 0, left: 0, display: "flex", background: BG_CHAT, fontFamily: "'Geist', 'Inter', system-ui, sans-serif", textAlign: "left" }}>
          {/* Kanal listesi */}
          {!narrow && (
            <div style={{ width: 200, background: BG_SIDE, borderRight: `1px solid ${LINE}`, padding: "14px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ color: TEXT, fontWeight: 800, fontSize: 14, padding: "0 6px 12px", borderBottom: `1px solid ${LINE}`, marginBottom: 10 }}>Örnek Sunucu</div>
              <div style={{ color: MUT, fontSize: 10, fontWeight: 800, letterSpacing: ".06em", padding: "4px 6px" }}>METİN KANALLARI</div>
              {SCENES.map(s => (
                <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 8px", borderRadius: 5, fontSize: 13.5, color: s.id === sc.id ? TEXT : MUT, background: s.id === sc.id ? "rgba(255,255,255,0.07)" : "transparent", transition: "all .25s" }}>
                  <Hash size={15} /> {s.channel}
                </div>
              ))}
              <AnimatePresence>
                {sc.id === "ticket" && done && (
                  <motion.div initial={{ opacity: 0, x: -10, height: 0 }} animate={{ opacity: 1, x: 0, height: "auto" }} exit={{ opacity: 0 }}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 8px", borderRadius: 5, fontSize: 13.5, color: TEXT, background: `${G}22`, border: `1px solid ${G}55` }}>
                    <Hash size={15} /> ticket-0042
                  </motion.div>
                )}
              </AnimatePresence>
              <div style={{ color: MUT, fontSize: 10, fontWeight: 800, letterSpacing: ".06em", padding: "12px 6px 4px" }}>SES KANALLARI</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 8px", fontSize: 13.5, color: sc.id === "muzik" ? TEXT : MUT }}><Volume2 size={15} /> Müzik Odası</div>
              {sc.id === "muzik" && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "2px 8px 2px 30px", fontSize: 12, color: SUB }}><BotAvatar size={16} /> Göktürk Labs</div>
              )}
              <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: G, padding: "8px 6px 0", borderTop: `1px solid ${LINE}` }}>
                <Server size={12} /> 7/24 Göktürk Labs VDS
              </div>
            </div>
          )}

          {/* Sohbet */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
            <div style={{ height: 46, borderBottom: `1px solid ${LINE}`, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", color: TEXT, fontWeight: 700, fontSize: 14.5 }}>
              <Hash size={18} color={MUT} /> {sc.channel}
            </div>
            <div style={{ flex: 1, padding: "16px 18px", overflow: "hidden" }}>
              <AnimatePresence mode="wait">
                <motion.div key={sc.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                  <div style={{ display: "flex", gap: 12 }}>
                    <BotAvatar />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <BotHeader />
                      {sc.id === "kayit" && (
                        <Card>
                          <div style={{ color: TEXT, fontWeight: 800, fontSize: 15, marginBottom: 4 }}>Sunucuya hoş geldin!</div>
                          <div style={{ color: SUB, fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>Kanalları görmek için aşağıdaki butonla kaydını tamamla.</div>
                          <Btn color="#248046" innerRef={targetRef} pressed={clicked && !done}><UserCheck size={14} /> Kayıt Ol</Btn>
                        </Card>
                      )}
                      {sc.id === "ticket" && (
                        <Card>
                          <div style={{ color: TEXT, fontWeight: 800, fontSize: 15, marginBottom: 4 }}>Destek Merkezi</div>
                          <div style={{ color: SUB, fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>Konunu seç, sana özel bir kanal açılsın.</div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <Btn color="#5865F2" innerRef={targetRef} pressed={clicked && !done}>Genel Destek</Btn>
                            <Btn>Satın Alma</Btn>
                            <Btn>Şikâyet</Btn>
                          </div>
                        </Card>
                      )}
                      {sc.id === "muzik" && (() => {
                        const s = SONGS[done ? 1 : 0]!;
                        return (
                          <Card accent={PL}>
                            <div style={{ color: MUT, fontSize: 11, fontWeight: 800, letterSpacing: ".06em", marginBottom: 6 }}>ŞİMDİ ÇALIYOR</div>
                            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
                              <motion.div key={s.t} initial={{ rotate: -20, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }}
                                style={{ width: 52, height: 52, borderRadius: 8, background: done ? `linear-gradient(135deg, #0EA5E9, ${P})` : `linear-gradient(135deg, ${A}, #DB2777)`, display: "grid", placeItems: "center" }}>
                                <Music size={22} color="#fff" />
                              </motion.div>
                              <div style={{ minWidth: 0 }}>
                                <div style={{ color: TEXT, fontWeight: 800, fontSize: 15 }}>{s.t}</div>
                                <div style={{ color: SUB, fontSize: 12.5 }}>{s.a}</div>
                              </div>
                            </div>
                            <div style={{ height: 4, background: "rgba(255,255,255,0.1)", borderRadius: 4, overflow: "hidden", marginBottom: 5 }}>
                              <motion.div key={s.t} initial={{ width: reduce ? "35%" : "4%" }} animate={{ width: reduce ? "35%" : "62%" }} transition={{ duration: 6, ease: "linear" }} style={{ height: "100%", background: PL }} />
                            </div>
                            <div style={{ display: "flex", justifyContent: "space-between", color: MUT, fontSize: 11, marginBottom: 12 }}><span>0:{done ? "08" : "52"}</span><span>{s.d}</span></div>
                            <div style={{ display: "flex", gap: 8 }}>
                              <Btn><Pause size={14} /></Btn>
                              <Btn color="#5865F2" innerRef={targetRef} pressed={clicked && !done}><SkipForward size={14} /> Geç</Btn>
                            </div>
                          </Card>
                        );
                      })()}
                      {sc.id === "weblog" && (
                        <Card accent={G}>
                          <div style={{ color: TEXT, fontWeight: 800, fontSize: 15, marginBottom: 4 }}>Ticket #0042 kapatıldı</div>
                          <div style={{ color: SUB, fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>Konuşma ve görseller web kaydına eklendi. Sadece ticket sahibi ve yetkililer açabilir.</div>
                          <Btn color="#248046" innerRef={targetRef} pressed={clicked && !done}><Images size={14} /> Web'de Görüntüle</Btn>
                        </Card>
                      )}
                    </div>
                  </div>

                  {/* Sonuçlar */}
                  {done && sc.id === "kayit" && (
                    <Reply><Card accent={G}><div style={{ color: TEXT, fontSize: 13.5 }}>✅ Kaydın tamamlandı, <b style={{ color: G }}>Üye</b> rolü verildi. İyi eğlenceler!</div></Card></Reply>
                  )}
                  {done && sc.id === "ticket" && (
                    <Reply><Card accent={G}><div style={{ color: TEXT, fontSize: 13.5 }}>🎫 Talebin oluşturuldu: <b style={{ color: PL }}>#ticket-0042</b>. Yetkililer birazdan yanıtlayacak.</div></Card></Reply>
                  )}
                  {done && sc.id === "muzik" && (
                    <Reply><Card accent={PL}><div style={{ color: TEXT, fontSize: 13.5 }}>⏭️ Sıradaki şarkıya geçildi.</div></Card></Reply>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
            <div style={{ margin: "0 16px 14px", background: "#2B2D31", borderRadius: 8, padding: "11px 14px", color: MUT, fontSize: 13.5 }}>#{sc.channel} kanalına mesaj gönder</div>
          </div>

          {/* Üye listesi (kayıt sahnesinde canlı değişir) */}
          {!narrow && (
            <div style={{ width: 190, background: BG_SIDE, borderLeft: `1px solid ${LINE}`, padding: "14px 12px", fontSize: 13 }}>
              <div style={{ color: MUT, fontSize: 10, fontWeight: 800, letterSpacing: ".06em", marginBottom: 8, display: "flex", alignItems: "center", gap: 5 }}><Users size={11} /> ÜYE</div>
              {["ayse.k", "mert_42"].map(n => <Member key={n} name={n} color={G} />)}
              <AnimatePresence>{sc.id === "kayit" && done && <motion.div key="yeni" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}><Member name="yeni_uye" color={G} glow /></motion.div>}</AnimatePresence>
              <div style={{ color: MUT, fontSize: 10, fontWeight: 800, letterSpacing: ".06em", margin: "14px 0 8px" }}>KAYITSIZ</div>
              <AnimatePresence>{!(sc.id === "kayit" && done) && <motion.div key="eski" exit={{ opacity: 0, x: -12 }}><Member name="yeni_uye" color={MUT} /></motion.div>}</AnimatePresence>
              <div style={{ color: MUT, fontSize: 10, fontWeight: 800, letterSpacing: ".06em", margin: "14px 0 8px" }}>BOTLAR</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", color: PL, fontWeight: 600 }}><BotAvatar size={22} /> Göktürk Labs</div>
            </div>
          )}

          {/* Web kaydı penceresi */}
          <AnimatePresence>
            {sc.id === "weblog" && done && (
              <motion.div initial={{ opacity: 0, scale: 0.92, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}
                style={{ position: "absolute", right: narrow ? 14 : 36, left: narrow ? 14 : "auto", bottom: 26, width: narrow ? "auto" : 400, background: "#0E0F13", border: `1px solid ${P}60`, borderRadius: 12, boxShadow: "0 24px 60px rgba(0,0,0,.6)", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "#17181D", borderBottom: `1px solid ${LINE}` }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#FF5F57" }} /><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#FEBC2E" }} /><span style={{ width: 8, height: 8, borderRadius: "50%", background: "#28C840" }} />
                  <span style={{ flex: 1, display: "flex", alignItems: "center", gap: 5, justifyContent: "center", color: SUB, fontSize: 11, background: "rgba(255,255,255,0.05)", borderRadius: 5, padding: "3px 8px" }}><Lock size={10} color={G} /> glabsticketlog.vercel.app/sunucu/ticket/…</span>
                </div>
                <div style={{ padding: "12px 14px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <div style={{ color: TEXT, fontWeight: 800, fontSize: 14 }}>Ticket #0042 · Genel Destek</div>
                    <div style={{ display: "flex", gap: 2 }}>{[0, 1, 2, 3, 4].map(i => <Star key={i} size={12} color={A} fill={i < 5 ? A : "none"} />)}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <LogLine name="yeni_uye" text="Ödeme ekran görüntüsü ekte." />
                    <div style={{ marginLeft: 30, height: 64, borderRadius: 6, background: `linear-gradient(135deg, ${P}55, #0EA5E955)`, border: `1px solid ${LINE}`, display: "grid", placeItems: "center", color: SUB, fontSize: 11 }}><Images size={18} /></div>
                    <LogLine name="yetkili" text="Onaylandı, rolün verildi." staff />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sahte imleç */}
          {!reduce && (
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`, transition: "transform 1.1s cubic-bezier(.45,.05,.25,1)", pointerEvents: "none", zIndex: 5 }}>
              <MousePointer2 size={22} color="#fff" fill="#111" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,.6))", transform: clicked && !done ? "scale(0.85)" : "scale(1)", transition: "transform .12s" }} />
              {clicked && !done && <span style={{ position: "absolute", left: -10, top: -10, width: 24, height: 24, borderRadius: "50%", border: `2px solid ${PL}`, animation: "demo-ping .5s ease-out forwards" }} />}
            </div>
          )}
        </div>
      </div>
      <p className="sr-only">Gösteri: Göktürk Labs botu Discord'da butonlu kayıt, ticket açma, müzik çalma ve kapanan ticket'ın web kaydını gösterir.</p>
      <style>{`@keyframes demo-ping { from { transform: scale(.4); opacity: 1 } to { transform: scale(1.8); opacity: 0 } }`}</style>
    </div>
  );
}

function Member({ name, color, glow }: { name: string; color: string; glow?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "4px 0", color, fontWeight: 600 }}>
      <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#3F4147", display: "grid", placeItems: "center", color: TEXT, fontSize: 10, fontWeight: 800, boxShadow: glow ? `0 0 0 2px ${G}` : "none" }}>{name[0]!.toUpperCase()}</span>
      {name}
    </div>
  );
}

function LogLine({ name, text, staff }: { name: string; text: string; staff?: boolean }) {
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      <span style={{ width: 22, height: 22, borderRadius: "50%", background: staff ? P : "#3F4147", display: "grid", placeItems: "center", color: "#fff", fontSize: 10, fontWeight: 800, flexShrink: 0 }}>{name[0]!.toUpperCase()}</span>
      <div><span style={{ color: staff ? PL : TEXT, fontWeight: 700, fontSize: 12 }}>{name}</span><div style={{ color: SUB, fontSize: 12 }}>{text}</div></div>
    </div>
  );
}
