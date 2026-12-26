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
