import type { Lingua } from "./lingue";

/** Etichette, unità e formati dei modelli: condivisi fra pagine, componenti interattivi e immagini di anteprima. */

export const SPECS = [
  { key: "height_cm", it: "Altezza", en: "Height", unit: "cm" },
  { key: "weight_kg", it: "Peso", en: "Weight", unit: "kg" },
  { key: "dof", it: "Gradi di libertà", en: "Degrees of freedom", unit: "" },
  { key: "payload_kg", it: "Carico utile", en: "Payload", unit: "kg" },
  { key: "battery_h", it: "Autonomia", en: "Battery life", unit: "h" },
  { key: "speed_ms", it: "Velocità massima", en: "Top speed", unit: "m/s" },
] as const;

export const STATI: Record<string, { it: string; en: string }> = {
  "in vendita": { it: "In vendita", en: "On sale" }, "pre-ordine": { it: "Pre-ordine", en: "Pre-order" },
  pilota: { it: "In pilota", en: "Pilot" }, prototipo: { it: "Prototipo", en: "Prototype" },
  annunciato: { it: "Annunciato", en: "Announced" }, ritirato: { it: "Ritirato", en: "Discontinued" },
};
export const TIPI: Record<string, { it: string; en: string }> = {
  umanoide: { it: "Umanoide", en: "Humanoid" }, "umanoide su ruote": { it: "Umanoide su ruote", en: "Wheeled humanoid" },
  "parte superiore": { it: "Solo busto", en: "Upper body" }, mano: { it: "Mano robotica", en: "Robotic hand" }, altro: { it: "Altro", en: "Other" },
};
export const NATURE: Record<string, { it: string; en: string }> = {
  dichiarato: { it: "dichiarato dal produttore", en: "manufacturer's claim" },
  "test indipendente": { it: "test indipendente", en: "independent test" }, dimostrato: { it: "dimostrato", en: "demonstrated" },
};

export const MAX_CONFRONTO = 4;

export const fmt = (v: number | null, unit: string, l: Lingua) =>
  v === null ? "—" : `${v.toLocaleString(l === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: 2 })}${unit ? ` ${unit}` : ""}`;
export const lab = (m: Record<string, { it: string; en: string }>, k: string | null, l: Lingua) => (k ? m[k]?.[l] ?? k : "—");
export const norm = (s: string) => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Prezzo = { text: string; value: number | null; currency: string; eur: number | null } | null;

const cifra = (v: number, valuta: string, l: Lingua) => {
  const n = v.toLocaleString(l === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: 0, useGrouping: "always" });
  const segno = { USD: "$", EUR: "€", CNY: "yuan" }[valuta] ?? valuta;
  return l === "it" || segno.length > 1 ? `${n}\u00a0${segno}` : `${segno}${n}`;
};
/** «$173K»: la fonte stessa dà una cifra tonda. */
const tonda = (p: NonNullable<Prezzo>) => /\dk\b/i.test(p.text);

/** Prezzo in euro; «≈» quando la cifra è convertita dal cambio o la fonte la dà arrotondata. */
export function prezzo(p: Prezzo, l: Lingua): string {
  if (!p) return "—";
  if (p.eur == null) return prezzoFonte(p, l);
  return `${p.currency !== "EUR" || tonda(p) ? "≈\u00a0" : ""}${cifra(p.eur, "EUR", l)}`;
}

/** Lo stesso prezzo nella valuta della fonte, in un formato solo («$20,000», «78 000 USD» e «$173K» arrivano ognuno a modo suo). */
export const prezzoFonte = (p: NonNullable<Prezzo>, l: Lingua): string =>
  p.value == null ? p.text : `${tonda(p) ? "≈\u00a0" : ""}${cifra(p.value, p.currency, l)}`;
