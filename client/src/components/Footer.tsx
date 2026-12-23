import { A, Ext, Required } from "./ui";
import { DISCORD_INVITE, EMAIL, GITHUB, STATUS_URL, UPDATED } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="ata">
          <p className="ata__top">Büyük Önder</p>
          <p className="ata__name">Mustafa Kemal Atatürk</p>
          <p className="ata__years">1881–193<span>∞</span></p>
          <p className="ata__note">Saygı ve minnetle...</p>
        </div>
        <div className="footer__cols">
          <div>
            <p className="footer__brand">Göktürk Labs</p>
            <p>İşletmeci: <Required field="operator" /></p>
          </div>
          <nav aria-label="Hizmetler">
            <A href="/discord-bot">Discord Botu</A>
            <A href="/web-sitesi">Web Sitesi</A>
            <Ext href={STATUS_URL}>Sistem durumu</Ext>
          </nav>
          <nav aria-label="İletişim">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <Ext href={DISCORD_INVITE}>Discord sunucumuz</Ext>
            <Ext href={GITHUB}>GitHub</Ext>
          </nav>
          <nav aria-label="Yasal">
            <A href="/gizlilik-politikasi">Gizlilik Politikası</A>
            <A href="/hizmet-sartlari">Hizmet Şartları</A>
          </nav>
        </div>
        <p className="footer__end">© 2026 Göktürk Labs. Son güncelleme: <time dateTime={UPDATED.iso}>{UPDATED.text}</time></p>
      </div>
    </footer>
  );
}
