import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { Statuto } from "../../views/Statuto";
import { social } from "../../seo";

export const metadata: Metadata = social({
  title: "Statuto — AssoUmanoidi",
  description:
    "Lo statuto di AssoUmanoidi: costituzione, soci, organi, patrimonio. Il testo integrale, per titolo e articolo.",
  alternates: alternative("statuto", "it"),
}, { lingua: "it" });

export default function Pagina() {
  return <Statuto lingua="it" />;
}
