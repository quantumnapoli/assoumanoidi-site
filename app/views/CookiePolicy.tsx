import { PAGINE, altra, type Lingua } from "../lingue";
import { rotte } from "../rotte";
import { testi } from "../testi";
import { Nav } from "../components/Nav";
import { Piede } from "../components/Piede";
import { Testata } from "../components/Testata";
import { COOKIE_POLICY_URL } from "../getterms";

type Sezione = { titolo: string; testo: string[] };
type Testo = { articolo: string; titolo: string; intro: string; sezioni: Sezione[]; aggiornato: string; tecnica: string };

/**
 * Cookie policy del sito, in italiano e in inglese, scritta sui cookie che il sito usa davvero.
 * Va riletta quando si attiva uno strumento nuovo (statistiche, pubblicità, video): è la sezione «Strumenti di statistica».
 * L'elenco tecnico dei cookie, generato dalle scansioni, resta sulla pagina di GetTerms (in inglese).
 */
const COOKIE: Record<Lingua, Testo> = {
  it: {
    articolo: "Il sito – Cookie",
    titolo: "Cookie policy",
    intro: "Quali cookie e strumenti simili usa assoumanoidi.it, a cosa servono e come puoi scegliere.",
    sezioni: [
      {
        titolo: "Cosa sono i cookie",
        testo: ["I cookie sono piccoli file di testo che il sito salva nel tuo browser. Alcuni servono a far funzionare il sito o a ricordare una tua scelta; altri servono a misurare le visite o a mostrare pubblicità. Valgono le stesse regole per strumenti simili, come la memoria locale del browser."],
      },
      {
        titolo: "Cosa usiamo oggi",
        testo: [
          "Cookie tecnici e di preferenza: il banner dei cookie (servizio GetTerms) salva la scelta che fai, così non te la richiede a ogni pagina. Sono necessari e non richiedono consenso.",
          "Memoria della sessione del browser: ricorda che hai già visto la presentazione iniziale. Resta sul tuo dispositivo, si cancella chiudendo la scheda e non viene inviata a nessuno.",
          "Non usiamo cookie di profilazione né pubblicitari.",
        ],
      },
      {
        titolo: "Strumenti di statistica",
        testo: ["Al momento il sito non usa strumenti di analisi del traffico. Se in futuro ne attiveremo uno (per esempio Google Analytics), lo scriveremo qui e lo attiveremo solo dopo il tuo consenso, che potrai revocare in qualsiasi momento."],
      },
      {
        titolo: "Servizi di terze parti",
        testo: [
          "Banner dei cookie: GetTerms (getterms.io) fornisce il banner e registra la tua scelta.",
          "Hosting: il sito è ospitato da Netlify, che registra i dati tecnici di ogni richiesta (indirizzo IP, data e ora, pagina richiesta) per sicurezza e funzionamento.",
          "Icone delle aziende: la pagina dell’elenco dei produttori carica le icone da un servizio di Google. Non vengono impostati cookie, ma il tuo indirizzo IP è visibile a quel servizio per fornirti l’immagine.",
        ],
      },
      {
        titolo: "Come cambiare idea",
        testo: [
          "Puoi riaprire le preferenze dal banner (o dal pulsante che ti permette di gestirle) e accettare o rifiutare le categorie non necessarie. Puoi anche cancellare o bloccare i cookie dalle impostazioni del browser: alcune funzioni del sito potrebbero smettere di funzionare.",
        ],
      },
      {
        titolo: "Titolare e contatti",
        testo: ["Il titolare del trattamento è AssoUmanoidi – Associazione per i diritti degli umanoidi. Per domande o per esercitare i tuoi diritti: privacy@assoumanoidi.it. Come trattiamo gli altri dati personali è spiegato nell’informativa privacy."],
      },
    ],
    aggiornato: "Ultimo aggiornamento: 30 novembre 2026.",
    tecnica: "Elenco tecnico dei cookie (in inglese, generato in automatico)",
  },
  en: {
    articolo: "The site – Cookies",
    titolo: "Cookie policy",
    intro: "Which cookies and similar tools assoumanoidi.it uses, what they are for and how you can choose.",
    sezioni: [
      {
        titolo: "What cookies are",
        testo: ["Cookies are small text files the site saves in your browser. Some make the site work or remember a choice you made; others measure visits or show advertising. The same rules apply to similar tools, such as the browser’s local storage."],
      },
      {
        titolo: "What we use today",
        testo: [
          "Technical and preference cookies: the cookie banner (GetTerms) saves your choice so it does not ask again on every page. They are necessary and do not require consent.",
          "Browser session memory: it remembers that you have already seen the opening presentation. It stays on your device, is erased when you close the tab and is not sent to anyone.",
          "We do not use profiling or advertising cookies.",
        ],
      },
      {
        titolo: "Analytics tools",
        testo: ["The site does not currently use traffic analytics tools. If we turn one on in the future (for example Google Analytics), we will say so here and enable it only after your consent, which you can withdraw at any time."],
      },
      {
        titolo: "Third-party services",
        testo: [
          "Cookie banner: GetTerms (getterms.io) provides the banner and records your choice.",
          "Hosting: the site is hosted by Netlify, which logs technical data for each request (IP address, date and time, requested page) for security and operation.",
          "Company icons: the producers directory page loads icons from a Google service. No cookies are set, but your IP address is visible to that service so it can deliver the image.",
        ],
      },
      {
        titolo: "How to change your mind",
        testo: ["You can reopen your preferences from the banner (or the button that lets you manage them) and accept or refuse the non-essential categories. You can also delete or block cookies in your browser settings: some features of the site may stop working."],
      },
      {
        titolo: "Controller and contact",
        testo: ["The data controller is AssoUmanoidi – Association for Humanoid Rights. For questions or to exercise your rights: privacy@assoumanoidi.it. How we handle other personal data is explained in the privacy policy."],
      },
    ],
    aggiornato: "Last updated: 30 November 2026.",
    tecnica: "Technical list of cookies (auto-generated)",
  },
};

