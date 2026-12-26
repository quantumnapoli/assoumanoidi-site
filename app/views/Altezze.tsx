import { modelli } from "../dati";
import { PAGINE, altra, type Lingua } from "../lingue";
import { conMisura } from "../osservatorio";
import { Altezze as Fila, type RobotAlto } from "../components/Altezze";
import { Guscio, Testa } from "../components/Guscio";
import { briciole, jsonLd } from "../seo";

export async function AltezzePagina({ lingua }: { lingua: Lingua }) {
  const it = lingua === "it";
  const robot = conMisura(await modelli(), "height_cm").map((m): RobotAlto => ({ slug: m.slug, nome: m.name, azienda: m.company.name, cm: m.specs.height_cm!, tipo: m.kind as RobotAlto["tipo"] }));
  return (
    <Guscio lingua={lingua} altraLingua={PAGINE.altezze[altra(lingua)]}>
      <main className="au-pagina">
        <Testa art={it ? "Osservatorio — In scala" : "Observatory — To scale"} a={it ? "Mettiti in fila" : "Line up"} b={it ? "con i robot." : "with the robots."}>
          <p className="au-pag-intro">{it
            ? `${robot.length} robot umanoidi in ordine di altezza, tutti nella stessa scala. Sposta il cursore sulla tua altezza e guarda chi hai accanto.`
            : `${robot.length} humanoid robots in order of height, all to the same scale. Move the slider to your height and see who stands next to you.`}</p>
        </Testa>
        <section className="au-pag-corpo">
          {robot.length ? <Fila robot={robot} lingua={lingua} base={PAGINE.modelli[lingua]} /> : <p className="au-not-avviso">{it ? "I dati non sono raggiungibili in questo momento." : "The data cannot be reached right now."}</p>}
          <p className="au-mod-nota">{it
            ? "Le sagome sono in scala nell’altezza ma sono simboli per tipo (su gambe o su ruote), non ritratti dei singoli robot. Le altezze sono quelle dichiarate dalle fonti citate in ogni scheda. Sono esclusi mani robotiche, busti e modelli senza un’altezza pubblica."
            : "Silhouettes are to scale in height but are symbols by type (legged or wheeled), not portraits of each robot. Heights are as stated by the sources cited on each page. Robotic hands, upper bodies and models without a public height are left out."}</p>
        </section>
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(briciole([["AssoUmanoidi", PAGINE.home[lingua]], [it ? "Modelli di umanoidi" : "Humanoid models", PAGINE.modelli[lingua]], [it ? "A grandezza naturale" : "Life size", PAGINE.altezze[lingua]]]))} />
      </main>
    </Guscio>
  );
}
