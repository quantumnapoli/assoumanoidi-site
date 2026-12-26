import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { haScheda, modelli, modello } from "../../../../dati";
import { PAGINE } from "../../../../lingue";
import { descrizioneModello, ModelloPagina } from "../../../../views/Modelli";
import { SITO, social } from "../../../../seo";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  return (await modelli()).filter(haScheda).map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const m = await modello((await params).slug);
  if (!m) return {};
  const it = `${PAGINE.modelli.it}/${m.slug}`, en = `${PAGINE.modelli.en}/${m.slug}`;
  return social({
    title: `${m.name} (${m.company.name}) — specs — AssoUmanoidi`,
    description: descrizioneModello(m, "en"),
    alternates: { canonical: en, languages: { it, en, "x-default": it } },
  }, { lingua: "en", immagine: `${SITO}/og/modello-en/${m.slug}` });
}

export default async function Pagina({ params }: { params: Promise<{ slug: string }> }) {
  const m = await modello((await params).slug);
  if (!m) notFound();
  return <ModelloPagina m={m} tutti={await modelli()} lingua="en" />;
}
