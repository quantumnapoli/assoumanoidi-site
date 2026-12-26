import type { Metadata } from "next";
import { alternative } from "../../../../lingue";
import { SITO, social } from "../../../../seo";
import { AltezzePagina } from "../../../../views/Altezze";

export const revalidate = 300;

export const metadata: Metadata = social({
  title: "How tall are humanoid robots? Line up with them — AssoUmanoidi",
  description: "Enter your height and compare yourself, to scale, with real humanoid robots from the shortest to the tallest.",
  alternates: alternative("altezze", "en"),
}, { lingua: "en", immagine: `${SITO}/og/pagina-en/altezze` });

export default function Pagina() {
  return <AltezzePagina lingua="en" />;
}
