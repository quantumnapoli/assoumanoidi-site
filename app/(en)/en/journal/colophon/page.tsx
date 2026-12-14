import type { Metadata } from "next";
import { alternative } from "../../../../lingue";
import { Colophon } from "../../../../views/Colophon";
import { social } from "../../../../seo";

export const metadata: Metadata = social({
  title: "Colophon – Humanoide, the journal of AssoUmanoidi",
  description:
    "Editorial team, Online First model, languages, access and legal notices of Humanoide, the official journal of AssoUmanoidi.",
  alternates: alternative("colophon", "en"),
}, { lingua: "en" });

export default function Pagina() {
  return <Colophon lingua="en" />;
}
