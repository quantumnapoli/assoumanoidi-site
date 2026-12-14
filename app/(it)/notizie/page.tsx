import type { Metadata } from "next";
import { notizie } from "../../dati";
import { alternative } from "../../lingue";
import { Notizie } from "../../views/Notizie";
import { social } from "../../seo";

export const revalidate = 60;

export const metadata: Metadata = social({
  title: "Notizie — AssoUmanoidi",
  description: "Notizie, eventi e comunicati di AssoUmanoidi, l’associazione che prepara la società alla convivenza tra esseri umani e robot umanoidi.",
  alternates: alternative("notizie", "it"),
}, { lingua: "it" });

export default async function Pagina() {
  return <Notizie voci={await notizie(30)} lingua="it" />;
}
