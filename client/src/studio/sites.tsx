/* Örnek site parçaları: web sitesi hizmetinin vitrini. İçerikler örnektir (gerçek müşteri değil). */

export function SiteRestaurant() {
  const menu: [string, string, string][] = [
    ["Mercimek çorbası", "Tereyağlı, limonlu", "₺95"],
    ["Hünkâr beğendi", "Közlenmiş patlıcan, kuzu", "₺420"],
    ["Fırın sütlaç", "Günlük, sınırlı", "₺120"],
    ["Kuzu tandır", "Pilav ve közlenmiş biber", "₺480"],
    ["Ayran", "Yayık, köpüklü", "₺45"],
  ];
  return (
    <div className="ui-site" data-ui style={{ background: "#f4efe6", color: "#2a1d14" }}>
      <div className="ui-site__bar" style={{ background: "#2a1d14", color: "#f4efe6" }}>
        Lokanta Kervan<nav><span>Menü</span><span>Rezervasyon</span><span>Ulaşım</span></nav>
      </div>
      <div className="ui-site__body">
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Bugünün menüsü</div>
        {menu.map(([n, d, p]) => (
          <div key={n} style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "baseline" }}>
            <div><div style={{ fontWeight: 700 }}>{n}</div><div style={{ opacity: .7 }}>{d}</div></div>
            <div style={{ fontWeight: 700 }}>{p}</div>
          </div>
        ))}
        <div style={{ opacity: .75 }}>Her gün 11:00–23:00 · Moda, Kadıköy</div>
        <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
          <span style={{ background: "#b4472d", color: "#fff", padding: "7px 12px", fontWeight: 700 }}>Masa ayırt</span>
          <span style={{ background: "#e4dccd", padding: "7px 12px", fontWeight: 600 }}>Yol tarifi</span>
        </div>
      </div>
    </div>
  );
}

export function SiteBusiness() {
  return (
    <div className="ui-site" data-ui style={{ background: "#ffffff", color: "#0f172a" }}>
      <div className="ui-site__bar" style={{ borderBottom: "1px solid #e2e8f0" }}>
        Yıldız Oto Servis<nav><span>Hizmetler</span><span>Fiyatlar</span><span>İletişim</span></nav>
      </div>
      <div className="ui-site__body">
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.1 }}>Aracın aynı gün teslim</div>
        <div style={{ opacity: .75 }}>Periyodik bakım, fren, lastik ve klima. Randevunu telefondan değil, buradan al.</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {[["Periyodik bakım", "₺2.400'den"], ["Lastik değişimi", "₺600"], ["Klima gazı", "₺900"], ["Fren balatası", "₺1.300'den"]].map(([a, b]) => (
            <div key={a} style={{ background: "#f1f5f9", padding: 10 }}><div style={{ fontWeight: 700 }}>{a}</div><div style={{ opacity: .7 }}>{b}</div></div>
          ))}
        </div>
        <span style={{ background: "#1d4ed8", color: "#fff", padding: "8px 12px", fontWeight: 700, justifySelf: "start" }}>Randevu al</span>
      </div>
    </div>
  );
}

export function SitePortfolio() {
  return (
    <div className="ui-site" data-ui style={{ background: "#111111", color: "#f5f5f5" }}>
      <div className="ui-site__bar">Elif Arslan<nav><span>İşler</span><span>Hakkımda</span><span>İletişim</span></nav></div>
      <div className="ui-site__body">
        <div style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>Fotoğraf, İzmir</div>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 6 }}>
          <img src="/img/orhun-vadisi.jpg" alt="" style={{ width: "100%", height: 110, objectFit: "cover" }} />
          <img src="/img/tonyukuk-bozkir.jpg" alt="" style={{ width: "100%", height: 110, objectFit: "cover" }} />
        </div>
        <div style={{ opacity: .7 }}>Takvimde Mart ayı için 3 gün boş.</div>
      </div>
    </div>
  );
}

export function SiteServer({ players = 128 }: { players?: number }) {
  return (
    <div className="ui-site" data-ui style={{ background: "#0c1410", color: "#e7f3ea" }}>
      <div className="ui-site__bar" style={{ background: "#13241a" }}>
        Sunucun Network<nav><span>Kurallar</span><span>Yetkililer</span><span>Mağaza</span></nav>
      </div>
      <div className="ui-site__body">
        <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Survival · Skyblock · Etkinlik</div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={{ background: "#1f3a2a", padding: "7px 12px" }}>play.sunucun.com</span>
          <span style={{ background: "#5865f2", color: "#fff", padding: "7px 12px", fontWeight: 700 }}>Discord'a katıl</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div style={{ background: "#13241a", padding: 10 }}>
            <div style={{ opacity: .75 }}>Sunucu açık</div>
            <div style={{ fontSize: 24, fontWeight: 800 }}>{players} <span style={{ fontSize: 13, opacity: .6 }}>/ 500 oyuncu</span></div>
          </div>
          <div style={{ background: "#13241a", padding: 10 }}>
            <div style={{ opacity: .75 }}>Yetkililer, Discord'dan</div>
            <div>Kurucu · Yönetici · 4 moderatör</div>
          </div>
        </div>
      </div>
    </div>
  );
}
