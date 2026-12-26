import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { SITO, social } from "../../../seo";
import { Domande } from "../../../views/Domande";

export const revalidate = 300;

export const metadata: Metadata = social({
  title: "Humanoid robots: questions and answers — AssoUmanoidi",
  description: "What a humanoid robot is, what it costs, how tall it is and who builds it. Answers with current data.",
  alternates: alternative("domande", "en"),
}, { lingua: "en", immagine: `${SITO}/og/pagina-en/domande` });

export default function Pagina() {
  return <Domande lingua="en" />;
}
