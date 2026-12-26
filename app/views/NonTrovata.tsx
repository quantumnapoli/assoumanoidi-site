import { PAGINE, altra, type Lingua } from "../lingue";
import { Guscio, Testa } from "../components/Guscio";
import { Sagoma } from "../components/Sagoma";

export function NonTrovata({ lingua }: { lingua: Lingua }) {
  const it = lingua === "it";
  const link: [keyof typeof PAGINE, string][] = it
    ? [["home", "Pagina iniziale"], ["modelli", "I robot"], ["directory", "Chi li costruisce"], ["altezze", "Mettiti in fila con loro"]]
    : [["home", "Home page"], ["modelli", "The robots"], ["directory", "Who builds them"], ["altezze", "Line up with them"]];
  return (
    <Guscio lingua={lingua} altraLingua={PAGINE.home[altra(lingua)]}>
      <main className="au-pagina au-404">
        <div className="figura"><Sagoma tipo="umanoide" altezza="100%" /></div>
        <div>
          <Testa art={it ? "Errore 404" : "Error 404"} a={it ? "Qui non c’è nessuno." : "Nobody here."} b={it ? "Neanche un umanoide." : "Not even a humanoid."}>
            <p className="au-pag-intro">{it ? "La pagina che cerchi non esiste o ha cambiato indirizzo. Riparti da qui, o premi la lente in alto per cercare." : "The page you are looking for does not exist or has moved. Start again from here, or use the search icon above."}</p>
          </Testa>
          <ul>{link.map(([k, t]) => <li key={k}><a href={PAGINE[k][lingua]}>{t} →</a></li>)}</ul>
        </div>
      </main>
    </Guscio>
  );
}
