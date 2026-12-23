import { Required } from "@/components/ui";
import { privacySections, termsSections } from "@/lib/policies";
import { UPDATED } from "@/lib/site";

export default function PolicyPage({ type }: { type: "privacy" | "terms" }) {
  const privacy = type === "privacy";
  return (
    <article className="policy wrap">
      <h1>{privacy ? "Gizlilik Politikası" : "Hizmet Şartları"}</h1>
      <p className="muted">Son güncelleme: <time dateTime={UPDATED.iso}>{UPDATED.text}</time></p>
      <p className="lead">{privacy ? "Hangi verileri neden işlediğimizi ve haklarınızı bu sayfada bulabilirsiniz." : "Göktürk Labs hizmetlerini kullanarak aşağıdaki şartları kabul etmiş olursunuz."}</p>
      {(privacy ? privacySections : termsSections).map((s) => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          {s.paragraphs?.map((p) => <p key={p}>{p}</p>)}
          {s.bullets && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
          {s.required?.map((r) => <p key={r.label}>{r.label}: <Required field={r.field} /></p>)}
        </section>
      ))}
    </article>
  );
}
