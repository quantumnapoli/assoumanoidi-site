/**
 * Cambio di riferimento della Banca centrale europea: unità di valuta per un euro, un fixing al giorno nei giorni feriali.
 * Se la BCE non risponde o manda qualcosa di inatteso valgono i cambi del 24 dicembre 2026, con la loro data dichiarata.
 */
export type Cambio = { data: string; tassi: Record<string, number> };

const RISERVA: Cambio = { data: "2026-12-24", tassi: { EUR: 1, USD: 1.0695, CNY: 7.1433 } };

export async function cambio(): Promise<Cambio> {
  try {
    const r = await fetch("https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml", { next: { revalidate: 21600 }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) return RISERVA;
    const xml = await r.text();
    const data = /time=['"](\d{4}-\d{2}-\d{2})['"]/.exec(xml)?.[1];
    const tassi: Record<string, number> = { EUR: 1 };
    for (const [, v, t] of xml.matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g)) if (Number(t) > 0) tassi[v] = Number(t);
    return data && tassi.USD && tassi.CNY ? { data, tassi } : RISERVA;
  } catch {
    return RISERVA;
  }
}

/** Euro arrotondati alle centinaia (alle decine sotto i 10.000): più cifre darebbero una precisione che il cambio non ha. */
export function inEuro(valore: number, valuta: string, c: Cambio): number | null {
  if (valuta === "EUR") return valore;
  const t = c.tassi[valuta];
  if (!t) return null;
  const e = valore / t, passo = e >= 10000 ? 100 : 10;
  return Math.round(e / passo) * passo;
}
