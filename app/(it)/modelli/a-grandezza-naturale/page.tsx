import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { SITO, social } from "../../../seo";
import { AltezzePagina } from "../../../views/Altezze";

export const revalidate = 300;

export const metadata: Metadata = social({
  title: "Quanto sono alti i robot umanoidi? Mettiti in fila — AssoUmanoidi",
  description: "Inserisci la tua altezza e confrontati in scala con i robot umanoidi veri, dal più basso al più alto.",
  alternates: alternative("altezze", "it"),
}, { lingua: "it", immagine: `${SITO}/og/pagina-it/altezze` });

export default function Pagina() {
  return <AltezzePagina lingua="it" />;
}
