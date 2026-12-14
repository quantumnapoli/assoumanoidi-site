import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { Statuto } from "../../../views/Statuto";
import { social } from "../../../seo";

export const metadata: Metadata = social({
  title: "Statute — AssoUmanoidi",
  description:
    "The statute of AssoUmanoidi: constitution, members, bodies, assets. The full text, by title and article, in the original Italian (the only legally binding version).",
  alternates: alternative("statuto", "en"),
}, { lingua: "en" });

export default function Pagina() {
  return <Statuto lingua="en" />;
}
