import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { CookiePolicy } from "../../../views/CookiePolicy";
import { social } from "../../../seo";

export const metadata: Metadata = social({
  title: "Cookie policy — AssoUmanoidi",
  description: "Which cookies the AssoUmanoidi site uses, what they are for and how to choose.",
  alternates: alternative("cookie", "en"),
}, { lingua: "en" });

export default function Pagina() {
  return <CookiePolicy lingua="en" />;
}
