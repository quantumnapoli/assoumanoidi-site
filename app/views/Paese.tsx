import type { Metadata } from "next";
import { haScheda, modelli, produttori, type Produttore } from "../dati";
import { PAGINE, altra, type Lingua } from "../lingue";
import { fmt, norm } from "../modelli-comuni";
import { MINIMO_PAESE, pagPaese, perPaese, slugPaese } from "../osservatorio";
import { inPaese, nomePaese, vista } from "../societa-en";
import { Guscio, Testa } from "../components/Guscio";
import { briciole, jsonLd, SITO, social } from "../seo";

const paesiConPagina = async () => perPaese((await produttori()).lista).filter((p) => p.aziende.length >= MINIMO_PAESE);

export const slugPaesi = async (l: Lingua) => (await paesiConPagina()).map((p) => ({ paese: slugPaese(p.paese, l) }));
export const trovaPaese = async (slug: string, l: Lingua) => (await paesiConPagina()).find((p) => slugPaese(p.paese, l) === slug) ?? null;

export function metaPaese(p: { paese: string; aziende: Produttore[] }, l: Lingua): Metadata {
  const nomi = p.aziende.slice(0, 4).map((a) => a.nome).join(", ");
  const it = l === "it";
  return social({
    title: it ? `Costruttori di robot umanoidi ${inPaese(p.paese, l)} — AssoUmanoidi` : `Humanoid robot builders ${inPaese(p.paese, l)} — AssoUmanoidi`,
    description: it ? `${p.aziende.length} costruttori di robot umanoidi ${inPaese(p.paese, l)}: ${nomi} e altri. Modelli, stadio di sviluppo, impieghi e sito ufficiale.`.replace(p.aziende.length <= 4 ? " e altri" : "\0", "")
      : `${p.aziende.length} humanoid robot builders ${inPaese(p.paese, l)}: ${nomi} and more. Models, stage of development, uses and official website.`.replace(p.aziende.length <= 4 ? " and more" : "\0", ""),
    alternates: { canonical: pagPaese(p.paese, l), languages: { it: pagPaese(p.paese, "it"), en: pagPaese(p.paese, "en"), "x-default": pagPaese(p.paese, "it") } },
  }, { lingua: l, immagine: `${SITO}/og/paese-${l}/${slugPaese(p.paese, l)}` });
}

export async function Paese({ p, lingua }: { p: { paese: string; aziende: Produttore[] }; lingua: Lingua }) {
  const it = lingua === "it";
  const [mod, { lista }] = await Promise.all([modelli(), produttori()]);
  const schede = new Map(mod.filter(haScheda).map((m) => [`${m.company.slug}|${norm(m.name)}`, m]));
  const base = PAGINE.modelli[lingua];
  const mercato = p.aziende.filter((a) => a.stadio === "Sul mercato").length;
  const altri = perPaese(lista).filter((x) => x.aziende.length >= MINIMO_PAESE && x.paese !== p.paese);
  return (
    <Guscio lingua={lingua} altraLingua={pagPaese(p.paese, altra(lingua))}>
      <main className="au-pagina">
        <Testa art={it ? "Directory — Per paese" : "Directory — By country"} a={it ? "Robot umanoidi" : "Humanoid robots"} b={`${inPaese(p.paese, lingua)}.`}>
          <div className="au-pag-testa-in">
            <p className="au-pag-intro">{it ? `Le aziende, le università e i centri di ricerca che costruiscono robot umanoidi ${inPaese(p.paese, lingua)}, con i loro modelli.` : `The companies, universities and research centres building humanoid robots ${inPaese(p.paese, lingua)}, with their models.`}</p>
            <div className="au-dir-conti">
              <div><b className="dati">{p.aziende.length}</b><span>{it ? "costruttori" : "builders"}</span></div>
              <div><b className="dati">{mercato}</b><span>{it ? "già sul mercato" : "on the market"}</span></div>
            </div>
          </div>
        </Testa>
        <section className="au-pag-corpo">
          <ul className="au-paese-lista">
            {p.aziende.map((a) => {
              const v = vista(a, lingua);
              return (
                <li key={a.slug}>
                  <h2>{a.premium ? <a href={`${PAGINE.directory[lingua]}/${a.slug}`}>{a.nome}</a> : a.sito ? <a href={a.sito} target="_blank" rel="noopener noreferrer">{a.nome} <span aria-hidden="true">↗</span></a> : a.nome}</h2>
                  <p className="stadio">{v.stadio} · {v.tipo}</p>
                  {it && a.nota && <p>{a.nota}</p>}
                  {v.usi.length > 0 && <p className="usi">{it ? "Impieghi: " : "Uses: "}{v.usi.join(", ")}</p>}
                  {a.modelli.length > 0 && <ul>{a.modelli.map((n) => {
                    const m = schede.get(`${a.slug}|${norm(n)}`);
                    return <li key={n}>{m ? <a href={`${base}/${m.slug}`}>{n}{m.specs.height_cm ? <span className="dati">{fmt(m.specs.height_cm, "cm", lingua)}</span> : null}</a> : <span>{n}</span>}</li>;
                  })}</ul>}
                </li>
              );
            })}
          </ul>
          <nav className="au-paesi" aria-label={it ? "Altri paesi" : "Other countries"}>
            <h2>{it ? "Altri paesi" : "Other countries"}</h2>
            <ul>{altri.map((x) => <li key={x.paese}><a href={pagPaese(x.paese, lingua)}>{nomePaese(x.paese, lingua)} <span className="dati">{x.aziende.length}</span></a></li>)}<li><a href={PAGINE.directory[lingua]}>{it ? "Tutta la directory" : "Full directory"}</a></li></ul>
          </nav>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org", "@type": "ItemList", numberOfItems: p.aziende.length,
          name: it ? `Costruttori di robot umanoidi ${inPaese(p.paese, lingua)}` : `Humanoid robot builders ${inPaese(p.paese, lingua)}`,
          itemListElement: p.aziende.map((a, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Organization", name: a.nome, url: a.sito || undefined } })),
        })} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(briciole([["AssoUmanoidi", PAGINE.home[lingua]], ["Directory", PAGINE.directory[lingua]], [nomePaese(p.paese, lingua), pagPaese(p.paese, lingua)]]))} />
      </main>
    </Guscio>
  );
}
