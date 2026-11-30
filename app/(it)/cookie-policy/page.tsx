import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { CookiePolicy } from "../../views/CookiePolicy";

export const metadata: Metadata = {
  title: "Cookie policy — AssoUmanoidi",
  description: "Quali cookie usa il sito di AssoUmanoidi, a cosa servono e come scegliere.",
  alternates: alternative("cookie", "it"),
};

export default function Pagina() {
  return <CookiePolicy lingua="it" />;
}
