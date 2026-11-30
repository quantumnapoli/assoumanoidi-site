import type { SchedaProduttore } from "./dati";

/**
 * Scheda premium di anteprima per Generative Bionics (pagina /anteprima/scheda-premium, noindex).
 * Dati RACCOLTI DALLA STAMPA (ricerca del 30/11/2026), non ancora verificati con l'azienda: ogni cifra ha la sua fonte.
 * Dove non c'è un dato pubblico il campo resta vuoto (specifiche di GENE.01, contatti, persone senza fonte): niente stime.
 */
export const ESEMPIO_PREMIUM: SchedaProduttore = {
  nome: "Generative Bionics",
  sito: "https://gbionics.ai",
  dominio: "gbionics.ai",
  paese: "Italia",
  area: "Europa",
  modelli: ["GENE.01"],
  stadio: "In sviluppo",
  corpoIntero: true,
  tipo: "Startup",
  usi: ["Manifattura", "Logistica", "Ricerca"],
  nota: "",
  sitoVerificato: true,
  slug: "generative-bionics",
  premium: true,
  logo: null,
  frase: null,
  profilo: {
    esempio: true,
    socio: true,
    tagline: { it: "Intelligenza artificiale fisica centrata sulla persona, per applicazioni industriali: umanoidi italiani con la pelle tattile.", en: "Human-centric Physical AI for industrial applications: Italian humanoids with tactile skin." },
    description: {
      it: "Generative Bionics è una spin-off dell'Istituto Italiano di Tecnologia nata a Genova nel 2024 per portare nell'industria la robotica umanoide sviluppata con il progetto iCub. Costruisce robot umanoidi con una pelle tattile distribuita sul corpo, in grado di percepire contatto, prossimità, forza e temperatura, pensati per lavorare in sicurezza accanto alle persone.\n\nIl primo modello, GENE.01, è stato presentato al CES di gennaio 2026 e reso pienamente funzionante a luglio 2026 su piattaforma AMD. L'azienda ha raccolto 70 milioni di euro in un round guidato da CDP Venture Capital.",
      en: "Generative Bionics is a spin-off of the Italian Institute of Technology founded in Genoa in 2024 to bring the humanoid robotics developed through the iCub project into industry. It builds humanoid robots with a distributed tactile skin that senses contact, proximity, force and temperature, designed to work safely alongside people.\n\nIts first model, GENE.01, was unveiled at CES in January 2026 and made fully functional in July 2026 on an AMD platform. The company raised €70 million in a round led by CDP Venture Capital.",
    },
    contact: { email: null, phone: null, address: null },
    video: null,
    links: [],
    logo: null,
    cover: null,
    numeri: [
      { valore: "2024", etichetta: { it: "fondazione", en: "founded" } },
      { valore: "€70 mln", etichetta: { it: "raccolti", en: "raised" } },
      { valore: "1", etichetta: { it: "modello presentato", en: "model unveiled" } },
    ],
    persone: [
      { nome: "Daniele Pucci", ruolo: { it: "Amministratore delegato e cofondatore", en: "Chief Executive Officer and co-founder" }, foto: null, linkedin: "https://www.linkedin.com/in/daniele-pucci-78428420/" },
      { nome: "Marco Maggiali", ruolo: { it: "Direttore tecnico e cofondatore", en: "Chief Technology Officer and co-founder" }, foto: null, linkedin: null },
      { nome: "Alessio Del Bue", ruolo: { it: "Responsabile dell'intelligenza artificiale e cofondatore", en: "Chief Artificial Intelligence Officer and co-founder" }, foto: null, linkedin: null },
      { nome: "Andrea Pagnin", ruolo: { it: "Direttore commerciale e cofondatore", en: "Chief Business Officer and co-founder" }, foto: null, linkedin: null },
      { nome: "Davide Rota", ruolo: { it: "Presidente esecutivo", en: "Executive Chairman" }, foto: null, linkedin: null },
    ],
    traguardi: [
      { data: "2026-09-30", tipo: "partnership", titolo: { it: "Memorandum d'intesa con Eni per l'uso industriale di GENE.01", en: "Memorandum of understanding with Eni on industrial use of GENE.01" }, fonte: { nome: "Stampa di settore", url: "https://en.ilsole24ore.com/art/generative-bionics-gene01-humanoid-robot-ready-AJXCHEQ" } },
      { data: "2026-07-20", tipo: "product", titolo: { it: "GENE.01 pienamente funzionante, su piattaforma AMD", en: "GENE.01 fully functional, on an AMD platform" }, fonte: { nome: "Robotics Tomorrow", url: "https://www.roboticstomorrow.com/news/2026/07/20/generative-bionics-introduces-gene01-a-fully-functional-smart-skin-humanoid-robot-platform-designed-for-safe-human-collaboration/26860/" } },
      { data: "2026-02-01", tipo: "partnership", titolo: { it: "Accordo quadriennale con Fincantieri per lo sviluppo di un robot per la saldatura nei cantieri navali", en: "Four-year agreement with Fincantieri to develop a shipyard welding robot" }, fonte: { nome: "Stampa di settore", url: "https://www.therobotreport.com/from-icub-to-humanoids-generative-bionics-raises-81m/" } },
      { data: "2026-01-01", tipo: "product", titolo: { it: "Presentato GENE.01 al CES di Las Vegas", en: "GENE.01 unveiled at CES Las Vegas" }, fonte: { nome: "eWeek", url: "https://www.eweek.com/news/generative-bionics-gene-01-humanoid/" } },
      { data: "2025-12-01", tipo: "funding", titolo: { it: "Round da 70 milioni di euro guidato da CDP Venture Capital, con AMD Ventures, Duferco, Eni Next, RoboIT e Tether", en: "€70 million round led by CDP Venture Capital, with AMD Ventures, Duferco, Eni Next, RoboIT and Tether" }, fonte: { nome: "EurekAlert", url: "https://www.eurekalert.org/news-releases/1109288" } },
      { data: "2024-07-01", tipo: "product", titolo: { it: "Nasce a Genova come spin-off dell'Istituto Italiano di Tecnologia", en: "Founded in Genoa as a spin-off of the Italian Institute of Technology" }, fonte: { nome: "IIT OpenTalk", url: "https://opentalk.iit.it/en/born-from-iit-generative-bionics-raises-e70-million-to-build-a-new-generation-of-intelligent-made-in-italy-humanoid-robots/" } },
    ],
    notizie: [],
    sedi: [{ citta: "Genova", ruolo: { it: "sede", en: "headquarters" } }],
  },
  schedeModelli: [
    {
      slug: "generative-bionics-gene-01", name: "GENE.01",
      company: { name: "Generative Bionics", slug: "generative-bionics", country: "Italia", website: "https://gbionics.ai" },
      kind: "umanoide", status: "pilota", year: 2026,
      specs: { height_cm: null, weight_kg: null, dof: null, payload_kg: null, battery_h: null, speed_ms: null },
      price: null,
      description: { it: "Umanoide a grandezza naturale con pelle tattile distribuita (tocco, prossimità, forza, temperatura), URDF open source e gemello digitale, su piattaforma AMD.", en: "Full-size humanoid with distributed tactile skin (touch, proximity, force, temperature), open-source URDF and digital twin, on an AMD platform." },
      sources: [
        { url: "https://www.roboticstomorrow.com/news/2026/07/20/generative-bionics-introduces-gene01-a-fully-functional-smart-skin-humanoid-robot-platform-designed-for-safe-human-collaboration/26860/", for: "descrizione, stato", nature: "dichiarato" },
        { url: "https://www.eweek.com/news/generative-bionics-gene-01-humanoid/", for: "presentazione al CES", nature: "dichiarato" },
      ],
      verification: "parziale", updated: null,
    },
  ],
};
