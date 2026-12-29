import type { ReactNode } from "react";
import { conti, haScheda, modelli, produttori } from "../dati";
import { PAGINE, altra, type Lingua } from "../lingue";
import { conMisura, intero, mediana, pagPaese, perPaese, conPrezzo } from "../osservatorio";
import { prezzo } from "../modelli-comuni";
import { nomePaese } from "../societa-en";
import { rotte } from "../rotte";
import { Guscio, Testa } from "../components/Guscio";
import { jsonLd } from "../seo";

type Domanda = { d: string; r: string; vai?: [string, string] };

/** Le risposte con numeri si scrivono da sole dai dati della directory; quelle sull'associazione ripetono i testi del sito. */
async function domande(l: Lingua): Promise<Domanda[]> {
  const it = l === "it";
  const [{ lista }, tutti] = await Promise.all([produttori(), modelli()]);
  const c = conti(lista), paesi = perPaese(lista);
  const num = (v: number) => v.toLocaleString(it ? "it-IT" : "en-GB", { useGrouping: "always" });
  const elenco = (v: string[]) => new Intl.ListFormat(l, { type: "conjunction" }).format(v);
  const alti = conMisura(tutti, "height_cm"), pesi = conMisura(tutti, "weight_kg"), prezzi = conPrezzo(tutti);
  const italiane = paesi.find((p) => p.paese === "Italia")?.aziende ?? [];
  const vendita = tutti.filter((m) => haScheda(m) && intero(m) && m.status === "in vendita");
  const r: (Domanda | false)[] = [
    { d: it ? "Che cos’è un robot umanoide?" : "What is a humanoid robot?",
      r: it ? "È un robot con una forma che richiama quella umana: di solito testa, busto e due braccia, su gambe o su una base a ruote. La forma serve a lavorare in ambienti costruiti per le persone e a usare i loro strumenti. Non sono umanoidi i bracci industriali, i robot a quattro zampe, i droni e i robot aspirapolvere."
        : "A robot whose shape recalls the human body: usually a head, a torso and two arms, on legs or on a wheeled base. The shape lets it work in spaces built for people and use their tools. Industrial arms, four-legged robots, drones and robot vacuums are not humanoids." },
    { d: it ? "Quante aziende costruiscono robot umanoidi?" : "How many companies build humanoid robots?",
      r: it ? `La directory di AssoUmanoidi ne conta ${c.totale} in ${c.paesi} paesi, compresi università e centri di ricerca. ${c.sulMercato} hanno già un prodotto sul mercato.`
        : `The AssoUmanoidi directory lists ${c.totale} in ${c.paesi} countries, including universities and research centres. ${c.sulMercato} already have a product on the market.`,
      vai: [PAGINE.directory[l], it ? "Apri la directory" : "Open the directory"] },
    paesi.length > 2 && { d: it ? "In quali paesi ci sono più costruttori di umanoidi?" : "Which countries have the most humanoid builders?",
      r: it ? `Per numero di costruttori: ${elenco(paesi.slice(0, 5).map((p) => `${nomePaese(p.paese, l)} (${p.aziende.length})`))}.` : `By number of builders: ${elenco(paesi.slice(0, 5).map((p) => `${nomePaese(p.paese, l)} (${p.aziende.length})`))}.`,
      vai: [PAGINE.numeri[l], it ? "Tutti i numeri" : "All the figures"] },
    italiane.length > 0 && { d: it ? "Chi costruisce robot umanoidi in Italia?" : "Who builds humanoid robots in Italy?",
      r: it ? `Nella directory ci sono ${italiane.length} realtà italiane: ${elenco(italiane.map((p) => (p.modelli.length ? `${p.nome} (${p.modelli.join(", ")})` : p.nome)))}.` : `The directory lists ${italiane.length} Italian organisations: ${elenco(italiane.map((p) => (p.modelli.length ? `${p.nome} (${p.modelli.join(", ")})` : p.nome)))}.`,
      ...(italiane.length >= 3 ? { vai: [pagPaese("Italia", l), it ? "Costruttori in Italia" : "Builders in Italy"] as [string, string] } : {}) },
    prezzi.length > 1 && { d: it ? "Quanto costa un robot umanoide?" : "How much does a humanoid robot cost?",
      r: it ? `Dipende molto dal modello, e la maggior parte dei costruttori non pubblica un prezzo. Fra i ${prezzi.length} umanoidi interi con un prezzo pubblico si va da ${prezzo(prezzi[0].price, l)} per ${prezzi[0].name} (${prezzi[0].company.name}) a ${prezzo(prezzi.at(-1)!.price, l)} per ${prezzi.at(-1)!.name} (${prezzi.at(-1)!.company.name}). Le cifre con ≈ sono convertite in euro al cambio della Banca centrale europea; configurazione, tasse e spedizione possono cambiarle.`
        : `It varies widely, and most builders publish no price. Among the ${prezzi.length} full humanoids with a public price, figures range from ${prezzo(prezzi[0].price, l)} for ${prezzi[0].name} (${prezzi[0].company.name}) to ${prezzo(prezzi.at(-1)!.price, l)} for ${prezzi.at(-1)!.name} (${prezzi.at(-1)!.company.name}). Figures with ≈ are converted to euros at the European Central Bank rate; configuration, taxes and shipping may change them.`,
      vai: [PAGINE.numeri[l], it ? "La tabella dei prezzi" : "The price table"] },
    vendita.length > 0 && { d: it ? "Si può già comprare un robot umanoide?" : "Can you already buy a humanoid robot?",
      r: it ? `Sì. Secondo le schede del sito risultano in vendita ${elenco(vendita.map((m) => `${m.name} (${m.company.name})`))}. Altri accettano preordini o lavorano solo in progetti pilota con aziende.` : `Yes. According to our model pages, those on sale include ${elenco(vendita.map((m) => `${m.name} (${m.company.name})`))}. Others take pre-orders or work only in pilot projects with companies.`,
      vai: [PAGINE.modelli[l], it ? "Tutti i modelli" : "All models"] },
    alti.length > 1 && { d: it ? "Quanto è alto e quanto pesa un robot umanoide?" : "How tall and heavy is a humanoid robot?",
      r: it ? `L’altezza mediana è di ${num(mediana(alti.map((m) => m.specs.height_cm!))!)} cm, su ${alti.length} modelli: dai ${num(alti[0].specs.height_cm!)} cm di ${alti[0].name} ai ${num(alti.at(-1)!.specs.height_cm!)} cm di ${alti.at(-1)!.name}.${pesi.length ? ` Il peso mediano è di ${num(mediana(pesi.map((m) => m.specs.weight_kg!))!)} kg, su ${pesi.length} modelli.` : ""}`
        : `The median height is ${num(mediana(alti.map((m) => m.specs.height_cm!))!)} cm across ${alti.length} models: from ${num(alti[0].specs.height_cm!)} cm for ${alti[0].name} to ${num(alti.at(-1)!.specs.height_cm!)} cm for ${alti.at(-1)!.name}.${pesi.length ? ` The median weight is ${num(mediana(pesi.map((m) => m.specs.weight_kg!))!)} kg across ${pesi.length} models.` : ""}`,
      vai: [PAGINE.altezze[l], it ? "Mettiti in fila con i robot" : "Line up with the robots"] },
    { d: it ? "Le leggi della robotica di Asimov sono vere leggi?" : "Are Asimov’s laws of robotics real laws?",
      r: it ? "No. Le ha scritte Isaac Asimov nei suoi racconti, a partire dal 1942. Reggono come intuizione morale, ma non sono un ordinamento: non dicono chi risponde, chi certifica, chi decide." : "No. Isaac Asimov wrote them in his stories, starting in 1942. They hold up as a moral intuition, but they are not a legal system: they do not say who is liable, who certifies, who decides.",
      vai: [`${PAGINE.home[l]}#asimov`, it ? "Le leggi, una per una" : "The laws, one by one"] },
    { d: it ? "Che cosa fa AssoUmanoidi?" : "What does AssoUmanoidi do?",
      r: it ? "È l’associazione culturale che nasce per rappresentare, studiare e costruire il rapporto tra esseri umani e umanoidi, promuovendo etica, diritti, doveri, responsabilità e riconoscimento reciproco. Pubblica la rivista Humanoide e cura la directory dei costruttori." : "It is the cultural association founded to represent, study and build the relationship between human beings and humanoids, promoting ethics, rights, duties, responsibility and mutual recognition. It publishes the journal Humanoide and maintains the builders directory.",
      vai: [PAGINE.chiSiamo[l], it ? "Chi siamo" : "About us"] },
    { d: it ? "Come si aderisce?" : "How do I join?",
      r: it ? "Con il modulo sul sito: possono aderire le persone, i tutor di un umanoide e le organizzazioni." : "Through the form on this site: individuals, tutors of a humanoid and organisations can all join.",
      vai: [`${PAGINE.home[l]}${rotte(l).aderisci}`, it ? "Vai al modulo" : "Go to the form"] },
    { d: it ? "Da dove vengono i dati del sito?" : "Where does the data on this site come from?",
      r: it ? "Dai costruttori e da fonti pubbliche, citate in ogni scheda con la loro natura: dichiarazione del produttore, test indipendente o dimostrazione. Quando un dato non ha una fonte il campo resta vuoto." : "From builders and public sources, cited on every model page together with their nature: manufacturer’s claim, independent test or demonstration. When a figure has no source, the field stays blank.",
      vai: [PAGINE.numeri[l], it ? "Scarica i dati" : "Download the data"] },
  ];
  return r.filter((x): x is Domanda => !!x);
}

