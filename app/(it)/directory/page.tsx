import type { Metadata } from "next";
import { alternative } from "../../lingue";
import { RILEVAZIONE } from "../../societa";
import { Directory } from "../../views/Directory";
import { conti, produttori } from "../../dati";
import { social } from "../../seo";

// la directory si legge dal database della piattaforma e si rigenera ogni 5 minuti
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const c = conti((await produttori()).lista);
  return social({
  title: "Directory dei costruttori di umanoidi — AssoUmanoidi",
  description:
    `Il registro dei costruttori di robot umanoidi: ${c.totale} società censite in ${c.paesi} paesi, con modelli, stato di sviluppo e impieghi. Rilevazione del ${RILEVAZIONE}.`,
  alternates: alternative("directory", "it"),
}, { lingua: "it" });
}

export default function Pagina() {
  return <Directory lingua="it" />;
}
