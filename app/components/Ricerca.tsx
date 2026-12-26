"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { VoceRicerca } from "../ricerca";
import type { Lingua } from "../lingue";
import { norm } from "../modelli-comuni";

const T = {
  it: { campo: "Cerca un robot, un’azienda, una pagina…", vuoto: "Nessun risultato. Prova con il nome di un robot o di un’azienda.", errore: "La ricerca non risponde. Riprova fra poco.", carico: "Carico…", chiudi: "Chiudi la ricerca", ris: "Risultati",
    g: { pagina: "Pagine", modello: "Robot", azienda: "Aziende", notizia: "Notizie" } },
  en: { campo: "Search a robot, a company, a page…", vuoto: "No results. Try the name of a robot or a company.", errore: "Search is not responding. Try again shortly.", carico: "Loading…", chiudi: "Close search", ris: "Results",
    g: { pagina: "Pages", modello: "Robots", azienda: "Companies", notizia: "News" } },
} as const;

/** Ricerca in tutto il sito: lente nella barra, oppure Ctrl/⌘ K. L'indice si scarica solo alla prima apertura. */
export function Ricerca({ lingua, etichetta }: { lingua: Lingua; etichetta: string }) {
  const t = T[lingua];
  const dlg = useRef<HTMLDialogElement>(null);
  const campo = useRef<HTMLInputElement>(null);
  const [indice, setIndice] = useState<(VoceRicerca & { n: string; s: string })[] | null>(null);
  const [errore, setErrore] = useState(false);
  const [q, setQ] = useState("");
  const [qui, setQui] = useState(0);
  const chiesto = useRef(false);

  const apri = () => {
    if (!dlg.current?.open) dlg.current?.showModal();
    campo.current?.select();
    if (chiesto.current) return;
    chiesto.current = true;
    setErrore(false);
    fetch(`/api/ricerca/${lingua}`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: VoceRicerca[]) => setIndice(d.map((v) => ({ ...v, n: norm(v.t), s: norm(`${v.t} ${v.d}`) }))))
      .catch(() => { chiesto.current = false; setErrore(true); });
  };

  useEffect(() => {
    const su = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); apri(); }
    };
    document.addEventListener("keydown", su);
    return () => document.removeEventListener("keydown", su);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const trovati = useMemo(() => {
    if (!indice) return [];
    const nq = norm(q).trim();
    if (!nq) return indice.filter((v) => v.g === "pagina").slice(0, 8);
    const parole = nq.split(/\s+/);
    const punti = (v: { n: string }) => (v.n === nq ? 0 : v.n.startsWith(nq) ? 1 : v.n.includes(nq) ? 2 : 3);
    return indice.filter((v) => parole.every((w) => v.s.includes(w))).sort((a, b) => punti(a) - punti(b)).slice(0, 12);
  }, [indice, q]);

  useEffect(() => setQui(0), [q]);
  useEffect(() => { document.getElementById(`au-ric-${qui}`)?.scrollIntoView({ block: "nearest" }); }, [qui]);

  const tasto = (e: React.KeyboardEvent) => {
    if (!trovati.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setQui((qui + 1) % trovati.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setQui((qui - 1 + trovati.length) % trovati.length); }
    else if (e.key === "Enter") { e.preventDefault(); document.getElementById(`au-ric-${qui}`)?.click(); }
  };

  return (
    <>
      <button type="button" className="nav-cerca" onClick={apri} aria-label={etichetta} title={`${etichetta} (Ctrl K)`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="16.5" y1="16.5" x2="21" y2="21" /></svg>
      </button>
      <dialog ref={dlg} className="au-ric" aria-label={etichetta} onClick={(e) => { if (e.target === dlg.current) dlg.current.close(); }}>
        <div className="au-ric-in">
          <div className="au-ric-testa">
            <input ref={campo} type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={tasto} placeholder={t.campo} aria-label={t.campo}
              role="combobox" aria-expanded={trovati.length > 0} aria-controls="au-ric-lista" aria-activedescendant={trovati.length ? `au-ric-${qui}` : undefined} autoComplete="off" />
            <button type="button" onClick={() => dlg.current?.close()} aria-label={t.chiudi}>×</button>
          </div>
          {errore ? <p>{t.errore}</p> : !indice ? <p>{t.carico}</p> : !trovati.length ? <p>{t.vuoto}</p> : (
            <div id="au-ric-lista" role="listbox" aria-label={t.ris}>
              {trovati.map((v, i) => (
                <a key={v.h + v.t} id={`au-ric-${i}`} role="option" aria-selected={i === qui} tabIndex={-1} href={v.h} onPointerMove={() => i !== qui && setQui(i)} onClick={() => dlg.current?.close()}>
                  <b>{v.t}</b><span>{v.d}</span><em>{t.g[v.g]}</em>
                </a>
              ))}
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
