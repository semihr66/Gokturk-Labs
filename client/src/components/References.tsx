import { useEffect, useState } from "react";
import { Ext } from "./ui";
import { QUOTE, REFERENCES, type Reference } from "@/lib/content";

/** Botu kullanan sunucular. Üye sayısı Discord'un açık davet bilgisinden gelir (/api/references). */
export default function References() {
  const [refs, setRefs] = useState<Reference[]>(REFERENCES);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/references", { signal: c.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!Array.isArray(d?.references)) return;
        setRefs(REFERENCES.map((r) => {
          const live = d.references.find((x: Reference) => x?.key === r.key);
          return typeof live?.members === "number" ? { ...r, members: live.members } : r;
        }));
      })
      .catch(() => undefined);
    return () => c.abort();
  }, []);
  return (
    <>
      <ul className="refs">
        {refs.map((r) => (
          <li key={r.key} className="refs__row">
            <img src={`/ref/${r.key}.webp`} alt={`${r.name} logosu`} width={56} height={56} loading="lazy" />
            <div className="refs__name"><h3>{r.name}</h3><p>{r.kind}{r.members !== null && <>, {r.members} üye</>}</p></div>
            <p className="refs__mods">Discord botu: {r.modules.join(", ").toLocaleLowerCase("tr-TR")}</p>
            <Ext className="link" href={r.invite} aria-label={`${r.name} Discord sunucusunu aç (yeni sekme)`}>Sunucuyu aç</Ext>
          </li>
        ))}
      </ul>
      <figure className="quote">
        <blockquote>“{QUOTE.text}”</blockquote>
        <figcaption>{QUOTE.by}. {QUOTE.source}.</figcaption>
      </figure>
    </>
  );
}
