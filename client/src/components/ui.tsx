/** Sayfaların ortak küçük parçaları. */
import { useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { useLocation } from "wouter";
import { BUSINESS, DISCORD_DM, REQUIRED_TEXT } from "@/lib/site";
import type { Faq } from "@/lib/content";
import type { SitePackage } from "@/lib/packages";

/** Site içi bağlantı: gerçek <a>, ama sayfayı yeniden yüklemez. "/sayfa#bölüm" de çalışır. */
export function A({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const [path, navigate] = useLocation();
  return (
    <a href={href} {...rest} onClick={(e) => {
      onClick?.(e);
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      const [to, hash] = href.split("#");
      if (!to || to === path) { if (!hash) { e.preventDefault(); window.scrollTo(0, 0); } else if (to) { e.preventDefault(); window.location.hash = hash; } return; }
      e.preventDefault();
      navigate(href);
    }} />
  );
}

export const Ext = (props: AnchorHTMLAttributes<HTMLAnchorElement>) => <a target="_blank" rel="noopener noreferrer" {...props} />;

/** Gerçek bilgi girilene kadar görünür not; bilgi yazılınca bilginin kendisi. Bkz. lib/site.ts → BUSINESS */
export function Required({ field }: { field: keyof typeof BUSINESS }) {
  const value = BUSINESS[field];
  if (value) return <>{value}</>;
  return <span className="todo">CONTENT_REQUIRED: {REQUIRED_TEXT[field]}</span>;
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q} className="faq__item">
          <summary>{f.q}</summary>
          <p>{f.a}{f.required && <> <Required field={f.required} /></>}</p>
        </details>
      ))}
    </div>
  );
}

/** Paketin sipariş metnini panoya kopyalar ve geliştiricinin Discord profilini açar. */
export function OrderLink({ pkg, className = "link" }: { pkg: SitePackage; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="order">
      <Ext className={className} href={DISCORD_DM} aria-label={`${pkg.name} için Discord'dan yaz (yeni sekme)`}
        onClick={() => { navigator.clipboard?.writeText(pkg.orderText).then(() => setCopied(true), () => undefined); }}>Discord'dan yaz</Ext>
      <span role="status" className="order__note">{copied ? "Hazır mesaj kopyalandı, sohbete yapıştırabilirsin." : ""}</span>
    </span>
  );
}

export function Section({ id, title, lead, children }: { id?: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="section" aria-label={title}>
      <div className="wrap">
        <div className="section__head"><h2>{title}</h2>{lead && <p className="lead">{lead}</p>}</div>
        {children}
      </div>
    </section>
  );
}
