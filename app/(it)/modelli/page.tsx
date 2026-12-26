import type { Metadata } from "next";
import { modelli } from "../../dati";
import { alternative } from "../../lingue";
import { Modelli } from "../../views/Modelli";
import { social } from "../../seo";


export const metadata: Metadata = social({
  title: "Modelli di robot umanoidi: schede tecniche e confronto — AssoUmanoidi",
  description: "Schede tecniche dei robot umanoidi: altezza, peso, gradi di libertà, prezzo, con le fonti di ogni dato.",
  alternates: alternative("modelli", "it"),
}, { lingua: "it" });

export const revalidate = 300;

export default async function Pagina() {
  return <Modelli voci={await modelli()} lingua="it" />;
}
