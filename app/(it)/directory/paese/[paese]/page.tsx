import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { metaPaese, Paese, slugPaesi, trovaPaese } from "../../../../views/Paese";

export const revalidate = 300;

export const generateStaticParams = () => slugPaesi("it");

type P = { params: Promise<{ paese: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await trovaPaese((await params).paese, "it");
  return p ? metaPaese(p, "it") : {};
}

export default async function Pagina({ params }: P) {
  const p = await trovaPaese((await params).paese, "it");
  if (!p) notFound();
  return <Paese p={p} lingua="it" />;
}
