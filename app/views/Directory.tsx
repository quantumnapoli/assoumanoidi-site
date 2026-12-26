import { conti, haScheda, modelli, produttori } from "../dati";
import { norm } from "../modelli-comuni";
import { MINIMO_PAESE, pagPaese, perPaese } from "../osservatorio";
import { nomePaese, vista } from "../societa-en";
import { PAGINE, altra, type Lingua } from "../lingue";
import { rotte } from "../rotte";
import { testi } from "../testi";
import { Elenco } from "../components/Elenco";
import { Nav } from "../components/Nav";
import { Piede } from "../components/Piede";
import { jsonLd, SITO } from "../seo";

export async function Directory({ lingua }: { lingua: Lingua }) {
  const { DIRECTORY, SOCIETA_TESTI, NAV, NAV_TESTI } = testi(lingua);
  const ROTTE = rotte(lingua);
  const [{ lista }, mod] = await Promise.all([produttori(), modelli()]);
  const schede = Object.fromEntries(mod.filter(haScheda).map((m) => [`${m.company.slug}|${norm(m.name)}`, m.slug]));
  const righe = lista.map((s) => vista(s, lingua));
  const SOCIETA_CONTI = conti(lista);

  return (
    <>
      <Nav
        sottopagina
        lingua={lingua}
        voci={NAV(ROTTE)}
        testi={NAV_TESTI}
        aderisci={ROTTE.aderisci}
        altraLingua={PAGINE.directory[altra(lingua)]}
      />

      <main className="au-pagina au-dir">
        <header className="au-pag-testa">
          <div className="art">{DIRECTORY.articolo}</div>
          <h1>
            {DIRECTORY.soprattitolo}
            {" "}<br />
            <span className="h">{DIRECTORY.titolo}</span>
          </h1>
          <div className="au-pag-testa-in">
            <div>
              <p className="au-pag-intro">{DIRECTORY.intro}</p>
              <p className="au-mod-link"><a href={PAGINE.modelli[lingua]}>{lingua === "it" ? "Modelli e schede tecniche, con il confronto →" : "Models and specs, with comparison →"}</a></p>
            </div>
            <div className="au-dir-conti">
              <div>
                <b className="dati">{SOCIETA_CONTI.totale}</b>
                <span>{DIRECTORY.contatore}</span>
              </div>
              <div>
                <b className="dati">{SOCIETA_CONTI.paesi}</b>
                <span>{SOCIETA_TESTI.conti.paesi}</span>
              </div>
              <div>
                <b className="dati">{SOCIETA_CONTI.sulMercato}</b>
                <span>{SOCIETA_TESTI.conti.sulMercato}</span>
              </div>
            </div>
          </div>
        </header>

        <section className="au-pag-corpo">
          <Elenco righe={righe} t={DIRECTORY} lingua={lingua} base={PAGINE.directory[lingua]} schede={schede} baseModelli={PAGINE.modelli[lingua]} />
          <nav className="au-paesi" aria-label={lingua === "it" ? "Costruttori per paese" : "Builders by country"}>
            <h2>{lingua === "it" ? "Costruttori per paese" : "Builders by country"}</h2>
            <ul>{perPaese(lista).filter((p) => p.aziende.length >= MINIMO_PAESE).map((p) => <li key={p.paese}><a href={pagPaese(p.paese, lingua)}>{nomePaese(p.paese, lingua)} <span className="dati">{p.aziende.length}</span></a></li>)}</ul>
          </nav>
          <p className="au-dir-legenda">{DIRECTORY.legenda}</p>
          <p className="au-dir-legenda">{SOCIETA_TESTI.nota}</p>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: lingua === "it" ? "Directory dei costruttori di robot umanoidi" : "Directory of humanoid robot builders",
          numberOfItems: lista.length,
          itemListElement: lista.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            item: {
              "@type": "Organization",
              name: s.nome,
              url: s.premium ? `${SITO}${PAGINE.directory[lingua]}/${s.slug}` : s.sito || undefined,
              sameAs: s.sito || undefined,
              address: s.paese ? { "@type": "PostalAddress", addressCountry: s.paese } : undefined,
            },
          })),
        })} />
      </main>

      <Piede lingua={lingua} />
    </>
  );
}
