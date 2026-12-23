import { useState, type FormEvent } from "react";
import { A, Ext, FaqList, OrderLink, Section } from "@/components/ui";
import { AUDIENCES, SITE_FAQ, SITE_TYPES, type SiteType } from "@/lib/content";
import { formatPrice, priceLabel, usePackages } from "@/lib/packages";
import { DISCORD_DM, EMAIL, STATUS_URL } from "@/lib/site";

function QuoteForm({ type, setType }: { type: SiteType; setType: (t: SiteType) => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const text = `Ad: ${name.trim()}\nSite türü: ${type}\n\n${message.trim()}`;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = { name: name.trim() ? undefined : "Sana nasıl hitap edeceğimizi yaz.", message: message.trim() ? undefined : "Ne istediğini birkaç cümleyle yaz." };
    setErrors(next);
    if (next.name || next.message) { (e.currentTarget.elements.namedItem(next.name ? "ad" : "mesaj") as HTMLElement | null)?.focus(); return; }
    setSent(true);
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Web sitesi teklifi: ${type}`)}&body=${encodeURIComponent(text)}`;
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="ad">Adın</label>
        <input id="ad" name="ad" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "ad-hata" : undefined} />
        {errors.name && <p id="ad-hata" className="field__error">{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor="tur">Ne için?</label>
        <select id="tur" name="tur" value={type} onChange={(e) => setType(e.target.value as SiteType)}>{SITE_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      <div className="field">
        <label htmlFor="mesaj">Ne istiyorsun?</label>
        <textarea id="mesaj" name="mesaj" rows={6} maxLength={1500} value={message} onChange={(e) => setMessage(e.target.value)} aria-invalid={!!errors.message} aria-describedby={errors.message ? "mesaj-hata" : "mesaj-ipucu"} />
        {errors.message ? <p id="mesaj-hata" className="field__error">{errors.message}</p> : <p id="mesaj-ipucu" className="field__hint">Örneğin: Menümüz, saatlerimiz ve adresimiz olsun. Logomuz ve fotoğraflarımız hazır.</p>}
      </div>
      <button className="btn" type="submit">E-postayı hazırla</button>
      <p className="muted">Bu form bize kendiliğinden bir şey göndermez ve yazdıkların sitede saklanmaz. Kendi e-posta uygulaman hazır mesajla açılır, göndermek sana kalır.</p>
      <div role="status">
        {sent && (
          <div className="notice">
            <p>E-posta uygulaman açılmadıysa mesajı kopyalayıp <a href={`mailto:${EMAIL}`}>{EMAIL}</a> adresine ya da <Ext href={DISCORD_DM}>Discord'dan</Ext> gönderebilirsin.</p>
            <button type="button" className="btn btn--quiet btn--small" onClick={() => navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined)}>{copied ? "Kopyalandı" : "Mesajı kopyala"}</button>
          </div>
        )}
      </div>
    </form>
  );
}

export default function SitePage() {
  const packages = usePackages();
  const sites = packages.filter((p) => p.category === "site"), bundles = packages.filter((p) => p.category === "tam");
  const [type, setType] = useState<SiteType>(SITE_TYPES[0]);

  return (
    <>
      <section className="hero hero--page">
        <div className="wrap">
          <h1>Müşterin aradığını telefonda hemen bulsun.</h1>
          <p className="hero__text">İşletmeler ve topluluklar için web sitesi yapıyoruz. Metin ve fotoğraflarını gönderirsin, siteyi yayına almadan önce görüp düzeltme istersin.</p>
          <div className="actions">
            <A className="btn" href="/web-sitesi#teklif">Teklif al</A>
            <A className="btn btn--quiet" href="/web-sitesi#paketler">Fiyatlara bak</A>
          </div>
        </div>
      </section>

      <Section id="kimler" title="Kimin için, neler olur?" lead="Kendine en yakın olanı aç.">
        <div className="faq">
          {AUDIENCES.map((a, i) => {
            const p = packages.find((x) => x.key === a.pkg);
            return (
              <details key={a.type} className="faq__item" open={i === 0}>
                <summary>{a.type}</summary>
                <dl className="facts">
                  <div><dt>Sitede olanlar</dt><dd>{a.shows}</dd></div>
                  <div><dt>Uygun paket</dt><dd>{p ? `${p.name}, ${formatPrice(p.price)}` : "Teklifle belirlenir"}</dd></div>
                  <div><dt>Süre</dt><dd>{a.time}, içerik elimize ulaştıktan sonra</dd></div>
                  <div><dt>Dahil</dt><dd>Tasarım, telefona uyum, 1 yıl barındırma, SSL, 2 tur düzeltme</dd></div>
                  <div><dt>Dahil değil</dt><dd>Alan adı ücreti, fotoğraf çekimi. {a.extra}</dd></div>
                </dl>
                <A className="link" href="/web-sitesi#teklif" onClick={() => setType(a.type)}>{a.type} için teklif al</A>
              </details>
            );
          })}
        </div>
      </Section>

      <Section id="paketler" title="Site paketleri" lead="Tanıtım ve Topluluk sitesi tek sefer ödenir. Alan adı ücreti fiyatlara dahil değildir.">
        <div className="tiers">
          {sites.map((p) => (
            <article key={p.key} className="card">
              <h3>{p.name}</h3>
              <p className="card__price"><strong>{p.price === "Teklif" ? "Kapsama göre fiyat" : priceLabel(p)}</strong></p>
              <p>{p.description}</p>
              <ul className="ticks">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <A className="link" href="/web-sitesi#teklif">Teklif al</A>
            </article>
          ))}
        </div>
      </Section>

      {bundles.length > 0 && (
        <Section id="birlikte" title="Bot ve site birlikte">
          <div className="bundles">
            {bundles.map((p) => (
              <div key={p.key} className="bundles__row">
                <h3>{p.name}</h3>
                <p>{p.description} {p.features.join(". ")}.</p>
                <p className="bundles__price">{priceLabel(p)}</p>
                <OrderLink pkg={p} />
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title="Yaptığımız bir iş" lead="Şimdilik burada yalnızca kendi yapıp kullandığımız bir sayfa var.">
        <figure className="shot shot--wide">
          <Ext href={STATUS_URL}><img src="/urun/durum-sayfasi.webp" alt="Göktürk Labs sistem durumu sayfası: hizmetlerin çalışma durumu ve son günlerin kaydı" width={1100} height={728} loading="lazy" /></Ext>
          <figcaption>Kendi durum sayfamız. Botları ve siteyi üç dakikada bir dışarıdan kontrol eder. <Ext href={STATUS_URL}>Sayfayı aç</Ext></figcaption>
        </figure>
      </Section>

      <Section id="sss" title="Site hakkında sorular"><FaqList items={SITE_FAQ} /></Section>

      <Section id="teklif" title="Teklif al" lead="Yazdıklarına göre fiyatı ve süreyi e-postayla iletiriz. Teklif istemek seni bir şeye bağlamaz.">
        <QuoteForm type={type} setType={setType} />
      </Section>
    </>
  );
}
