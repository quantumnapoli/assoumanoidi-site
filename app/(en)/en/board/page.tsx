import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { Cariche } from "../../../views/Cariche";
import { social } from "../../../seo";

export const metadata: Metadata = social({
  title: "Governing bodies — AssoUmanoidi",
  description:
    "The governing bodies of AssoUmanoidi and the people who sit on them: Executive Board, Board of Arbitrators, Scientific Council.",
  alternates: alternative("cariche", "en"),
}, { lingua: "en" });

export default function Pagina() {
  return <Cariche lingua="en" />;
}
