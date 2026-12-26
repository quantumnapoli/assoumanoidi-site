"use client";

import { useEffect, useMemo, useState } from "react";
import type { Modello } from "../dati";
import type { Lingua } from "../lingue";
import { fmt, lab, MAX_CONFRONTO, norm, SPECS, STATI, TIPI } from "../modelli-comuni";

export type VoceModello = Pick<Modello, "slug" | "name" | "kind" | "status" | "year"> & {
  azienda: string; paese: string; scheda: boolean; prezzo: string | null; specs: Pick<Modello["specs"], "height_cm" | "weight_kg" | "dof">;
};

const T = {
  it: {
    cerca: "Cerca modello, azienda o paese", stato: "Tutti gli stati", tipo: "Tutti i tipi", ordina: "Ordina", prezzoSolo: "Con prezzo pubblico", azzera: "Azzera",
    ordini: { azienda: "Per azienda", alti: "Dal più alto", bassi: "Dal più basso", leggeri: "Dal più leggero", recenti: "Dal più recente" },
    modello: "Modello", azienda: "Azienda", statoCol: "Stato", prezzo: "Prezzo", confronta: "Confronta", prep: "scheda in preparazione", vuoto: "Nessun modello con questi filtri.",
    modelli: ["modello", "modelli"], altri: (n: number) => `Mostra tutti (altri ${n})`, togli: "Togli", vassoio: "Modelli da confrontare",
    ancora: "Scegline almeno un altro", pieno: `Massimo ${MAX_CONFRONTO} modelli`, svuota: "Svuota",
  },
  en: {
    cerca: "Search model, company or country", stato: "All statuses", tipo: "All types", ordina: "Sort", prezzoSolo: "With a public price", azzera: "Reset",
    ordini: { azienda: "By company", alti: "Tallest first", bassi: "Shortest first", leggeri: "Lightest first", recenti: "Newest first" },
    modello: "Model", azienda: "Company", statoCol: "Status", prezzo: "Price", confronta: "Compare", prep: "specs in preparation", vuoto: "No models match these filters.",
    modelli: ["model", "models"], altri: (n: number) => `Show all (${n} more)`, togli: "Remove", vassoio: "Models to compare",
    ancora: "Pick at least one more", pieno: `${MAX_CONFRONTO} models at most`, svuota: "Clear",
  },
} as const;

type Ordine = keyof (typeof T)["it"]["ordini"];
const PRIMI = 40;

/**
 * Elenco dei modelli: si filtra mentre si scrive. Tutte le righe sono sempre nell'HTML (quelle oltre le prime 40 solo
 * nascoste), così i motori di ricerca trovano i link a ogni scheda.
 */
