import type { Metadata } from "next";
import { alternative } from "../../../lingue";
import { RILEVAZIONE_EN } from "../../../societa";
import { Directory } from "../../../views/Directory";
import { conti, produttori } from "../../../dati";
import { social } from "../../../seo";

// la directory si legge dal database della piattaforma e si rigenera ogni 5 minuti
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const c = conti((await produttori()).lista);
  return social({
  title: "Humanoid robot builders directory — AssoUmanoidi",
  description:
    `The register of humanoid robot builders: ${c.totale} companies listed in ${c.paesi} countries, with models, development stage and uses. Survey of ${RILEVAZIONE_EN}.`,
  alternates: alternative("directory", "en"),
}, { lingua: "en" });
}

export default function Pagina() {
  return <Directory lingua="en" />;
}
