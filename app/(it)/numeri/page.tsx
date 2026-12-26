import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { SITO, social } from "../../seo";
import { Numeri } from "../../views/Numeri";

export const revalidate = 300;

export const metadata: Metadata = social({
  title: "I numeri della robotica umanoide: aziende, paesi, prezzi — AssoUmanoidi",
  description: "Quante aziende costruiscono robot umanoidi, in quali paesi, quanto sono alti e quanto costano. Dati aggiornati e scaricabili.",
  alternates: alternative("numeri", "it"),
}, { lingua: "it", immagine: `${SITO}/og/pagina-it/numeri` });

export default function Pagina() {
  return <Numeri lingua="it" />;
}
