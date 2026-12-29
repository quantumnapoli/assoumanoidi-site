import { haScheda, inLingua, type Modello } from "../dati";
import { PAGINE, altra, type Lingua } from "../lingue";
import { fmt, lab, MAX_CONFRONTO, norm, NATURE, prezzo, prezzoFonte, SPECS, STATI, TIPI } from "../modelli-comuni";
import { Guscio } from "../components/Guscio";
import { Sagoma, type TipoSagoma } from "../components/Sagoma";
import { TabellaModelli, type VoceModello } from "../components/TabellaModelli";
import { intero } from "../osservatorio";
import { nomePaese } from "../societa-en";
import { briciole, jsonLd, SITO } from "../seo";

/**
 * Sottodirectory dei modelli di umanoidi: elenco, scheda e confronto. I dati vengono dalla piattaforma (ADR 0013):
 * ogni valore ha una fonte; un dato mancante si mostra come «—», mai stimato.
 */

export { MAX_CONFRONTO };

const T = {
  it: {
    articolo: "AssoUmanoidi — Modelli", soprattitolo: "Modelli", titolo: "di umanoidi.",
    intro: "I robot umanoidi delle aziende della directory, con le schede tecniche. Ogni dato ha la sua fonte; quando manca resta vuoto.",
    modelli: "modelli", conSchede: "con scheda tecnica", inVendita: "in vendita",
    azienda: "Azienda", statoCol: "Stato", prezzo: "Prezzo", anno: "Anno",
    altezze: "Quanto sono alti accanto a te? →", accanto: "Accanto a una persona di 170 cm", simili: "Alti più o meno uguale", stessa: "Altri modelli di", confrontali: "Confrontali fianco a fianco",
    indietro: "← Tutti i modelli", fonti: "Fonti", fonte: "alla fonte", verificato: "Dati verificati sulla fonte del produttore o su due fonti concordi.",
    parziale: "Dati parziali: in corso di verifica.", aggiornato: "Scheda aggiornata il", sitoAzienda: "Sito dell'azienda",
    confronto: "Confronto", confrontoTitolo: "fra modelli.", pochi: `Scegli da 2 a ${MAX_CONFRONTO} modelli dall'elenco.`, tipoCol: "Tipo",
    nota: "I valori sono quelli dichiarati dalle fonti indicate e possono riferirsi a versioni o configurazioni diverse: confrontali con cautela. I prezzi con ≈ sono convertiti in euro al cambio della Banca centrale europea.",
  },
  en: {
    articolo: "AssoUmanoidi — Models", soprattitolo: "Humanoid", titolo: "models.",
    intro: "The humanoid robots of the companies in our directory, with their specs. Every figure has a source; when missing, it stays blank.",
    modelli: "models", conSchede: "with specs", inVendita: "on sale",
    azienda: "Company", statoCol: "Status", prezzo: "Price", anno: "Year",
    altezze: "How tall are they next to you? →", accanto: "Next to a 170 cm person", simili: "About the same height", stessa: "More models by", confrontali: "Compare them side by side",
    indietro: "← All models", fonti: "Sources", fonte: "at source", verificato: "Figures checked against the manufacturer or two matching sources.",
    parziale: "Partial figures: being verified.", aggiornato: "Specs updated on", sitoAzienda: "Company website",
    confronto: "Compare", confrontoTitolo: "humanoid models.", pochi: `Pick 2 to ${MAX_CONFRONTO} models from the list.`, tipoCol: "Type",
    nota: "Figures are as stated by the sources listed and may refer to different versions or configurations: compare with care. Prices with ≈ are converted to euros at the European Central Bank rate.",
  },
} as const;

/**
 * Descrizione per motori di ricerca e anteprime: quella della scheda nella lingua della pagina (mai l'altra lingua:
 * una pagina inglese con la descrizione in italiano esce male su Google, Bing e Brave), completata con i dati
 * della scheda quando è corta o manca. Solo dati presenti, niente stime.
 */
export function descrizioneModello(m: Modello, lingua: Lingua): string {
  const testo = ((lingua === "en" ? m.description.en : m.description.it) ?? "").trim();
  if (testo.length >= 90) return taglia(testo, 200);
  const tipo = m.kind ? lab(TIPI, m.kind, lingua).toLowerCase() : null;
  const stato = m.status ? lab(STATI, m.status, lingua).toLowerCase() : null;
  const dati = (["height_cm", "weight_kg", "dof"] as const)
    .filter((k) => m.specs[k] != null)
    .map((k) => { const s = SPECS.find((x) => x.key === k)!; return `${s[lingua].toLowerCase()} ${fmt(m.specs[k], s.unit, lingua)}`; });
  const chi = lingua === "it" ? `${m.name} di ${m.company.name}` : `${m.name} by ${m.company.name}`;
  const pezzi = [
    testo ? testo.replace(/[.\s]+$/, "") + "." : `${chi}${tipo ? `: ${tipo}` : ""}${stato ? `, ${stato}` : ""}.`,
    dati.length ? dati.join(", ").replace(/^./, (c) => c.toUpperCase()) + "." : "",
    lingua === "it" ? "Scheda tecnica con fonti e confronto con altri robot umanoidi." : "Spec sheet with sources and comparison with other humanoid robots.",
  ];
  return taglia(pezzi.filter(Boolean).join(" "), 200);
}
const taglia = (t: string, n: number) => (t.length <= n ? t : t.slice(0, t.lastIndexOf(" ", n - 1)).replace(/[,;:]$/, "") + "…");

