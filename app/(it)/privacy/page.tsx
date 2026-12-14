import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { Privacy } from "../../views/Privacy";
import { social } from "../../seo";

export const metadata: Metadata = social({
  title: "Informativa privacy — AssoUmanoidi",
  description: "Come AssoUmanoidi tratta i dati quando usi il sito. Oggi non raccogliamo dati personali.",
  alternates: alternative("privacy", "it"),
}, { lingua: "it" });

export default function Pagina() {
  return <Privacy lingua="it" />;
}
