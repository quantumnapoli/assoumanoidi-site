import { capoversi, inLingua, type Libro, type LibroCompleto } from "../dati";
import { PAGINE, altra, type Lingua } from "../lingue";
import { rotte } from "../rotte";
import { testi } from "../testi";
import { Nav } from "../components/Nav";
import { Piede } from "../components/Piede";

/**
 * Libri sugli umanoidi, per la divulgazione. Area NASCOSTA: non è nel menù né nella sitemap, le pagine sono noindex
 * e si aprono solo con il token di anteprima (o con LIBRI_PUBBLICI=1). I testi del catalogo sono in italiano.
 */

export const FILONI = {
  it: {
    narrativa: "Narrativa e fantascienza", creazione: "Creazione e storia degli umanoidi",
    etica: "Etica, società, filosofia", saggistica: "Saggistica e divulgazione",
  },
  en: {
    narrativa: "Fiction and science fiction", creazione: "Building humanoids: history and engineering",
    etica: "Ethics, society, philosophy", saggistica: "Non-fiction and popular science",
  },
} as const;

const T = {
  it: {
    articolo: "AssoUmanoidi — Libri", soprattitolo: "Libri", titolo: "sugli umanoidi.",
    intro: "Una selezione per capire gli umanoidi: i romanzi che li hanno immaginati, i libri su come si costruiscono e le riflessioni su cosa significano per noi.",
    vuoto: "Nessun libro in questa selezione.", indietro: "← Tutti i libri", bozza: "Bozza", soloIt: "Descrizione disponibile solo in italiano.",
    edizioneIt: "Edizione italiana", edizioneOr: "Edizione originale", perche: "Perché leggerlo", fonti: "Fonti consultate", verificare: "Dati in corso di verifica",
    aperto: "Apri", nonTradotto: "Nessuna edizione italiana nota", altri: "Altri libri da leggere", altriFilone: "Sullo stesso tema",
    tutti: "Tutti", libri: "libri", scheda: "La scheda", lingua: "Lingua originale", tipo: "Genere", livello: "Livello", paese: "Paese",
    copertinaDi: "Copertina di", vediTutti: "Tutti i libri →",
  },
  en: {
    articolo: "AssoUmanoidi — Books", soprattitolo: "Books", titolo: "about humanoids.",
    intro: "A selection to understand humanoids: the novels that imagined them, the books on how they are built, and the reflections on what they mean for us.",
    vuoto: "No books in this selection.", indietro: "← All books", bozza: "Draft", soloIt: "Description available in Italian only.",
    edizioneIt: "Italian edition", edizioneOr: "Original edition", perche: "Why read it", fonti: "Sources", verificare: "Details being verified",
    aperto: "Open", nonTradotto: "No Italian edition known", altri: "More books to read", altriFilone: "On the same theme",
    tutti: "All", libri: "books", scheda: "Details", lingua: "Original language", tipo: "Genre", livello: "Level", paese: "Country",
    copertinaDi: "Cover of", vediTutti: "All books →",
  },
} as const;

function Guscio({ lingua, altraLingua, children }: { lingua: Lingua; altraLingua: string; children: React.ReactNode }) {
  const { NAV, NAV_TESTI } = testi(lingua);
  const ROTTE = rotte(lingua);
  return (
    <>
      <Nav sottopagina lingua={lingua} voci={NAV(ROTTE)} testi={NAV_TESTI} aderisci={ROTTE.aderisci} altraLingua={altraLingua} />
      {children}
      <Piede lingua={lingua} />
    </>
  );
}

const q = (token: string | null) => (token ? `?anteprima=${encodeURIComponent(token)}` : "");
const titolo = (l: Libro, lingua: Lingua) => (lingua === "it" ? l.title.it ?? l.title.original : l.title.original);
const LINGUE: Record<string, { it: string; en: string }> = {
  en: { it: "inglese", en: "English" }, it: { it: "italiano", en: "Italian" }, ja: { it: "giapponese", en: "Japanese" }, fr: { it: "francese", en: "French" },
  de: { it: "tedesco", en: "German" }, cs: { it: "ceco", en: "Czech" }, ru: { it: "russo", en: "Russian" }, es: { it: "spagnolo", en: "Spanish" },
  pl: { it: "polacco", en: "Polish" }, zh: { it: "cinese", en: "Chinese" }, ko: { it: "coreano", en: "Korean" },
};

