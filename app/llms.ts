import { conti, haScheda, inLingua, modelli, notizie, produttori, type Modello } from "./dati";
import { prezzo, prezzoFonte } from "./modelli-comuni";
import { PAGINE } from "./lingue";
import { RILEVAZIONE } from "./societa";
import { SITO } from "./seo";
import { testi } from "./testi";

/**
 * I testi di /llms.txt e /llms-full.txt (convenzione llmstxt.org): un sommario in Markdown che gli assistenti AI
 * leggono per capire chi è l'associazione e dove trovare le cose, e una versione completa con tutto il contenuto
 * testuale del sito. Si generano dagli stessi dati delle pagine, quindi restano allineati da soli.
 */

const IT = testi("it");
const EN = testi("en");

/** Toglie i segni di composizione dei testi del sito (<h>, <u>, **grassetto**). */
const piano = (s: string) => s.replace(/<\/?[a-z]+>/g, "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
const url = (p: string) => `${SITO}${p === "/" ? "" : p}`;

const presidente = () => IT.CARICHE.organi.flatMap((o) => o.membri).find((m) => m.ruolo === "Presidente")?.persona;

async function datiDinamici() {
  const [{ lista }, mod, news] = await Promise.all([produttori(), modelli(), notizie(20)]);
  return { lista, mod: mod.filter(haScheda), news };
}

export async function llmsBreve(): Promise<string> {
  const { lista, mod, news } = await datiDinamici();
  const c = conti(lista);
  const r: string[] = [
    "# AssoUmanoidi",
    "",
    `> ${piano(IT.HERO.sottotitolo)}`,
    `> ${piano(EN.HERO.sottotitolo)}`,
    "",
    "AssoUmanoidi (Associazione per i diritti degli umanoidi) è un'associazione culturale senza scopo di lucro con sede legale a Matera.",
    "Si occupa delle questioni etiche, sociali, culturali e giuridiche poste dalla robotica umanoide e dall'intelligenza artificiale:",
    "la Carta dei diritti e dei doveri degli umanoidi, il Patto umanoide–tutor, l'Anagrafe degli umanoidi e un modello di rappresentanza in tre Camere",
    "(individui, umanoidi con i loro tutor, organizzazioni). Pubblica la rivista quadrimestrale Humanoide (https://humanoideonline.com)",
    `e cura una directory pubblica dei costruttori di robot umanoidi (${c.totale} aziende in ${c.paesi} paesi, rilevazione del ${RILEVAZIONE}).`,
    ...(presidente() ? [`Presidente: ${presidente()} (${IT.CARICHE.mandato}).`] : []),
    "",
    "Il sito è in italiano, con la versione inglese sotto /en. I dati della directory e dei modelli hanno sempre una fonte; i campi senza fonte restano vuoti.",
    "",
    "## Pagine principali",
    "",
    `- [Home](${url(PAGINE.home.it)}): chi siamo, i quattro pilastri (etica, diritti e doveri, responsabilità, identità), le tre Camere, la Carta, l'Anagrafe, la rivista`,
    `- [Chi siamo](${url(PAGINE.chiSiamo.it)}): missione e attività dell'associazione`,
    `- [Cariche sociali](${url(PAGINE.cariche.it)}): Consiglio direttivo, Direttore scientifico, Consiglio scientifico, Probiviri, con le biografie`,
    `- [Statuto](${url(PAGINE.statuto.it)}): testo integrale dello statuto`,
    `- [Directory dei costruttori](${url(PAGINE.directory.it)}): elenco filtrabile delle aziende e degli istituti che sviluppano robot umanoidi, con mappa per paese`,
    `- [Modelli di umanoidi](${url(PAGINE.modelli.it)}): schede tecniche dei robot (altezza, peso, gradi di libertà, prezzo) con le fonti`,
    `- [A grandezza naturale](${url(PAGINE.altezze.it)}): i robot umanoidi in fila per altezza, in scala con una persona`,
    `- [I numeri della robotica umanoide](${url(PAGINE.numeri.it)}): costruttori per paese e stadio, altezze, primati, prezzi; dati in CSV (${SITO}/dati/costruttori-it.csv, ${SITO}/dati/modelli-it.csv)`,
    `- [Domande e risposte](${url(PAGINE.domande.it)}): che cos'è un umanoide, quanto costa, chi lo costruisce, anche in Italia`,
    `- [Notizie](${url(PAGINE.notizie.it)}): comunicati e notizie dell'associazione`,
    `- [Rivista Humanoide — colophon](${url(PAGINE.colophon.it)}) e [norme per gli autori](${url(PAGINE.normeAutori.it)})`,
    "",
    "## English",
    "",
    `- [Home](${url(PAGINE.home.en)}) · [About](${url(PAGINE.chiSiamo.en)}) · [Board](${url(PAGINE.cariche.en)}) · [Statute](${url(PAGINE.statuto.en)})`,
    `- [Humanoid builders directory](${url(PAGINE.directory.en)}) · [Humanoid models](${url(PAGINE.modelli.en)}) · [News](${url(PAGINE.notizie.en)})`,
    `- [Life size](${url(PAGINE.altezze.en)}) · [Industry figures](${url(PAGINE.numeri.en)}) · [FAQ](${url(PAGINE.domande.en)})`,
    `- [Journal colophon](${url(PAGINE.colophon.en)}) · [Author guidelines](${url(PAGINE.normeAutori.en)})`,
  ];
  if (news.length) {
    r.push("", "## Ultime notizie", "");
    for (const n of news.slice(0, 10)) r.push(`- [${inLingua(n.title, "it")}](${url(`${PAGINE.notizie.it}/${n.slug}`)}) (${n.date.slice(0, 10)})`);
  }
  if (mod.length) {
    r.push("", "## Schede dei modelli", "");
    for (const m of mod) r.push(`- [${m.name} — ${m.company.name}](${url(`${PAGINE.modelli.it}/${m.slug}`)})`);
  }
  r.push(
    "",
    "## Optional",
    "",
    `- [Testo completo per i modelli linguistici](${SITO}/llms-full.txt): missione, organi, statuto integrale, directory completa, modelli e notizie`,
    `- [Sitemap](${SITO}/sitemap.xml)`,
    `- [Privacy](${url(PAGINE.privacy.it)}) · [Cookie policy](${url(PAGINE.cookie.it)})`,
    `- Profili: ${[...IT.SOCIAL.map((s) => s.href)].join(" · ")}`,
    "",
  );
  return r.join("\n");
}

const SPEC: [keyof Modello["specs"], string][] = [
  ["height_cm", "altezza (cm)"], ["weight_kg", "peso (kg)"], ["dof", "gradi di libertà"],
  ["payload_kg", "carico utile (kg)"], ["battery_h", "autonomia (h)"], ["speed_ms", "velocità (m/s)"],
];

export async function llmsCompleto(): Promise<string> {
  const { lista, mod, news } = await datiDinamici();
  const c = conti(lista);
  const r: string[] = [await llmsBreve(), "", "---", "", "# Contenuto completo", ""];

  r.push("## Missione", "", piano(IT.HERO.sottotitolo), "", ...IT.PERCHE.paragrafi.map(piano), "", piano(IT.PERCHE.tesi), "");
  r.push("## Cosa facciamo", "", piano(IT.PILASTRI.intro), "");
  for (const v of IT.PILASTRI.voci) r.push(`- **${v.nome}**: ${piano(v.testo)}`);
  r.push("", "## Le tre Camere", "", piano(IT.CAMERE.intro), "");
  for (const v of IT.CAMERE.voci) r.push(`- **${v.et} — ${v.nome}**: ${piano(v.testo)}`);
  r.push("", `## ${IT.CARTA.titolo}`, "", piano(IT.CARTA.chiusa), "", "## Anagrafe degli umanoidi", "", piano(IT.ANAGRAFE.testo), "");
  r.push("## Manifesto", "", piano(IT.MANIFESTO.grande), piano(IT.MANIFESTO.piccola), "");

  r.push(`## Cariche sociali (${IT.CARICHE.mandato})`, "");
  for (const o of IT.CARICHE.organi) {
    r.push(`### ${o.nome}`, "", piano(o.testo), "");
    for (const m of o.membri) r.push(`- ${m.ruolo}: ${m.persona || "da nominare"}${"bio" in m && m.bio?.length ? ` — ${piano(m.bio.join(" "))}` : ""}`);
    r.push("");
  }

  r.push("## Statuto (testo integrale)", "");
  for (const t of IT.STATUTO.titoli) {
    r.push(`### Titolo ${t.numero} — ${t.titolo}`, "");
    for (const a of t.articoli) r.push(`**Art. ${a.num} — ${a.titolo}**`, "", ...a.testo.map(piano), "");
  }

  r.push(`## Directory dei costruttori di robot umanoidi (${c.totale} voci, ${c.paesi} paesi, ${c.sulMercato} con prodotti sul mercato)`, "");
  r.push("Formato: nome — paese — stadio — modelli — sito. Nota.", "");
  for (const s of lista) {
    r.push(`- **${s.nome}** — ${s.paese || "n.d."} — ${s.stadio} — ${s.modelli.join(", ") || "n.d."} — ${s.sito || "n.d."}${s.nota ? `. ${piano(s.nota)}` : ""}`);
  }

  if (mod.length) {
    r.push("", "## Schede tecniche dei modelli", "");
    for (const m of mod) {
      const spec = SPEC.filter(([k]) => m.specs[k] != null).map(([k, e]) => `${e}: ${m.specs[k]}`);
      r.push(`### ${m.name} (${m.company.name})`, "", `Pagina: ${url(`${PAGINE.modelli.it}/${m.slug}`)}`);
      if (m.status || m.year) r.push(`Stato: ${m.status ?? "n.d."}${m.year ? ` · anno ${m.year}` : ""}`);
      if (spec.length) r.push(`Specifiche: ${spec.join(" · ")}`);
      if (m.price?.text) r.push(`Prezzo: ${prezzo(m.price, "it")}${m.price.currency !== "EUR" ? ` (alla fonte ${prezzoFonte(m.price, "it")})` : ""}`);
      const d = inLingua(m.description, "it");
      if (d) r.push("", piano(d));
      if (m.sources.length) r.push("", `Fonti: ${m.sources.map((f) => f.url).join(" · ")}`);
      r.push("");
    }
  }

  if (news.length) {
    r.push("## Notizie", "");
    for (const n of news) r.push(`### ${inLingua(n.title, "it")}`, "", `${n.date.slice(0, 10)} — ${url(`${PAGINE.notizie.it}/${n.slug}`)}`, "", piano(inLingua(n.summary, "it")), "");
  }

  r.push("## Rivista Humanoide", "", `${IT.RIVISTA.occhiello}. Sito: https://humanoideonline.com`, "");
  return r.join("\n");
}
