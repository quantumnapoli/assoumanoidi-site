import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { metaPaese, Paese, slugPaesi, trovaPaese } from "../../../../../views/Paese";

export const revalidate = 300;

export const generateStaticParams = () => slugPaesi("en");

type P = { params: Promise<{ paese: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = await trovaPaese((await params).paese, "en");
  return p ? metaPaese(p, "en") : {};
}

export default async function Pagina({ params }: P) {
  const p = await trovaPaese((await params).paese, "en");
  if (!p) notFound();
  return <Paese p={p} lingua="en" />;
}
