import { conti, haScheda, modelli, produttori } from "../dati";
import { PAGINE, altra, type Lingua } from "../lingue";
import { conMisura, conta, mediana, MINIMO_PAESE, giorno, oggi, pagPaese, perPaese, conPrezzo } from "../osservatorio";
import { nomePaese, vista } from "../societa-en";
import { cambio } from "../cambio";
import { prezzo, prezzoFonte } from "../modelli-comuni";
import { Condividi } from "../components/Condividi";
import { Guscio, Testa } from "../components/Guscio";
import { ID, jsonLd, SITO } from "../seo";

type Voce = { nome: string; n: number; href?: string };

/** Barre orizzontali di una sola serie: il valore è scritto accanto, quindi il grafico si legge anche come elenco. */
function Barre({ voci, totale, lingua }: { voci: Voce[]; totale: number; lingua: Lingua }) {
  const max = Math.max(1, ...voci.map((v) => v.n));
  return (
    <ul className="au-barre">
      {voci.map((v) => {
        const quota = `${((v.n / totale) * 100).toLocaleString(lingua === "it" ? "it-IT" : "en-GB", { maximumFractionDigits: 0 })}%`;
        return (
          <li key={v.nome} title={`${v.nome}: ${v.n} (${quota})`}>
            <span className="et">{v.href ? <a href={v.href}>{v.nome}</a> : v.nome}</span>
            <span className="pista" aria-hidden="true"><i style={{ width: `${(v.n / max) * 100}%` }} /></span>
            <span className="dati">{v.n} <em>{quota}</em></span>
          </li>
        );
      })}
    </ul>
  );
}

