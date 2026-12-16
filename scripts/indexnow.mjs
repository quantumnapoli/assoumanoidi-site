// Invio a mano di tutta la sitemap a IndexNow (la prima volta, o dopo grandi cambi):
//   node scripts/indexnow.mjs
import { invia, vociSitemap } from "../netlify/indexnow.mjs";

const urls = (await vociSitemap()).map((v) => v.url);
console.log(`${urls.length} indirizzi → IndexNow:`, (await invia(urls)).join(", "), "(200/202 = accettati)");
