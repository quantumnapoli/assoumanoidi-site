"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Lingua } from "../lingue";
import { Condividi } from "./Condividi";
import { Sagoma, type TipoSagoma } from "./Sagoma";

export type RobotAlto = { slug: string; nome: string; azienda: string; cm: number; tipo: TipoSagoma };

const T = {
  it: {
    tu: "Tu", altezza: "La tua altezza", superi: (a: number, b: number) => `Superi in altezza ${a} robot su ${b}.`,
    occhi: "Ti guardano dritto negli occhi", nessuno: "Nessun robot censito è alto quanto te, centimetro più centimetro meno.",
    fila: "Robot umanoidi in ordine di altezza", condividi: (cm: number) => `Io sono ${cm} cm: guarda quanto sono alti i robot umanoidi accanto a me.`,
    trovami: "Torna da me",
  },
  en: {
    tu: "You", altezza: "Your height", superi: (a: number, b: number) => `You are taller than ${a} of ${b} robots.`,
    occhi: "They look you straight in the eye", nessuno: "No robot in our records is as tall as you, give or take a centimetre.",
    fila: "Humanoid robots in order of height", condividi: (cm: number) => `I am ${cm} cm tall: see how humanoid robots measure up next to me.`,
    trovami: "Back to me",
  },
} as const;

export const MIN_CM = 100, MAX_CM = 220;
const TETTO = 220;

export function Altezze({ robot, lingua, base }: { robot: RobotAlto[]; lingua: Lingua; base: string }) {
  const t = T[lingua];
  const [cm, setCm] = useState(170);
  const pista = useRef<HTMLOListElement>(null);
  const io = useRef<HTMLLIElement>(null);

  // un link condiviso porta la sua altezza: ?h=172
  useEffect(() => {
    const h = Number(new URLSearchParams(location.search).get("h"));
    if (Number.isInteger(h) && h >= MIN_CM && h <= MAX_CM) setCm(h);
  }, []);

  const piuBassi = robot.filter((r) => r.cm < cm).length;
  const pari = useMemo(() => robot.filter((r) => Math.abs(r.cm - cm) <= 1), [robot, cm]);

  const centra = (dolce: boolean) => {
    const p = pista.current, e = io.current;
    if (p && e) p.scrollTo({ left: e.offsetLeft - p.clientWidth / 2 + e.clientWidth / 2, behavior: dolce ? "smooth" : "instant" });
  };
  useEffect(() => centra(false), [cm]);

  const fila = [...robot.slice(0, piuBassi), null, ...robot.slice(piuBassi)];

  return (
    <div className="au-alt">
      <div className="au-alt-comandi">
        <label htmlFor="au-alt-cm">{t.altezza}</label>
        <output htmlFor="au-alt-cm" className="dati">{cm} cm</output>
        <input id="au-alt-cm" type="range" min={MIN_CM} max={MAX_CM} value={cm} onChange={(e) => setCm(Number(e.target.value))} aria-valuetext={`${cm} cm`} />
        <p aria-live="polite"><strong>{t.superi(piuBassi, robot.length)}</strong></p>
      </div>

      <div className="au-alt-scena">
        <div className="au-alt-righe" aria-hidden="true">
          {[50, 100, 150, 200].map((h) => <i key={h} style={{ bottom: `${(h / TETTO) * 100}%` }}><span>{h} cm</span></i>)}
          <i className="tua" style={{ bottom: `${(cm / TETTO) * 100}%` }} />
        </div>
        <ol className="au-alt-pista" ref={pista} aria-label={t.fila} tabIndex={0}>
          {fila.map((r) => r ? (
            <li key={r.slug}>
              <a href={`${base}/${r.slug}`}>
                <span className="au-alt-corpo"><Sagoma tipo={r.tipo} altezza={`${(r.cm / TETTO) * 100}%`} /></span>
                <b>{r.nome}</b><span>{r.azienda}</span><em className="dati">{r.cm.toLocaleString(lingua === "it" ? "it-IT" : "en-GB")} cm</em>
              </a>
            </li>
          ) : (
            <li key="io" ref={io} className="io">
              <div>
                <span className="au-alt-corpo"><Sagoma tipo="persona" altezza={`${(cm / TETTO) * 100}%`} /></span>
                <b>{t.tu}</b><span>&nbsp;</span><em className="dati">{cm} cm</em>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="au-alt-sotto">
        <div>
          <h2>{t.occhi}</h2>
          {pari.length ? (
            <ul>{pari.map((r) => <li key={r.slug}><a href={`${base}/${r.slug}`}>{r.nome}</a> <span>{r.azienda}, {r.cm.toLocaleString(lingua === "it" ? "it-IT" : "en-GB")} cm</span></li>)}</ul>
          ) : <p>{t.nessuno}</p>}
        </div>
        <div className="au-alt-azioni">
          <button type="button" className="btn btn-sm btn-linea" onClick={() => centra(true)}>{t.trovami}</button>
          <Condividi lingua={lingua} testo={t.condividi(cm)} percorso={`${base}/${lingua === "it" ? "a-grandezza-naturale" : "life-size"}?h=${cm}`} />
        </div>
      </div>
    </div>
  );
}