export function TabellaModelli({ voci, lingua, base }: { voci: VoceModello[]; lingua: Lingua; base: string }) {
  const t = T[lingua];
  const [q, setQ] = useState("");
  const [stato, setStato] = useState("");
  const [tipo, setTipo] = useState("");
  const [ordine, setOrdine] = useState<Ordine>("azienda");
  const [prezzo, setPrezzo] = useState(false);
  const [tutte, setTutte] = useState(false);
  const [scelti, setScelti] = useState<string[]>([]);

  // i vecchi link con i filtri nell'indirizzo continuano a valere
  useEffect(() => {
    const p = new URLSearchParams(location.search);
    setQ(p.get("q") ?? "");
    if (STATI[p.get("stato") ?? ""]) setStato(p.get("stato")!);
    if (TIPI[p.get("tipo") ?? ""]) setTipo(p.get("tipo")!);
  }, []);

  const mostrati = useMemo(() => {
    const parole = norm(q).split(/\s+/).filter(Boolean);
    const r = voci.filter((m) => (!stato || m.status === stato) && (!tipo || m.kind === tipo) && (!prezzo || m.prezzo)
      && parole.every((w) => norm(`${m.name} ${m.azienda} ${m.paese}`).includes(w)));
    // chi non ha il dato su cui si ordina va in fondo, qualunque sia il verso
    const per = (v: (m: VoceModello) => number | null, verso: 1 | -1) =>
      r.sort((a, b) => { const x = v(a), y = v(b); return x == null ? (y == null ? 0 : 1) : y == null ? -1 : (x - y) * verso; });
    if (ordine === "alti") return per((m) => m.specs.height_cm, -1);
    if (ordine === "bassi") return per((m) => m.specs.height_cm, 1);
    if (ordine === "leggeri") return per((m) => m.specs.weight_kg, 1);
    if (ordine === "recenti") return per((m) => m.year, -1);
    return r;
  }, [voci, q, stato, tipo, prezzo, ordine]);

  const filtrato = !!(q.trim() || stato || tipo || prezzo);
  const limite = tutte || filtrato ? Infinity : PRIMI;
  const nomi = new Map(voci.map((m) => [m.slug, m.name]));
  const cambia = (s: string) => setScelti((p) => (p.includes(s) ? p.filter((x) => x !== s) : p.length < MAX_CONFRONTO ? [...p, s] : p));

  return (
    <>
      <div className="au-mod-filtri" role="search">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.cerca} aria-label={t.cerca} />
        <select value={stato} onChange={(e) => setStato(e.target.value)} aria-label={t.statoCol}><option value="">{t.stato}</option>{Object.entries(STATI).map(([k, v]) => <option key={k} value={k}>{v[lingua]}</option>)}</select>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label={t.tipo}><option value="">{t.tipo}</option>{Object.entries(TIPI).map(([k, v]) => <option key={k} value={k}>{v[lingua]}</option>)}</select>
        <select value={ordine} onChange={(e) => setOrdine(e.target.value as Ordine)} aria-label={t.ordina}>{Object.entries(t.ordini).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <button type="button" aria-pressed={prezzo} onClick={() => setPrezzo(!prezzo)}>{t.prezzoSolo}</button>
      </div>
      <p className="au-mod-aiuto" role="status">
        <span className="dati">{mostrati.length} {t.modelli[mostrati.length === 1 ? 0 : 1]}</span>
        {filtrato && <button type="button" className="au-dir-azzera" onClick={() => { setQ(""); setStato(""); setTipo(""); setPrezzo(false); }}>{t.azzera}</button>}
      </p>

      <div className="au-mod-tabella schede">
        <table>
          <thead><tr><th>{t.confronta}</th><th>{t.modello}</th><th>{t.azienda}</th><th>{t.statoCol}</th>{SPECS.slice(0, 3).map((s) => <th key={s.key}>{s[lingua]}</th>)}<th>{t.prezzo}</th></tr></thead>
          <tbody>
            {mostrati.map((m, i) => (
              <tr key={m.slug} className={m.scheda ? "" : "vuota"} hidden={i >= limite}>
                <td className="sel">{m.scheda && <label><input type="checkbox" checked={scelti.includes(m.slug)} disabled={!scelti.includes(m.slug) && scelti.length >= MAX_CONFRONTO} onChange={() => cambia(m.slug)} aria-label={`${t.confronta}: ${m.name}`} /></label>}</td>
                <td className="nome">{m.scheda ? <a href={`${base}/${m.slug}`}><strong>{m.name}</strong></a> : <strong>{m.name}</strong>}{!m.scheda && <span className="au-mod-prep">{t.prep}</span>}</td>
                <td className="az">{m.azienda}</td>
                <td data-et={t.statoCol} data-vuoto={!m.status || undefined}>{lab(STATI, m.status, lingua)}</td>
                {(["height_cm", "weight_kg", "dof"] as const).map((k) => {
                  const s = SPECS.find((x) => x.key === k)!;
                  return <td key={k} className="au-mod-num" data-et={s[lingua]} data-vuoto={m.specs[k] == null || undefined}>{fmt(m.specs[k], s.unit, lingua)}</td>;
                })}
                <td className="au-mod-num" data-et={t.prezzo} data-vuoto={!m.prezzo || undefined}>{m.prezzo ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!mostrati.length && <p className="au-dir-vuoto">{t.vuoto}</p>}
      </div>
      {mostrati.length > limite && <p className="au-altri"><button type="button" className="btn btn-lg btn-linea" onClick={() => setTutte(true)}>{t.altri(mostrati.length - limite)}</button></p>}

      {scelti.length > 0 && (
        <div className="au-vassoio" role="region" aria-label={t.vassoio}>
          <ul>{scelti.map((s) => <li key={s}><button type="button" onClick={() => cambia(s)} aria-label={`${t.togli} ${nomi.get(s)}`}>{nomi.get(s)} <span aria-hidden="true">×</span></button></li>)}</ul>
          {scelti.length < 2 ? <span className="nota">{t.ancora}</span> : (
            <>
              {scelti.length >= MAX_CONFRONTO && <span className="nota">{t.pieno}</span>}
              <a className="btn btn-sm btn-pieno" href={`${base}/${lingua === "it" ? "confronto" : "compare"}?${scelti.map((s) => `m=${encodeURIComponent(s)}`).join("&")}`}>{t.confronta} ({scelti.length})</a>
            </>
          )}
        </div>
      )}
    </>
  );
}
