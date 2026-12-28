import { haScheda, modelli, produttori } from "../../dati";
import type { Lingua } from "../../lingue";
import { PAGINE } from "../../lingue";
import { lab, STATI, TIPI } from "../../modelli-comuni";
import { SITO } from "../../seo";
import { vista } from "../../societa-en";

export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => ["costruttori", "modelli"].flatMap((f) => ["it", "en"].map((l) => ({ file: `${f}-${l}.csv` })));

/** Una cella che comincia con = + - @ verrebbe eseguita come formula da Excel: l'apostrofo la rende testo. */
const cella = (v: string | number | null | undefined) => {
  if (v == null) return "";
  const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const [, tipo, lingua] = /^(\w+)-(it|en)\.csv$/.exec((await params).file)!;
  const l = lingua as Lingua, it = l === "it";
  let righe: (string | number | null)[][];
  if (tipo === "costruttori") {
    const { lista } = await produttori();
    righe = [it ? ["nome", "paese", "area", "natura", "stadio", "modelli", "impieghi", "sito"] : ["name", "country", "area", "type", "stage", "models", "uses", "website"],
      ...lista.map((p) => vista(p, l)).map((v) => [v.nome, v.paese, v.area, v.tipo, v.stadio, v.modelli.join("; "), v.usi.join("; "), v.sito])];
  } else {
    righe = [it ? ["modello", "azienda", "tipo", "stato", "anno", "altezza_cm", "peso_kg", "gradi_liberta", "carico_kg", "autonomia_h", "velocita_ms", "prezzo_eur", "prezzo_fonte", "valuta_fonte", "scheda", "fonti"]
      : ["model", "company", "type", "status", "year", "height_cm", "weight_kg", "dof", "payload_kg", "battery_h", "speed_ms", "price_eur", "source_price", "source_currency", "page", "sources"],
      ...(await modelli()).filter(haScheda).map((m) => [m.name, m.company.name, m.kind ? lab(TIPI, m.kind, l) : null, m.status ? lab(STATI, m.status, l) : null, m.year,
        m.specs.height_cm, m.specs.weight_kg, m.specs.dof, m.specs.payload_kg, m.specs.battery_h, m.specs.speed_ms, m.price?.eur ?? null, m.price?.value ?? null, m.price?.value ? m.price.currency : null,
        `${SITO}${PAGINE.modelli[l]}/${m.slug}`, m.sources.map((s) => s.url).join(" ")])];
  }
  // il BOM serve a Excel per leggere gli accenti
  return new Response("\ufeff" + righe.map((r) => r.map(cella).join(",")).join("\r\n") + "\r\n", {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="assoumanoidi-${tipo}-${l}.csv"` },
  });
}
