import type { Metadata } from "next";
import { alternative } from "../../../../lingue";
import { Norme } from "../../../../views/Norme";
import { social } from "../../../../seo";

export const metadata: Metadata = social({
  title: "Author guidelines – Humanoide, the journal of AssoUmanoidi",
  description:
    "How to write for Humanoide: contribution types and lengths, file format, style and punctuation conventions, materials to attach.",
  alternates: alternative("normeAutori", "en"),
}, { lingua: "en" });

export default function Pagina() {
  return <Norme lingua="en" />;
}
