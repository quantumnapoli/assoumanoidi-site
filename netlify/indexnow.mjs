/**
 * IndexNow: avvisa Bing, Yandex, Seznam, Naver e Yep che delle pagine sono nuove o cambiate,
 * senza aspettare che il loro crawler ripassi. Bing alimenta anche DuckDuckGo, Ecosia, Copilot e la ricerca di ChatGPT.
 * (Brave e Google non usano IndexNow: Brave segue la sitemap e le regole per Googlebot di robots.txt.)
 *
 * La chiave è pubblica per costruzione: sta in /<chiave>.txt e serve solo a dimostrare che il sito è nostro.
 */
export const SITO = "https://assoumanoidi.it";
export const CHIAVE = "aa6e55a3047f68d3a0562d0e3138a5cb";

/** Le voci della sitemap, con la data di modifica quando c'è. */
export async function vociSitemap() {
  const r = await fetch(`${SITO}/sitemap.xml`, { headers: { "user-agent": "AssoUmanoidi-IndexNow" } });
  if (!r.ok) throw new Error(`sitemap: HTTP ${r.status}`);
  const xml = await r.text();
  return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, u]) => ({
    url: (u.match(/<loc>([^<]+)<\/loc>/) ?? [])[1]?.trim(),
    lastmod: (u.match(/<lastmod>([^<]+)<\/lastmod>/) ?? [])[1]?.trim() ?? null,
  })).filter((v) => v.url && v.url.startsWith(SITO));
}

/** Manda gli indirizzi (al massimo 10.000 per richiesta). Restituisce lo stato HTTP di ogni invio. */
export async function invia(urls) {
  const esiti = [];
  for (let i = 0; i < urls.length; i += 10000) {
    const r = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(SITO).host, key: CHIAVE, keyLocation: `${SITO}/${CHIAVE}.txt`, urlList: urls.slice(i, i + 10000) }),
    });
    esiti.push(r.status);
  }
  return esiti;
}