/** La copertina; se manca, una copertina tipografica nel colore del filone (mai un riquadro vuoto). */
export function Copertina({ l, lingua, grande }: { l: Libro; lingua: Lingua; grande?: boolean }) {
  const t = T[lingua];
  const filone = l.strands[0] ?? "saggistica";
  return (
    <div className={`au-cop${grande ? " au-cop-grande" : ""}`} data-filone={filone}>
      {l.cover
        ? <img src={l.cover} alt={`${t.copertinaDi} ${titolo(l, lingua)}`} loading={grande ? "eager" : "lazy"} decoding="async" />
        : <div className="au-cop-tipo" aria-hidden="true"><span className="au-cop-aut">{l.author}</span><span className="au-cop-tit">{titolo(l, lingua)}</span><span className="au-cop-anno">{l.year ?? ""}</span></div>}
    </div>
  );
}

function Scaffale({ libri, lingua, token }: { libri: Libro[]; lingua: Lingua; token: string | null }) {
  const t = T[lingua];
  const base = PAGINE.libri[lingua];
  return (
    <ul className="au-scaffale">
      {libri.map((l) => (
        <li key={l.slug}>
          <a href={`${base}/${l.slug}${q(token)}`} className="au-scaffale-libro">
            <Copertina l={l} lingua={lingua} />
            <span className="au-scaffale-tit">{titolo(l, lingua)}</span>
            <span className="au-scaffale-aut">{l.author}{l.year ? ` · ${l.year}` : ""}</span>
            {l.draft && <span className="au-lib-bozza">{t.bozza}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

export function Libri({ voci, lingua, token, filone }: { voci: Libro[]; lingua: Lingua; token: string | null; filone: string | null }) {
  const t = T[lingua];
  const base = PAGINE.libri[lingua];
  const nomi = FILONI[lingua] as Record<string, string>;
  const mostrati = filone ? voci.filter((v) => v.strands.includes(filone)) : voci;
  // con un filone scelto: un solo scaffale; con "Tutti": uno scaffale per filone (il primo filone del libro)
  const gruppi = filone
    ? [[filone, mostrati] as const]
    : Object.keys(nomi).map((k) => [k, mostrati.filter((v) => (v.strands[0] ?? "saggistica") === k)] as const).filter(([, v]) => v.length);
  return (
    <Guscio lingua={lingua} altraLingua={`${PAGINE.libri[altra(lingua)]}${q(token)}`}>
      <main className="au-pagina au-libri">
        <header className="au-pag-testa">
          <div className="art">{t.articolo}</div>
          <h1>{t.soprattitolo}{" "}<br /><span className="h">{t.titolo}</span></h1>
          <p className="au-pag-intro">{t.intro}</p>
          <nav className="au-lib-filtri" aria-label="Filtri">
            <a href={`${base}${q(token)}`} aria-current={!filone ? "page" : undefined}>{t.tutti} <span>{voci.length}</span></a>
            {Object.entries(nomi).map(([k, n]) => (
              <a key={k} href={`${base}?${token ? `anteprima=${encodeURIComponent(token)}&` : ""}filone=${k}`} aria-current={filone === k ? "page" : undefined}>
                {n} <span>{voci.filter((v) => v.strands.includes(k)).length}</span>
              </a>
            ))}
          </nav>
        </header>
        <section className="au-pag-corpo">
          {gruppi.length && mostrati.length ? gruppi.map(([k, lista]) => (
            <div key={k} className="au-lib-gruppo" data-filone={k}>
              <h2>{nomi[k]} <span>{lista.length} {t.libri}</span></h2>
              <Scaffale libri={lista} lingua={lingua} token={token} />
            </div>
          )) : <p className="au-dir-vuoto">{t.vuoto}</p>}
        </section>
      </main>
    </Guscio>
  );
}

/** Altri libri: prima quelli che condividono più filoni, poi gli altri; al massimo 12. */
export function correlati(l: Libro, tutti: Libro[], n = 12): Libro[] {
  const comuni = (x: Libro) => x.strands.filter((s) => l.strands.includes(s)).length;
  return tutti.filter((x) => x.slug !== l.slug)
    .map((x, i) => ({ x, k: comuni(x) * 10 + (x.cover ? 1 : 0), i }))
    .sort((a, b) => b.k - a.k || a.i - b.i).slice(0, n).map((e) => e.x);
}

export function LibroPagina({ l, lingua, token, altri }: { l: LibroCompleto; lingua: Lingua; token: string | null; altri: Libro[] }) {
  const t = T[lingua];
  const nomi = FILONI[lingua] as Record<string, string>;
  const descr = inLingua(l.description, lingua);
  const soloIt = lingua === "en" && !l.description.en;
  const lng = l.language ? LINGUE[l.language]?.[lingua] ?? l.language : null;
  const scheda: [string, string][] = ([
    [t.lingua, lng], [t.tipo, l.kind], [t.livello, l.level], [t.paese, l.country],
  ] as [string, string | null][]).filter((x): x is [string, string] => !!x[1]);
  const vicini = correlati(l, altri);
  return (
    <Guscio lingua={lingua} altraLingua={`${PAGINE.libri[altra(lingua)]}/${l.slug}${q(token)}`}>
      <main className="au-pagina au-libro">
        <div className="au-libro-in">
          <a className="au-prod-indietro" href={`${PAGINE.libri[lingua]}${q(token)}`}>{t.indietro}</a>
          <div className="au-libro-testa">
            <div className="au-libro-cop"><Copertina l={l} lingua={lingua} grande /></div>
            <div className="au-libro-info">
              <div className="art">{l.author}{l.year ? ` · ${l.year}` : ""}{l.draft ? ` · ${t.bozza}` : ""}</div>
              <h1>{titolo(l, lingua)}</h1>
              {l.title.it && l.title.it !== l.title.original && <p className="au-libro-orig">{lingua === "it" ? `Titolo originale: ${l.title.original}` : l.title.original}</p>}
              <p className="au-libro-filoni">{l.strands.map((s) => <a key={s} href={`${PAGINE.libri[lingua]}?${token ? `anteprima=${encodeURIComponent(token)}&` : ""}filone=${s}`}>{nomi[s]}</a>)}</p>
              {l.topic && <p className="au-libro-tema">{l.topic}</p>}
              {soloIt && <p className="au-not-avviso">{t.soloIt}</p>}
              {descr && <div className="au-libro-descr" lang={soloIt ? "it" : undefined}>{capoversi(descr).map((c, i) => <p key={i}>{c}</p>)}</div>}
              {l.why && (
                <aside className="au-libro-perche">
                  <h2>{t.perche}</h2>
                  <p lang="it">{l.why}</p>
                </aside>
              )}
              <dl className="au-libro-scheda">
                {scheda.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                <div><dt>{t.edizioneIt}</dt><dd>{l.italian ? [l.italian.publisher, l.italian.year, l.italian.isbn && `ISBN ${l.italian.isbn}`].filter(Boolean).join(" · ") || "—" : t.nonTradotto}</dd></div>
                {(l.originalEdition.publisher || l.originalEdition.isbn) && (
                  <div><dt>{t.edizioneOr}</dt><dd>{[l.originalEdition.publisher, l.originalEdition.isbn && `ISBN ${l.originalEdition.isbn}`].filter(Boolean).join(" · ")}</dd></div>
                )}
              </dl>
              {!l.verified && <p className="au-not-avviso">{t.verificare}</p>}
              {l.sources.length > 0 && (
                <details className="au-libro-fonti">
                  <summary>{t.fonti} ({l.sources.length})</summary>
                  <ul className="au-lib-fonti">{l.sources.map((u) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer nofollow">{u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70)}</a></li>)}</ul>
                </details>
              )}
            </div>
          </div>
        </div>
        {vicini.length > 0 && (
          <section className="au-libro-altri">
            <div className="au-libro-altri-testa">
              <h2>{t.altri}</h2>
              <a href={`${PAGINE.libri[lingua]}${q(token)}`}>{t.vediTutti}</a>
            </div>
            <Scaffale libri={vicini} lingua={lingua} token={token} />
          </section>
        )}
      </main>
    </Guscio>
  );
}