export async function Domande({ lingua }: { lingua: Lingua }) {
  const it = lingua === "it";
  const voci = await domande(lingua);
  const blocco = (v: Domanda): ReactNode => (
    <article key={v.d}><h2>{v.d}</h2><div><p>{v.r}</p>{v.vai && <a href={v.vai[0]}>{v.vai[1]} →</a>}</div></article>
  );
  return (
    <Guscio lingua={lingua} altraLingua={PAGINE.domande[altra(lingua)]}>
      <main className="au-pagina">
        <Testa art={it ? "Osservatorio — Domande" : "Observatory — Questions"} a={it ? "Umanoidi," : "Humanoids,"} b={it ? "le risposte." : "answered."}>
          <p className="au-pag-intro">{it ? "Quello che tutti chiedono sui robot umanoidi. I numeri vengono dalla nostra directory e si aggiornano con lei." : "What everyone asks about humanoid robots. The figures come from our directory and stay current with it."}</p>
        </Testa>
        <section className="au-pag-corpo au-domande">{voci.map(blocco)}</section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org", "@type": "FAQPage", inLanguage: lingua,
          mainEntity: voci.map((v) => ({ "@type": "Question", name: v.d, acceptedAnswer: { "@type": "Answer", text: v.r } })),
        })} />
      </main>
    </Guscio>
  );
}
