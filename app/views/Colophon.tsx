import { PAGINE, altra, type Lingua } from "../lingue";
import { rotte } from "../rotte";
import { testi } from "../testi";
import { Nav } from "../components/Nav";
import { Piede } from "../components/Piede";
import { Testata } from "../components/Testata";
import { COLOPHON, DATI_RIVISTA, type TestiColophon } from "../rivista-testi";
import { ID, jsonLd } from "../seo";

/** Una riga è «in sospeso» quando il documento dice che la pratica è in corso. */
const inSospeso = (val: string) => /^(in corso|pending)/i.test(val);

/** I due siti ufficiali diventano collegamenti; le altre righe restano testo. */
function conLink(val: string) {
  if (!val.includes("humanoideonline.com")) return val;
  const [prima, dopo] = val.split("humanoideonline.com");
  return (
    <>
      {prima.replace("assoumanoidi.it", "")}
      <a href="https://assoumanoidi.it">assoumanoidi.it</a>
      {" | "}
      <a href="https://humanoideonline.com" target="_blank" rel="noopener">
        humanoideonline.com
      </a>
      {dopo}
    </>
  );
}

function Corpo({ t, sito }: { t: TestiColophon; sito: Lingua }) {
  const it = t.lingua === "it";
  const righe = [...t.editoriale];

  // Sede legale e codice fiscale: il documento li lasciava come segnaposto.
  // Compaiono solo se compilati in DATI_RIVISTA, subito dopo l'editore.
  const opzionali = [
    DATI_RIVISTA.sedeLegale && { et: t.etichetteOpzionali.sedeLegale, val: DATI_RIVISTA.sedeLegale },
    DATI_RIVISTA.codiceFiscale && { et: t.etichetteOpzionali.codiceFiscale, val: DATI_RIVISTA.codiceFiscale },
  ].filter((r): r is { et: string; val: string } => Boolean(r));
  righe.splice(1, 0, ...opzionali);

  return (
    <>
      <header className="au-pag-testa">
        <div className="art">{t.articolo}</div>
        <Testata className="au-pag-testata" />
        <h1>Colophon</h1>
        <p className="au-pag-intro" style={{ marginTop: 22 }}>
          {t.intro}
        </p>
      </header>

      <section className="au-pag-corpo">
        <dl className="au-riv-righe">
          {righe.map((r) => (
            <div className="au-riv-riga" key={r.et}>
              <dt>{r.et}</dt>
              <dd className={inSospeso(r.val) ? "sospeso" : undefined}>{conLink(r.val)}</dd>
            </div>
          ))}
        </dl>

        <div className="au-riv-blocchi">
          {t.pubblicazione.map((s) => (
            <section className="au-riv-blocco" key={s.titolo}>
              <h2>{s.titolo}</h2>
              <p>{s.testo}</p>
            </section>
          ))}

          <aside className="au-riv-evidenza">
            <h2>{t.onlineFirst.titolo}</h2>
            <p>{t.onlineFirst.testo}</p>
          </aside>

          {t.legale.map((s) => (
            <section className="au-riv-blocco" key={s.titolo}>
              <h2>{s.titolo}</h2>
              <p>{s.testo}</p>
            </section>
          ))}
        </div>

        <nav className="au-doc-rimandi">
          <span className="au-doc-rimandi-tit">{it ? "Per proseguire" : "Continue"}</span>
          <a href={PAGINE.normeAutori[sito]}>{it ? "Norme per gli autori →" : "Author guidelines →"}</a>
          <a href={`${PAGINE.home[sito]}#rivista`.replace("//", "/")}>
            {it ? "La rivista →" : "The journal →"}
          </a>
        </nav>
      </section>
    </>
  );
}

export function Colophon({ lingua }: { lingua: Lingua }) {
  const { NAV, NAV_TESTI } = testi(lingua);
  const ROTTE = rotte(lingua);
  return (
    <>
      <Nav
        sottopagina
        lingua={lingua}
        voci={NAV(ROTTE)}
        testi={NAV_TESTI}
        aderisci={ROTTE.aderisci}
        altraLingua={PAGINE.colophon[altra(lingua)]}
      />
      <main className="au-pagina au-doc">
        {/* la lingua è quella della pagina: si cambia dal selettore IT/EN della barra */}
        <div lang={lingua}>
          <Corpo t={COLOPHON[lingua]} sito={lingua} />
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "Periodical",
          "@id": ID.rivista,
          name: "Humanoide",
          url: "https://humanoideonline.com",
          inLanguage: ["it", "en"],
          publisher: { "@id": ID.org },
          description: lingua === "it"
            ? "Rivista quadrimestrale di AssoUmanoidi su umanoidi, intelligenza artificiale e società."
            : "Four-monthly journal of AssoUmanoidi on humanoids, artificial intelligence and society.",
        })} />
      </main>
      <Piede lingua={lingua} />
    </>
  );
}
