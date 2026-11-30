"use client";

import { useMemo, useState } from "react";
import { MONDO_H, MONDO_PAESI, MONDO_PUNTI, MONDO_W } from "../mappa-mondo";
import type { RigaDirectory } from "../societa-en";

/**
 * La mappa della directory: un planisfero a puntini con una bolla d'oro per paese,
 * grande quanto il numero di costruttori (area proporzionale). Accanto, la classifica
 * della concentrazione. Un clic su una bolla o su una riga filtra la directory per quel paese.
 */
export function MappaAziende({
  righe,
  scelto,
  onScegli,
  lingua,
}: {
  righe: RigaDirectory[];
  /** paese scelto (nome italiano) o null */
  scelto: string | null;
  onScegli: (paeseIt: string | null) => void;
  lingua: string;
}) {
  const en = lingua === "en";
  const [sopra, setSopra] = useState<string | null>(null);

  const paesi = useMemo(() => {
    const m = new Map<string, { it: string; nome: string; n: number; aziende: string[] }>();
    for (const r of righe) {
      r.paeseIt.forEach((it, i) => {
        const nome = r.paese.split(" / ")[i] ?? it;
        const v = m.get(it) ?? { it, nome, n: 0, aziende: [] };
        v.n += 1;
        v.aziende.push(r.nome);
        m.set(it, v);
      });
    }
    return [...m.values()].sort((a, b) => b.n - a.n);
  }, [righe]);

  const totale = righe.length;
  const max = paesi[0]?.n ?? 1;
  const raggio = (n: number) => 5 + Math.sqrt(n / max) * 42;
  const sullaCarta = paesi.filter((p) => MONDO_PAESI[p.it]);
  const attivo = sopra ?? scelto;
  const info = paesi.find((p) => p.it === attivo);
  const quota = (n: number) => `${Math.round((n / totale) * 100)}%`;

  return (
    <section className="au-mappa" aria-label={en ? "Map of humanoid builders by country" : "Mappa dei costruttori per paese"}>
      <div className="au-mappa-carta">
        <svg viewBox={`0 0 ${MONDO_W} ${MONDO_H}`} role="img" aria-label={en ? "World map" : "Planisfero"}>
          <path className="au-mappa-terre" d={MONDO_PUNTI} />
          {/* le bolle più grandi sotto, così le piccole restano cliccabili */}
          {sullaCarta.map((p) => {
            const [x, y] = MONDO_PAESI[p.it];
            const r = raggio(p.n);
            const acceso = attivo === p.it;
            return (
              <g
                key={p.it}
                className={`au-mappa-bolla${acceso ? " attiva" : ""}${attivo && !acceso ? " spenta" : ""}`}
                transform={`translate(${x} ${y})`}
                onPointerEnter={() => setSopra(p.it)}
                onPointerLeave={() => setSopra(null)}
                onClick={() => onScegli(scelto === p.it ? null : p.it)}
                role="button"
                tabIndex={0}
                aria-label={`${p.nome}: ${p.n}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onScegli(scelto === p.it ? null : p.it);
                  }
                }}
              >
                <circle className="alone" r={r * 1.9} />
                <circle className="disco" r={r} />
                <circle className="nucleo" r={Math.max(2.2, r * 0.18)} />
                {p.n >= Math.max(3, max * 0.06) && (
                  <text className="numero" y={r + 15}>
                    {p.n}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className={`au-mappa-info${info ? " vis" : ""}`} aria-live="polite">
          {info && (
            <>
              <strong>{info.nome}</strong>
              <span className="dati">
                {info.n} · {quota(info.n)}
              </span>
              <em>
                {info.aziende.slice(0, 5).join(", ")}
                {info.aziende.length > 5 ? (en ? ` and ${info.aziende.length - 5} more` : ` e altri ${info.aziende.length - 5}`) : ""}
              </em>
            </>
          )}
        </div>
      </div>

      <ol className="au-mappa-classifica">
        {paesi.slice(0, 10).map((p) => (
          <li key={p.it}>
            <button
              type="button"
              className={scelto === p.it ? "attiva" : undefined}
              onClick={() => onScegli(scelto === p.it ? null : p.it)}
              onPointerEnter={() => setSopra(p.it)}
              onPointerLeave={() => setSopra(null)}
            >
              <span className="nome">{p.nome}</span>
              <span className="barra" aria-hidden="true">
                <i style={{ width: `${(p.n / max) * 100}%` }} />
              </span>
              <span className="dati">{p.n}</span>
            </button>
          </li>
        ))}
        {paesi.length > 10 && (
          <li className="altri">
            {en
              ? `+ ${paesi.length - 10} more countries`
              : `+ altri ${paesi.length - 10} paesi`}
          </li>
        )}
      </ol>
    </section>
  );
}
