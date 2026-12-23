import { A, Ext, FaqList, Section } from "@/components/ui";
import References from "@/components/References";
import { HOME_FAQ } from "@/lib/content";
import { cheapest, formatPrice, priceLabel, usePackages } from "@/lib/packages";
import { DISCORD_INVITE, EMAIL, STATUS_URL } from "@/lib/site";

export default function Home() {
  const packages = usePackages();
  const bot = cheapest(packages, "bot"), site = cheapest(packages, "site");
  const free = packages.find((p) => p.category === "bot" && formatPrice(p.price) === "Ücretsiz");
  const bots = packages.filter((p) => p.category === "bot"), sites = packages.filter((p) => p.category === "site");

  return (
    <>
      <section className="hero">
        <div className="wrap hero__grid">
          <div>
            <h1>Discord topluluğun veya işletmen için çalışan dijital sistemler.</h1>
            <p className="hero__text">Discord botları ve mobil uyumlu web siteleri; doğrudan geliştiriciyle, açık fiyatlandırmayla.</p>
            <div className="actions">
              <A className="btn" href="/discord-bot">Discord botlarını incele</A>
              <A className="btn btn--quiet" href="/web-sitesi#teklif">Web sitesi teklifi al</A>
            </div>
            <p className="hero__facts">Botlarımız şu an üç toplulukta çalışıyor. <A href="/#referanslar">Referansları gör</A> ya da <Ext href={STATUS_URL}>canlı durum sayfasına</Ext> bak.</p>
          </div>
          <figure className="hero__art">
            <img src="/urun/cekilis-karti.webp" alt="Botun çekiliş kartı: ödül, katılımcı sayısı ve kalan süre" width={1000} height={380} fetchPriority="high" />
            <img src="/urun/seviye-karti.webp" alt="Botun seviye kartı: üyenin sırası, seviyesi ve puanı" width={860} height={260} />
            <figcaption>Botun ürettiği kartlar. İsimler ve sayılar örnektir.</figcaption>
          </figure>
        </div>
      </section>

      <Section title="Ne yapıyoruz?">
        <div className="services">
          <article className="card">
            <h3>Discord Botu</h3>
            <p className="card__for">Sunucusunda aynı işleri her gün elle yapan topluluklar için.</p>
            <ul className="ticks">
              <li>Kayıt, moderasyon ve destek talepleri kendiliğinden yürür</li>
              <li>Bot bizim sunucumuzda çalışır, ayrıca kiralama yapmazsın</li>
              <li>Sunucuna özel komut yazılabilir</li>
            </ul>
            <p className="card__price">{bot && <>Başlangıç fiyatı <strong>{priceLabel(bot)}</strong>.</>} {free && "Küçük topluluklar için ücretsiz paket var."}</p>
            <A className="link" href="/discord-bot">Modülleri ve paketleri gör</A>
          </article>
          <article className="card">
            <h3>Web Sitesi</h3>
            <p className="card__for">Müşterisi ya da oyuncusu onu internette arayan işletme ve topluluklar için.</p>
            <ul className="ticks">
              <li>Menü, fiyat, adres ve iletişim tek yerde</li>
              <li>Telefonda rahat okunur</li>
              <li>İlk yılın barındırması ve SSL dahil</li>
            </ul>
            <p className="card__price">{site && <>Başlangıç fiyatı <strong>{formatPrice(site.price)}</strong>, tek sefer ödenir.</>}</p>
            <A className="link" href="/web-sitesi">Site türlerini ve fiyatları gör</A>
          </article>
        </div>
      </Section>

      <Section id="nasil" title="Nasıl çalışır?">
        <ol className="steps">
          <li><h3>İhtiyacını anlat</h3><p>Discord'dan ya da e-postayla yazarsın. Hangi paketin yettiğini, fiyatı ve süreyi yazılı olarak söyleriz.</p></li>
          <li><h3>Önce sen gör</h3><p>Botu önce test sunucusunda deneriz. Siteyi yayına almadan önizleme bağlantısından incelersin, düzeltme istersin.</p></li>
          <li><h3>Yayına alalım</h3><p>Botu sunucuna ekleriz ya da siteyi alan adına bağlarız. Sonrasında sorun olursa aynı kişiye yazarsın.</p></li>
        </ol>
      </Section>

      <Section id="referanslar" title="Botumuzu kullanan sunucular" lead="Sunuculara katılıp botu çalışırken görebilirsin. Üye sayıları Discord'dan gelir.">
        <References />
      </Section>

      <Section id="fiyatlar" title="Fiyatlar" lead="Site için alan adı ücreti ve ilk yıldan sonraki barındırma bu fiyatlara dahil değildir.">
        <div className="prices">
          <div>
            <h3>Discord botu</h3>
            <dl>{bots.map((p) => <div key={p.key}><dt>{p.name}</dt><dd>{priceLabel(p)}</dd></div>)}</dl>
            <p>Barındırma tüm paketlere dahildir. <A href="/discord-bot#paketler">Paketleri karşılaştır</A></p>
          </div>
          <div>
            <h3>Web sitesi</h3>
            <dl>{sites.map((p) => <div key={p.key}><dt>{p.name}</dt><dd>{p.price === "Teklif" ? "Kapsama göre" : priceLabel(p)}</dd></div>)}</dl>
            <p>Özel sitede sayfa sayısı ve istenen özellikler değiştiği için fiyat, ihtiyacını yazdıktan sonra verilir. <A href="/web-sitesi#paketler">Neler dahil?</A></p>
          </div>
        </div>
      </Section>

      <Section id="sss" title="Sık sorulanlar"><FaqList items={HOME_FAQ} /></Section>

      <Section id="iletisim" title="İletişim" lead="Ne istediğini birkaç cümleyle yazman yeterli.">
        <div className="contact">
          <p><Ext className="btn" href={DISCORD_INVITE}>Discord sunucumuza katıl</Ext></p>
          <p>Discord kullanmıyorsan: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
        </div>
      </Section>
    </>
  );
}
