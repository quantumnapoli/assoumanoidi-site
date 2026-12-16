// Ogni giorno: manda a IndexNow le pagine della sitemap cambiate nelle ultime 26 ore (notizie e schede dei modelli
// cambiano senza un nuovo deploy, perché arrivano dalla piattaforma). Le altre pagine i motori le ripassano da soli.
import { invia, vociSitemap } from "../indexnow.mjs";

export default async () => {
  const da = Date.now() - 26 * 3600 * 1000;
  const voci = await vociSitemap();
  const cambiate = voci.filter((v) => v.lastmod && Date.parse(v.lastmod) >= da).map((v) => v.url);
  if (!cambiate.length) { console.log("indexnow: nessuna pagina cambiata"); return; }
  console.log(`indexnow: ${cambiate.length} pagine, esito ${(await invia(cambiate)).join(", ")}`);
};

export const config = { schedule: "@daily" };
