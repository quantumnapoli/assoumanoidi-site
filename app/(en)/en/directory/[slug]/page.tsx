import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { indicizzabile, inLingua, produttoreConAnteprima } from "../../../../dati";
import { PAGINE } from "../../../../lingue";
import { Produttore } from "../../../../views/Produttore";
import { social } from "../../../../seo";

// con ?premium=1 la pagina dipende dall'indirizzo, quindi si genera a ogni richiesta (i dati restano in cache a livello di fetch)
export const dynamic = "force-dynamic";

type Q = { premium?: string };

export async function generateMetadata({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Q> }): Promise<Metadata> {
  const { slug } = await params;
  const { premium } = await searchParams;
  const p = await produttoreConAnteprima(slug, premium);
  if (!p) return {};
  // si indicizza solo la scheda premium pubblica: l'anteprima con ?premium=1 e le schede essenziali (senza premium) no
  const anteprima = !!p.profilo?.esempio;
  const descr = (p.profilo ? inLingua(p.profilo.tagline, "en") : "") || p.nota;
  return social({
    title: `${p.nome} — humanoid builders directory — AssoUmanoidi`,
    description: descr.slice(0, 300),
    alternates: {
      canonical: `${PAGINE.directory.en}/${p.slug}`,
      languages: { it: `${PAGINE.directory.it}/${p.slug}`, en: `${PAGINE.directory.en}/${p.slug}`, "x-default": `${PAGINE.directory.it}/${p.slug}` },
    },
    robots: anteprima ? { index: false, follow: false } : indicizzabile(p) ? undefined : { index: false, follow: true },
  }, { lingua: "en", immagine: p.profilo?.cover?.url });
}

export default async function Pagina({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Q> }) {
  const p = await produttoreConAnteprima((await params).slug, (await searchParams).premium);
  if (!p) notFound();
  return <Produttore p={p} lingua="en" />;
}
