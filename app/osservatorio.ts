import { haScheda, slugDi, type Modello, type Produttore } from "./dati";
import type { Lingua } from "./lingue";
import { nomePaese } from "./societa-en";

/**
 * I conti dell'osservatorio: tutto si calcola dalla directory e dalle schede dei modelli, niente è scritto a mano.
 * Le statistiche sulle misure usano solo i modelli che dichiarano quel dato, e la pagina dice sempre quanti sono.
 */

/** Umanoidi interi (su gambe o su ruote): mani robotiche, busti e modelli senza tipo falserebbero altezze e prezzi. */
export const intero = (m: Modello) => m.kind === "umanoide" || m.kind === "umanoide su ruote";
export const conMisura = (l: Modello[], k: keyof Modello["specs"]) =>
  l.filter((m) => haScheda(m) && intero(m) && m.specs[k] != null).sort((a, b) => a.specs[k]! - b.specs[k]!);

export const mediana = (v: number[]) => {
  if (!v.length) return null;
  const s = [...v].sort((a, b) => a - b), i = s.length >> 1;
  return s.length % 2 ? s[i] : Math.round(((s[i - 1] + s[i]) / 2) * 10) / 10;
};

/** Paesi (nome italiano) con le loro aziende; una sede doppia («Francia / Cina») conta per tutti e due. */
export function perPaese(lista: Produttore[]) {
  const m = new Map<string, Produttore[]>();
  for (const p of lista) for (const c of p.paese.split(" / ").filter(Boolean)) m.set(c, [...(m.get(c) ?? []), p]);
  return [...m.entries()].map(([paese, aziende]) => ({ paese, aziende })).sort((a, b) => b.aziende.length - a.aziende.length || a.paese.localeCompare(b.paese, "it"));
}

export function conta(voci: string[]) {
  const m = new Map<string, number>();
  for (const v of voci) if (v) m.set(v, (m.get(v) ?? 0) + 1);
  return [...m.entries()].map(([nome, n]) => ({ nome, n })).sort((a, b) => b.n - a.n);
}

/** Prezzi in dollari di umanoidi interi: le altre valute non si convertono, il cambio invecchia. */
export const prezziUsd = (l: Modello[]) =>
  l.filter((m) => haScheda(m) && intero(m) && m.price?.value && m.price.currency === "USD").sort((a, b) => a.price!.value! - b.price!.value!);

/** Sotto questa soglia la pagina di un paese sarebbe quasi vuota: non esiste. */
export const MINIMO_PAESE = 3;
export const slugPaese = (it: string, l: Lingua) => slugDi(nomePaese(it, l));
export const pagPaese = (it: string, l: Lingua) => `${l === "it" ? "/directory/paese" : "/en/directory/country"}/${slugPaese(it, l)}`;

export const oggi = (l: Lingua) => new Date().toLocaleDateString(l === "it" ? "it-IT" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