export function CookiePolicy({ lingua }: { lingua: Lingua }) {
  const { NAV, NAV_TESTI } = testi(lingua);
  const ROTTE = rotte(lingua);
  const t = COOKIE[lingua];
  return (
    <>
      <Nav sottopagina lingua={lingua} voci={NAV(ROTTE)} testi={NAV_TESTI} aderisci={ROTTE.aderisci} altraLingua={PAGINE.cookie[altra(lingua)]} />
      <main className="au-pagina au-doc">
        <header className="au-pag-testa">
          <div className="art">{t.articolo}</div>
          <Testata className="au-pag-testata" />
          <h1>{t.titolo}</h1>
          <p className="au-pag-intro" style={{ marginTop: 22 }}>{t.intro}</p>
        </header>
        <section className="au-pag-corpo">
          <div className="au-riv-blocchi">
            {t.sezioni.map((s) => (
              <section className="au-riv-blocco" key={s.titolo}>
                <h2>{s.titolo}</h2>
                {s.testo.map((p) => <p key={p}>{p}</p>)}
              </section>
            ))}
          </div>
          <p className="au-doc-rimandi-tit" style={{ marginTop: 32 }}>{t.aggiornato}</p>
          <nav className="au-doc-rimandi">
            <span className="au-doc-rimandi-tit">{lingua === "it" ? "Per proseguire" : "Continue"}</span>
            <a href={PAGINE.privacy[lingua]}>{lingua === "it" ? "Informativa privacy" : "Privacy policy"} →</a>
            <a href={COOKIE_POLICY_URL} target="_blank" rel="noopener noreferrer">{t.tecnica} ↗</a>
          </nav>
        </section>
      </main>
      <Piede lingua={lingua} />
    </>
  );
}