export function Modelli({ voci, lingua }: { voci: Modello[]; lingua: Lingua }) {
  const t = T[lingua];
  const base = PAGINE.modelli[lingua];
  // prima le schede con dati, poi le altre; in ordine di azienda. Al browser vanno solo i campi della tabella
  const righe = [...voci]
    .sort((a, b) => Number(haScheda(b)) - Number(haScheda(a)) || a.company.name.localeCompare(b.company.name, "it") || a.name.localeCompare(b.name, "it"))
    .map((m): VoceModello => ({
      slug: m.slug, name: m.name, kind: m.kind, status: m.status, year: m.year, azienda: m.company.name, scheda: haScheda(m), prezzo: m.price ? prezzo(m.price, lingua) : null,
      paese: (m.company.country ?? "").split(" / ").filter(Boolean).map((c) => nomePaese(c, lingua)).join(" "),
      specs: { height_cm: m.specs.height_cm, weight_kg: m.specs.weight_kg, dof: m.specs.dof },
    }));
  return (
    <Guscio lingua={lingua} altraLingua={PAGINE.modelli[altra(lingua)]}>
      <main className="au-pagina au-mod">
        <header className="au-pag-testa">
          <div className="art">{t.articolo}</div>
          <h1>{t.soprattitolo}{" "}<br /><span className="h">{t.titolo}</span></h1>
          <div className="au-pag-testa-in">
            <div>
              <p className="au-pag-intro">{t.intro}</p>
              <p className="au-mod-link"><a href={PAGINE.altezze[lingua]}>{t.altezze}</a></p>
            </div>
            <div className="au-dir-conti">
              <div><b className="dati">{voci.length}</b><span>{t.modelli}</span></div>
              <div><b className="dati">{voci.filter(haScheda).length}</b><span>{t.conSchede}</span></div>
              <div><b className="dati">{voci.filter((m) => m.status === "in vendita").length}</b><span>{t.inVendita}</span></div>
            </div>
          </div>
        </header>
        <section className="au-pag-corpo">
          <TabellaModelli voci={righe} lingua={lingua} base={base} />
          <p className="au-mod-nota">{t.nota}</p>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${t.soprattitolo} ${t.titolo}`,
          itemListElement: voci.filter(haScheda).map((m, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITO}${base}/${m.slug}`, name: `${m.name} (${m.company.name})` })),
        })} />
      </main>
    </Guscio>
  );
}

function Fonti({ m, lingua }: { m: Modello; lingua: Lingua }) {
  const t = T[lingua];
  return (
    <>
      <h2>{t.fonti}</h2>
      <ul className="au-lib-fonti">
        {m.sources.map((s) => (
          <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer nofollow">{s.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70)}</a>
            {s.for && <> — {s.for}</>} <em>({lab(NATURE, s.nature, lingua)})</em></li>
        ))}
      </ul>
      <p className="au-not-avviso">{m.verification === "verificato" ? t.verificato : t.parziale}</p>
    </>
  );
}

/** Modelli vicini: quelli interi con l'altezza più prossima (di altre aziende) e gli altri della stessa azienda. */
function Vicini({ m, tutti, lingua }: { m: Modello; tutti: Modello[]; lingua: Lingua }) {
  const t = T[lingua];
  const base = PAGINE.modelli[lingua];
  const altri = tutti.filter((x) => haScheda(x) && x.slug !== m.slug);
  const h = m.specs.height_cm;
  const simili = h && intero(m)
    ? altri.filter((x) => intero(x) && x.specs.height_cm && x.company.slug !== m.company.slug && Math.abs(x.specs.height_cm - h) <= 10)
        .sort((a, b) => Number(b.kind === m.kind) - Number(a.kind === m.kind) || Math.abs(a.specs.height_cm! - h) - Math.abs(b.specs.height_cm! - h)).slice(0, 3)
    : [];
  const stessa = altri.filter((x) => x.company.slug === m.company.slug).slice(0, 6);
  const card = (x: Modello) => (
    <li key={x.slug}><a href={`${base}/${x.slug}`}><strong>{x.name}</strong><span>{x.company.name}</span><em className="dati">{[fmt(x.specs.height_cm, "cm", lingua), fmt(x.specs.weight_kg, "kg", lingua)].filter((v) => v !== "—").join(" · ") || lab(TIPI, x.kind, lingua)}</em></a></li>
  );
  return (
    <>
      {simili.length > 0 && (
        <>
          <h2>{t.simili}</h2>
          <ul className="au-vicini">{simili.map(card)}</ul>
          <p className="au-mod-link"><a href={`${base}/${lingua === "it" ? "confronto" : "compare"}?${[m, ...simili].map((x) => `m=${encodeURIComponent(x.slug)}`).join("&")}`}>{t.confrontali} →</a></p>
        </>
      )}
      {stessa.length > 0 && <><h2>{t.stessa} {m.company.name}</h2><ul className="au-vicini">{stessa.map(card)}</ul></>}
    </>
  );
}

