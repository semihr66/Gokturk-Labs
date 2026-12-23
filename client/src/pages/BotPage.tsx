import { lazy, Suspense, useEffect, useState } from "react";
import { Check, Minus } from "lucide-react";
import { A, Ext, FaqList, OrderLink, Section } from "@/components/ui";
import { BOT_FAQ, MODULE_GROUPS, MODULE_PACKAGE_TEXT, OTHER_MODULES } from "@/lib/content";
import { BOT_KEYS, COMPARE, priceLabel, usePackages, type SitePackage } from "@/lib/packages";
import { DISCORD_INVITE } from "@/lib/site";

const DiscordDemo = lazy(() => import("@/components/DiscordDemo"));

const Cell = ({ v }: { v: string | boolean }) =>
  typeof v === "string" ? <>{v}</> : v ? <><Check size={18} aria-hidden="true" className="yes" /><span className="sr-only">Var</span></> : <><Minus size={18} aria-hidden="true" className="no" /><span className="sr-only">Yok</span></>;

function Packages() {
  const packages = usePackages().filter((p) => p.category === "bot");
  const cols = BOT_KEYS.map((key, i) => ({ i, pkg: packages.find((p) => p.key === key) })).filter((c): c is { i: number; pkg: SitePackage } => !!c.pkg);
  /* Panelden sonradan eklenen, tabloda karşılığı olmayan paketler. */
  const extra = packages.filter((p) => !(BOT_KEYS as readonly string[]).includes(p.key));
  return (
    <>
      <table className="compare">
        <caption className="sr-only">Discord botu paketlerinin karşılaştırması</caption>
        <thead>
          <tr>
            <td />
            {cols.map(({ pkg }) => <th key={pkg.key} scope="col"><span className="compare__name">{pkg.name}</span><span className="compare__price">{priceLabel(pkg)}</span></th>)}
          </tr>
        </thead>
        <tbody>
          {COMPARE.map((row) => (
            <tr key={row.label}><th scope="row">{row.label}</th>{cols.map(({ i, pkg }) => <td key={pkg.key}><Cell v={row.values[i]!} /></td>)}</tr>
          ))}
          <tr className="compare__order"><th scope="row">Sipariş</th>{cols.map(({ pkg }) => <td key={pkg.key}><OrderLink pkg={pkg} /></td>)}</tr>
        </tbody>
      </table>
      <div className="plans">
        {[...cols.map((c) => c.pkg), ...extra].map((p) => (
          <article key={p.key} className={`card${extra.includes(p) ? " is-extra" : ""}`}>
            <h3>{p.name}</h3>
            <p className="card__price"><strong>{priceLabel(p)}</strong></p>
            <p>{p.description}</p>
            <ul className="ticks">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <OrderLink pkg={p} />
          </article>
        ))}
      </div>
    </>
  );
}

/** Gösteri sadece tarayıcıda çizilir; yeri baştan ayrılır ki sayfa zıplamasın. */
function Demo() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const wait = <div className="demo__wait" />;
  return <div className="demo">{ready ? <Suspense fallback={wait}><DiscordDemo /></Suspense> : wait}</div>;
}

export default function BotPage() {
  return (
    <>
      <section className="hero hero--page">
        <div className="wrap">
          <h1>Sunucundaki tekrar eden işleri bota bırak.</h1>
          <p className="hero__text">Kayıt, moderasyon, destek talebi ve log gibi işleri sunucuna göre kuruyoruz. Bot bizim sunucumuzda çalışır, sen Discord'dan kullanırsın.</p>
          <div className="actions">
            <A className="btn" href="/discord-bot#paketler">Paketleri karşılaştır</A>
            <Ext className="btn btn--quiet" href={DISCORD_INVITE}>Discord'dan sor</Ext>
          </div>
        </div>
      </section>

      <Section title="Botla günlük işler" lead="Bir üyenin ve yetkilinin gördüğü akışın gösterimi. Sunucu, isimler ve şarkılar örnektir.">
        <Demo />
      </Section>

      <Section id="moduller" title="Modüller" lead="Modüller tek tek açılıp kapanır. Paketin kaç modül hakkı verdiği aşağıdaki tabloda.">
        <div className="modules">
          {MODULE_GROUPS.map((g) => (
            <div key={g.title} className="modules__group">
              <div className="modules__head"><h3>{g.title}</h3><p>{g.note}</p></div>
              <dl>
                {g.items.map((m) => <div key={m.name}><dt>{m.name}</dt><dd>{m.desc}<span className="modules__pkg">{MODULE_PACKAGE_TEXT[m.pkg]}</span></dd></div>)}
              </dl>
            </div>
          ))}
        </div>
        <p className="muted">Bunların dışında: {OTHER_MODULES}.</p>
        <figure className="shot"><img src="/urun/hosgeldin-karti.webp" alt="Botun karşılama görseli: yeni üyenin adı, kaçıncı üye olduğu ve davet eden kişi" width={900} height={500} loading="lazy" /><figcaption>Karşılama modülünün ürettiği görsel, örnek üyeyle.</figcaption></figure>
      </Section>

      <Section id="paketler" title="Paketler" lead="Fiyatlar aylıktır, barındırma dahildir. Siparişten önce kapsamı ve tutarı yazılı olarak netleştiririz.">
        <Packages />
        <p className="muted">Sipariş vermeden önce <A href="/hizmet-sartlari">Hizmet Şartları</A> ve <A href="/gizlilik-politikasi">Gizlilik Politikası</A>'nı oku. Bot ve siteyi birlikte almak istersen <A href="/web-sitesi#birlikte">ortak paketlere</A> bak.</p>
      </Section>

      <Section id="sss" title="Bot hakkında sorular"><FaqList items={BOT_FAQ} /></Section>
    </>
  );
}
