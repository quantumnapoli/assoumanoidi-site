import type { Metadata } from "next";
import { notFound } from "next/navigation";

// ogni indirizzo che non esiste finisce qui: con due layout radice Next non mostrerebbe la nostra pagina 404
export const metadata: Metadata = { title: "Pagina non trovata — AssoUmanoidi", robots: { index: false } };

export default function Pagina() {
  notFound();
}
