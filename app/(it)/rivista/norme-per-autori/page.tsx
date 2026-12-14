import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { Norme } from "../../../views/Norme";
import { social } from "../../../seo";

export const metadata: Metadata = social({
  title: "Norme per gli autori – Humanoide, la rivista di AssoUmanoidi",
  description:
    "Come scrivere per Humanoide: tipi di contributo e lunghezze, formato del file, convenzioni di stile e punteggiatura, materiali da allegare.",
  alternates: alternative("normeAutori", "it"),
}, { lingua: "it" });

export default function Pagina() {
  return <Norme lingua="it" />;
}