export function ModelloPagina({ m, tutti, lingua }: { m: Modello; tutti: Modello[]; lingua: Lingua }) {
  const t = T[lingua];
  const alto = intero(m) ? m.specs.height_cm : null;
  const descr = inLingua(m.description, lingua);
  return (
    <Guscio lingua={lingua} altraLingua={`${PAGINE.modelli[altra(lingua)]}/${m.slug}`}>
      <main className="au-pagina au-mod">
        <header className="au-pag-testa">
          <a className="au-prod-indietro" href={PAGINE.modelli[lingua]}>{t.indietro}</a>
          <div className="art">{[m.company.name, (m.company.country ?? "").split(" / ").filter(Boolean).map((c) => nomePaese(c, lingua)).join(" / ")].filter(Boolean).join(" · ")}</div>
          <h1>{m.name}</h1>
          <p className="au-lib-tag">{[lab(TIPI, m.kind, lingua), lab(STATI, m.status, lingua), m.year].filter((x) => x && x !== "—").join(" · ")}</p>
        </header>
        <section className="au-pag-corpo au-not-corpo">
          {descr && <p lang={lingua === "en" && !m.description.en ? "it" : undefined}>{descr}</p>}
          <dl className="au-mod-scheda">
            {SPECS.map((s) => <div key={s.key}><dt>{s[lingua]}</dt><dd className="au-mod-num">{fmt(m.specs[s.key], s.unit, lingua)}</dd></div>)}
            <div><dt>{t.prezzo}</dt><dd>{prezzo(m.price, lingua)}{m.price && m.price.currency !== "EUR" && m.price.eur != null && <small className="au-mod-fonte">{t.fonte} {prezzoFonte(m.price, lingua)}</small>}</dd></div>
            <div><dt>{t.anno}</dt><dd>{m.year ?? "—"}</dd></div>
          </dl>
          {alto && (
            <figure className="au-fianco">
              <div style={{ "--tetto": Math.max(alto, 170) } as React.CSSProperties}>
                <span><Sagoma tipo="persona" altezza={`${(170 / Math.max(alto, 170)) * 100}%`} /><em className="dati">170 cm</em></span>
                <span><Sagoma tipo={m.kind as TipoSagoma} altezza={`${(alto / Math.max(alto, 170)) * 100}%`} /><em className="dati">{fmt(alto, "cm", lingua)}</em></span>
              </div>
              <figcaption>{t.accanto}. <a href={PAGINE.altezze[lingua]}>{t.altezze}</a></figcaption>
            </figure>
          )}
          <Vicini m={m} tutti={tutti} lingua={lingua} />
          <Fonti m={m} lingua={lingua} />
          {m.company.website && <p><a href={m.company.website} target="_blank" rel="noopener noreferrer">{t.sitoAzienda} ↗</a></p>}
          {m.updated && <p className="au-mod-nota">{t.aggiornato} {new Date(m.updated).toLocaleDateString(lingua === "it" ? "it-IT" : "en-GB", { timeZone: "Europe/Rome" })}</p>}
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(schedaProdotto(m, lingua))} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(briciole([
          ["AssoUmanoidi", PAGINE.home[lingua]],
          [`${t.soprattitolo} ${t.titolo}`, PAGINE.modelli[lingua]],
          [m.name, `${PAGINE.modelli[lingua]}/${m.slug}`],
        ]))} />
      </main>
    </Guscio>
  );
}