export async function Numeri({ lingua }: { lingua: Lingua }) {
  const it = lingua === "it";
  const [{ lista }, tutti, cb] = await Promise.all([produttori(), modelli(), cambio()]);
  const c = conti(lista);
  const paesi = perPaese(lista);
  const righe = lista.map((p) => vista(p, lingua));
  const alti = conMisura(tutti, "height_cm"), pesi = conMisura(tutti, "weight_kg"), prezzi = conPrezzo(tutti);
  const base = PAGINE.modelli[lingua];
  const n = (v: number | null) => (v == null ? "—" : v.toLocaleString(it ? "it-IT" : "en-GB", { maximumFractionDigits: 1, useGrouping: "always" }));

  // fasce di 20 cm, tutte presenti anche se vuote: togliere un buco cambierebbe la forma
  const fasce: Voce[] = [];
  if (alti.length) {
    const da = Math.floor(alti[0].specs.height_cm! / 20) * 20, a = Math.floor(alti.at(-1)!.specs.height_cm! / 20) * 20;
    for (let f = da; f <= a; f += 20) fasce.push({ nome: `${f}–${f + 19} cm`, n: alti.filter((m) => Math.floor(m.specs.height_cm! / 20) * 20 === f).length });
  }
  const data = oggi(lingua);
  const citazione = it
    ? `AssoUmanoidi, «I numeri della robotica umanoide», ${SITO}${PAGINE.numeri.it}, dati al ${data}.`
    : `AssoUmanoidi, “Humanoid robotics in figures”, ${SITO}${PAGINE.numeri.en}, data as of ${data}.`;
  const csv = [
    { url: `/dati/costruttori-${lingua}.csv`, nome: it ? "Costruttori (CSV)" : "Builders (CSV)" },
    { url: `/dati/modelli-${lingua}.csv`, nome: it ? "Modelli e specifiche (CSV)" : "Models and specs (CSV)" },
  ];

  return (
    <Guscio lingua={lingua} altraLingua={PAGINE.numeri[altra(lingua)]}>
      <main className="au-pagina">
        <Testa art={it ? "Osservatorio — I numeri" : "Observatory — Figures"} a={it ? "La robotica umanoide" : "Humanoid robotics"} b={it ? "in cifre." : "in figures."}>
          <p className="au-pag-intro">{it
            ? `Chi costruisce umanoidi, dove, quanto sono grandi e quanto costano. I conti si rifanno da soli sulla nostra directory: dati al ${data}.`
            : `Who builds humanoids, where, how big they are and what they cost. Figures are computed from our directory: data as of ${data}.`}</p>
        </Testa>
        <section className="au-pag-corpo au-num">
          <dl className="au-num-teste">
            <div><dt>{it ? "costruttori censiti" : "builders on record"}</dt><dd>{n(c.totale)}</dd></div>
            <div><dt>{it ? "paesi" : "countries"}</dt><dd>{n(c.paesi)}</dd></div>
            <div><dt>{it ? "già sul mercato" : "already on the market"}</dt><dd>{n(c.sulMercato)}</dd></div>
            <div><dt>{it ? "modelli con scheda tecnica" : "models with specs"}</dt><dd>{n(tutti.filter(haScheda).length)}</dd></div>
          </dl>

          <div className="au-num-griglia">
            <article className="largo">
              <h2>{it ? "Dove hanno sede" : "Where they are based"}</h2>
              <p>{it ? `Costruttori per paese, primi dieci su ${paesi.length}.` : `Builders by country, top ten of ${paesi.length}.`} <a href={PAGINE.directory[lingua]}>{it ? "Vedi la mappa" : "See the map"}</a></p>
              <Barre lingua={lingua} totale={lista.length} voci={paesi.slice(0, 10).map((p) => ({ nome: nomePaese(p.paese, lingua), n: p.aziende.length, href: p.aziende.length >= MINIMO_PAESE ? pagPaese(p.paese, lingua) : undefined }))} />
              <p className="nota">{it ? "Un’azienda con due sedi conta per entrambi i paesi." : "A company based in two countries counts for both."}</p>
            </article>
            <article>
              <h2>{it ? "A che punto sono" : "How far along they are"}</h2>
              <p>{it ? "Stadio di sviluppo dei costruttori." : "Builders by stage of development."}</p>
              <Barre lingua={lingua} totale={righe.length} voci={conta(righe.map((r) => r.stadio))} />
            </article>
            <article>
              <h2>{it ? "Per quali impieghi" : "What they are for"}</h2>
              <p>{it ? "Aziende che indicano ciascun impiego (anche più d’uno)." : "Companies naming each use (more than one allowed)."}</p>
              <Barre lingua={lingua} totale={righe.length} voci={conta(righe.flatMap((r) => [...new Set(r.usi)])).slice(0, 8)} />
            </article>
            {alti.length > 0 && (
              <article>
                <h2>{it ? "Quanto sono alti" : "How tall they are"}</h2>
                <p>{it ? `Mediana ${n(mediana(alti.map((m) => m.specs.height_cm!)))} cm, su ${alti.length} umanoidi interi con altezza dichiarata.` : `Median ${n(mediana(alti.map((m) => m.specs.height_cm!)))} cm, across ${alti.length} full humanoids with a stated height.`} <a href={PAGINE.altezze[lingua]}>{it ? "Mettiti in fila con loro" : "Line up with them"}</a></p>
                <Barre lingua={lingua} totale={alti.length} voci={fasce} />
              </article>
            )}
            <article>
              <h2>{it ? "I primati" : "The records"}</h2>
              <p>{it ? "Fra gli umanoidi interi, secondo le fonti citate nelle schede." : "Among full humanoids, according to the sources cited on each page."}</p>
              <dl className="au-primati">
                {([
                  [it ? "Il più alto" : "Tallest", alti.at(-1), "height_cm", "cm"], [it ? "Il più basso" : "Shortest", alti[0], "height_cm", "cm"],
                  [it ? "Il più pesante" : "Heaviest", pesi.at(-1), "weight_kg", "kg"], [it ? "Il più veloce" : "Fastest", conMisura(tutti, "speed_ms").at(-1), "speed_ms", "m/s"],
                  [it ? "Il più snodato" : "Most degrees of freedom", conMisura(tutti, "dof").at(-1), "dof", it ? "gradi di libertà" : "DoF"],
                ] as const).map(([et, m, k, u]) => m && (
                  <div key={et}><dt>{et}</dt><dd><a href={`${base}/${m.slug}`}>{m.name}</a> <span>{m.company.name}</span> <b className="dati">{n(m.specs[k])} {u}</b></dd></div>
                ))}
              </dl>
            </article>
            {prezzi.length > 0 && (
              <article className="largo">
                <h2>{it ? "Quanto costano" : "What they cost"}</h2>
                <p>{it ? `I ${prezzi.length} umanoidi interi con un prezzo pubblico, dal più economico. Il segno ≈ indica una cifra convertita al cambio della Banca centrale europea del ${giorno(cb.data, lingua)}. Configurazione, tasse e spedizione possono cambiarla.` : `The ${prezzi.length} full humanoids with a public price, cheapest first. The ≈ sign marks a figure converted at the European Central Bank rate of ${giorno(cb.data, lingua)}. Configuration, taxes and shipping may change it.`}</p>
                <div className="au-mod-tabella piana"><table>
                  <thead><tr><th>{it ? "Modello" : "Model"}</th><th>{it ? "Azienda" : "Company"}</th><th>{it ? "Prezzo in euro" : "Price in euros"}</th><th className="solo-largo">{it ? "Prezzo della fonte" : "Price at source"}</th></tr></thead>
                  <tbody>{prezzi.map((m) => <tr key={m.slug}><td><a href={`${base}/${m.slug}`}>{m.name}</a></td><td>{m.company.name}</td><td className="au-mod-num">{prezzo(m.price, lingua)}</td><td className="au-mod-num solo-largo">{prezzoFonte(m.price!, lingua)}</td></tr>)}</tbody>
                </table></div>
              </article>
            )}
          </div>

          <section className="au-num-usa">
            <h2>{it ? "Usa questi dati" : "Use these figures"}</h2>
            <p>{it ? "Puoi riprenderli in articoli, tesi e presentazioni citando AssoUmanoidi come fonte." : "Feel free to use them in articles, theses and presentations, citing AssoUmanoidi as the source."}</p>
            <blockquote>{citazione}</blockquote>
            <div className="azioni">
              <Condividi lingua={lingua} copia={citazione} etichetta={it ? "Copia la citazione" : "Copy the citation"} />
              {csv.map((f) => <a key={f.url} className="btn btn-sm btn-linea" href={f.url} download>{f.nome}</a>)}
            </div>
          </section>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Dataset",
          name: it ? "Costruttori e modelli di robot umanoidi" : "Humanoid robot builders and models",
          description: it ? `Directory di ${c.totale} costruttori di robot umanoidi in ${c.paesi} paesi e specifiche dei modelli, con le fonti.` : `Directory of ${c.totale} humanoid robot builders in ${c.paesi} countries and model specs, with sources.`,
          url: `${SITO}${PAGINE.numeri[lingua]}`,
          inLanguage: lingua,
          isAccessibleForFree: true,
          creator: { "@id": ID.org },
          dateModified: new Date().toISOString().slice(0, 10),
          distribution: csv.map((f) => ({ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${SITO}${f.url}`, name: f.nome })),
        })} />
      </main>
    </Guscio>
  );
}
