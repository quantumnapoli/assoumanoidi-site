import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { CookiePolicy } from "../../views/CookiePolicy";
import { social } from "../../seo";

export const metadata: Metadata = social({
  title: "Cookie policy — AssoUmanoidi",
  description: "Quali cookie usa il sito di AssoUmanoidi, a cosa servono e come scegliere.",
  alternates: alternative("cookie", "it"),
}, { lingua: "it" });

export default function Pagina() {
  return <CookiePolicy lingua="it" />;
}
