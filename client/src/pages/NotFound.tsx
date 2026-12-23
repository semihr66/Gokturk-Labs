import { A } from "@/components/ui";

export default function NotFound() {
  return (
    <section className="hero hero--page">
      <div className="wrap">
        <h1>Bu sayfa yok.</h1>
        <p className="hero__text">Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.</p>
        <div className="actions"><A className="btn" href="/">Ana sayfaya dön</A><A className="btn btn--quiet" href="/#iletisim">Bize yaz</A></div>
      </div>
    </section>
  );
}