export function Confronto({ scelti, lingua }: { scelti: Modello[]; lingua: Lingua }) {
  const t = T[lingua];
  const sel = scelti.map((m) => `m=${encodeURIComponent(m.slug)}`).join("&");
  const righe: { k: string; v: (m: Modello) => React.ReactNode }[] = [
    { k: t.azienda, v: (m) => m.company.name },
    { k: t.tipoCol, v: (m) => lab(TIPI, m.kind, lingua) },
    { k: t.statoCol, v: (m) => lab(STATI, m.status, lingua) },
    { k: t.anno, v: (m) => m.year ?? "—" },
    ...SPECS.map((s) => ({ k: s[lingua], v: (m: Modello) => fmt(m.specs[s.key], s.unit, lingua) })),
    { k: t.prezzo, v: (m) => prezzo(m.price, lingua) },
    { k: t.fonti, v: (m) => m.sources.length },
  ];
  return (
    <Guscio lingua={lingua} altraLingua={`${PAGINE.modelli[altra(lingua)]}/${lingua === "it" ? "compare" : "confronto"}${sel ? `?${sel}` : ""}`}>
      <main className="au-pagina au-mod">
        <header className="au-pag-testa">
          <a className="au-prod-indietro" href={PAGINE.modelli[lingua]}>{t.indietro}</a>
          <div className="art">{t.articolo}</div>
          <h1>{t.confronto}{" "}<br /><span className="h">{t.confrontoTitolo}</span></h1>
        </header>
        <section className="au-pag-corpo">
          {scelti.length < 2 ? <p className="au-not-avviso">{t.pochi}</p> : (
            <>
              {/* schermi larghi: tabella con l'etichetta a sinistra e un modello per colonna */}
              <div className="au-cfr-tab" style={{ "--n": scelti.length } as React.CSSProperties}>
                <table className="au-mod-confronto">
                  <thead>
                    <tr>
                      <th><span className="visually-hidden">{t.confronto}</span></th>
                      {scelti.map((m) => (
                        <th key={m.slug} scope="col">
                          <a href={`${PAGINE.modelli[lingua]}/${m.slug}`}>{m.name}</a>
                          <span className="au-cfr-az">{m.company.name}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>{righe.slice(1).map((r) => (
                    <tr key={r.k}><th scope="row">{r.k}</th>{scelti.map((m) => <td key={m.slug}>{r.v(m)}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
              {/* telefono: i nomi dei modelli restano in alto, ogni voce è un blocco con i valori affiancati */}
              <div className="au-cfr-mob" style={{ "--n": scelti.length } as React.CSSProperties}>
                <div className="au-cfr-testa">
                  {scelti.map((m) => (
                    <a key={m.slug} href={`${PAGINE.modelli[lingua]}/${m.slug}`}>
                      <strong>{m.name}</strong>
                      <span>{m.company.name}</span>
                    </a>
                  ))}
                </div>
                <dl>
                  {righe.slice(1).map((r) => (
                    <div key={r.k} className="au-cfr-voce">
                      <dt>{r.k}</dt>
                      <dd>
                        {scelti.map((m) => (
                          <span key={m.slug}>
                            <span className="visually-hidden">{m.name}: </span>
                            {r.v(m)}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </>
          )}
          <p className="au-mod-nota">{t.nota}</p>
        </section>
      </main>
    </Guscio>
  );
}

/** La scheda di un modello come Product schema.org: costruttore, specifiche con unità, prezzo dichiarato e fonti. */
function schedaProdotto(m: Modello, lingua: Lingua) {
  const unita: Record<keyof Modello["specs"], [string, string, string]> = {
    height_cm: ["Altezza", "Height", "CMT"],
    weight_kg: ["Peso", "Weight", "KGM"],
    dof: ["Gradi di libertà", "Degrees of freedom", "C62"],
    payload_kg: ["Carico utile", "Payload", "KGM"],
    battery_h: ["Autonomia", "Battery life", "HUR"],
    speed_ms: ["Velocità", "Speed", "MTS"],
  };
  const spec = (Object.keys(unita) as (keyof Modello["specs"])[])
    .filter((k) => m.specs[k] != null)
    .map((k) => ({ "@type": "PropertyValue", name: unita[k][lingua === "it" ? 0 : 1], value: m.specs[k], unitCode: unita[k][2] }));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: m.name,
    category: lingua === "it" ? "Robot umanoide" : "Humanoid robot",
    url: `${SITO}${PAGINE.modelli[lingua]}/${m.slug}`,
    description: descrizioneModello(m, lingua),
    brand: { "@type": "Organization", name: m.company.name, url: m.company.website ?? undefined },
    manufacturer: { "@type": "Organization", name: m.company.name, url: m.company.website ?? undefined },
    releaseDate: m.year ? String(m.year) : undefined,
    additionalProperty: spec.length ? spec : undefined,
    offers: m.price?.value ? { "@type": "Offer", price: m.price.value, priceCurrency: m.price.currency, description: m.price.text } : undefined,
    subjectOf: m.sources.map((f) => ({ "@type": "CreativeWork", url: f.url })),
    dateModified: m.updated ?? undefined,
  };
}
