import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { SITO, social } from "../../seo";
import { Domande } from "../../views/Domande";

export const revalidate = 300;

export const metadata: Metadata = social({
  title: "Robot umanoidi: domande e risposte — AssoUmanoidi",
  description: "Che cos’è un robot umanoide, quanto costa, quanto è alto, chi lo costruisce anche in Italia. Risposte con dati aggiornati.",
  alternates: alternative("domande", "it"),
}, { lingua: "it", immagine: `${SITO}/og/pagina-it/domande` });

export default function Pagina() {
  return <Domande lingua="it" />;
}
