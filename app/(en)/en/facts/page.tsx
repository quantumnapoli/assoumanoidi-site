import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { SITO, social } from "../../../seo";
import { Numeri } from "../../../views/Numeri";

export const revalidate = 300;

export const metadata: Metadata = social({
  title: "Humanoid robotics in figures: companies, countries, prices — AssoUmanoidi",
  description: "How many companies build humanoid robots, where, how tall they are and what they cost. Current data, free to download.",
  alternates: alternative("numeri", "en"),
}, { lingua: "en", immagine: `${SITO}/og/pagina-en/numeri` });

export default function Pagina() {
  return <Numeri lingua="en" />;
}
