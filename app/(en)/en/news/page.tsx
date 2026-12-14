import type { Metadata } from "next";
import { notizie } from "../../../dati";
import { alternative } from "../../../lingue";
import { Notizie } from "../../../views/Notizie";
import { social } from "../../../seo";

export const revalidate = 60;

export const metadata: Metadata = social({
  title: "News — AssoUmanoidi",
  description: "News, events and announcements from AssoUmanoidi, the association preparing society for coexistence between humans and humanoid robots.",
  alternates: alternative("notizie", "en"),
}, { lingua: "en" });

export default async function Pagina() {
  return <Notizie voci={await notizie(30)} lingua="en" />;
}
