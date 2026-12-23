import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useLocation } from "wouter";
import { A, Ext } from "./ui";
import { DISCORD_INVITE } from "@/lib/site";

const LINKS = [
  ["Discord Botu", "/discord-bot"], ["Web Sitesi", "/web-sitesi"], ["Nasıl Çalışır?", "/#nasil"], ["Referanslar", "/#referanslar"], ["İletişim", "/#iletisim"],
] as const;

export default function Header() {
  const [path] = useLocation();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="header">
      <a className="skip" href="#icerik">İçeriğe geç</a>
      <div className="wrap header__bar">
        <A href="/" className="brand"><img src="/logo-96.webp" alt="" width={34} height={34} />Göktürk Labs</A>
        <nav id="menu" className={open ? "nav is-open" : "nav"} aria-label="Ana menü">
          {LINKS.map(([label, href]) => (
            <A key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</A>
          ))}
        </nav>
        <Ext className="btn btn--small" href={DISCORD_INVITE}>Discord'dan yaz</Ext>
        <button ref={button} type="button" className="menu-button" aria-expanded={open} aria-controls="menu" aria-label={open ? "Menüyü kapat" : "Menüyü aç"} onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
