import { ImageResponse } from "next/og";
import { conti, modelli, modello, produttori } from "../../../dati";
import type { Lingua } from "../../../lingue";
import { fmt, lab, TIPI } from "../../../modelli-comuni";
import { conMisura, intero, mediana } from "../../../osservatorio";
import { inPaese } from "../../../societa-en";
import { trovaPaese } from "../../../views/Paese";
import { MANROPE_500, MANROPE_800 } from "../../font";

/**
 * Immagini di anteprima (1200×630) per i link condivisi. Il testo viene sempre dai dati, mai dall'indirizzo:
 * altrimenti chiunque potrebbe farsi disegnare una frase qualsiasi con il nostro marchio.
 */
export const revalidate = 3600;
export const dynamicParams = true;
export const generateStaticParams = () => [];

type Quadro = { sopra: string; titolo: string; dati: [string, string][] };

async function quadro(tipo: string, slug: string, l: Lingua): Promise<Quadro | null> {
  const it = l === "it";
  if (tipo === "modello") {
    const m = await modello(slug);
    if (!m) return null;
    const dati = ([["height_cm", "cm", it ? "altezza" : "height"], ["weight_kg", "kg", it ? "peso" : "weight"], ["dof", "", it ? "gradi di libertà" : "degrees of freedom"]] as const)
      .filter(([k]) => m.specs[k] != null).map(([k, u, e]): [string, string] => [fmt(m.specs[k], u, l), e]);
    return { sopra: [m.company.name, m.kind && lab(TIPI, m.kind, l)].filter(Boolean).join(" · "), titolo: m.name, dati };
  }
  if (tipo === "paese") {
    const p = await trovaPaese(slug, l);
    return p && { sopra: it ? "Directory dei costruttori" : "Builders directory", titolo: `${it ? "Robot umanoidi" : "Humanoid robots"} ${inPaese(p.paese, l)}`,
      dati: [[String(p.aziende.length), it ? "costruttori" : "builders"], [String(p.aziende.filter((a) => a.stadio === "Sul mercato").length), it ? "già sul mercato" : "on the market"]] };
  }
  if (tipo !== "pagina") return null;
  const [{ lista }, mod] = await Promise.all([produttori(), modelli()]);
  const c = conti(lista), alti = conMisura(mod, "height_cm");
  const med = mediana(alti.map((m) => m.specs.height_cm!));
  if (slug === "altezze") return { sopra: it ? "A grandezza naturale" : "Life size", titolo: it ? "Mettiti in fila con i robot" : "Line up with the robots", dati: [[String(alti.length), it ? "robot in scala" : "robots to scale"], ...(med ? [[fmt(med, "cm", l), it ? "altezza mediana" : "median height"] as [string, string]] : [])] };
  if (slug === "numeri") return { sopra: it ? "Osservatorio" : "Observatory", titolo: it ? "La robotica umanoide in cifre" : "Humanoid robotics in figures", dati: [[String(c.totale), it ? "costruttori" : "builders"], [String(c.paesi), it ? "paesi" : "countries"], [String(mod.filter(intero).length), it ? "umanoidi" : "humanoids"]] };
  if (slug === "domande") return { sopra: it ? "Domande e risposte" : "Questions and answers", titolo: it ? "Umanoidi, le risposte" : "Humanoids, answered", dati: [] };
  return null;
}

const font = (b64: string) => Uint8Array.from(Buffer.from(b64, "base64")).buffer;

export async function GET(_: Request, { params }: { params: Promise<{ tipo: string; slug: string }> }) {
  const { tipo, slug } = await params;
  const f = /^(modello|paese|pagina)-(it|en)$/.exec(tipo);
  const q = f && (await quadro(f[1], slug, f[2] as Lingua));
  if (!q) return new Response("Not found", { status: 404 });
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "linear-gradient(135deg, #050d1d 45%, #10244a)", color: "#f4f4f4", fontFamily: "Manrope", borderBottom: "12px solid #d4a23a" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>ASSO<span style={{ color: "#d4a23a" }}>UMANOIDI</span></div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 32, color: "#d4a23a" }}>{q.sopra}</div>
          <div style={{ display: "flex", fontSize: q.titolo.length > 26 ? 76 : 104, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, marginTop: 10 }}>{q.titolo}</div>
        </div>
        <div style={{ display: "flex", gap: 72, minHeight: 104 }}>
          {q.dati.map(([v, e]) => (
            <div key={e} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 58, fontWeight: 800 }}>{v}</div>
              <div style={{ fontSize: 27, color: "#a9b0bd" }}>{e}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: [{ name: "Manrope", data: font(MANROPE_500), weight: 500 }, { name: "Manrope", data: font(MANROPE_800), weight: 800 }] },
  );
}
