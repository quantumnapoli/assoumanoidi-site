import { SEDE } from "./sede";
import type { Metadata } from "next";
import { SOCIAL } from "./contenuti";
import type { Lingua } from "./lingue";

/**
 * Metadati e dati strutturati condivisi: un solo posto per l'indirizzo del sito, l'immagine di anteprima,
 * le schede social (Open Graph, X) e i blocchi JSON-LD che motori di ricerca e assistenti AI leggono.
 */

export const SITO = "https://assoumanoidi.it";

/** Immagine di anteprima (1200×630) per i link condivisi, quando la pagina non ne ha una sua. */
export const OG_IMMAGINE = { url: `${SITO}/og.jpg`, width: 1200, height: 630, alt: "AssoUmanoidi — Innovare. Connettere. Umanizzare." };

const LOCALE: Record<Lingua, string> = { it: "it_IT", en: "en_GB" };

type Opzioni = { lingua: Lingua; tipo?: "website" | "article"; immagine?: string | null; pubblicata?: string; modificata?: string };

/**
 * Completa i metadati di una pagina con Open Graph e scheda X coerenti con titolo, descrizione e canonical.
 * Senza, ogni pagina condivisa mostrava titolo e descrizione della home (Next non li deriva da `title`).
 */
export function social(m: Metadata, o: Opzioni): Metadata {
  const titolo = typeof m.title === "string" ? m.title : undefined;
  const descrizione = m.description ?? undefined;
  const canonical = typeof m.alternates?.canonical === "string" ? m.alternates.canonical : undefined;
  const url = canonical ? new URL(canonical, SITO).toString() : undefined;
  const immagini = o.immagine ? [o.immagine] : [OG_IMMAGINE];
  return {
    ...m,
    openGraph: {
      type: o.tipo ?? "website",
      siteName: "AssoUmanoidi",
      locale: LOCALE[o.lingua],
      alternateLocale: LOCALE[o.lingua === "it" ? "en" : "it"],
      title: titolo,
      description: descrizione,
      url,
      images: immagini,
      ...(o.tipo === "article" ? { publishedTime: o.pubblicata, modifiedTime: o.modificata } : {}),
    },
    twitter: { card: "summary_large_image", title: titolo, description: descrizione, images: immagini.map((i) => (typeof i === "string" ? i : i.url)) },
  };
}

/** Identificativi stabili dei nodi JSON-LD: le pagine rimandano all'organizzazione e al sito senza ripeterli. */
export const ID = { org: `${SITO}/#organizzazione`, sito: `${SITO}/#sito`, rivista: "https://humanoideonline.com/#rivista" };

/** L'organizzazione, con logo, sede e profili social: compare in ogni pagina. */
export function organizzazione(descrizione: string, alternativo: string, slogan: string) {
  return {
    "@type": "Organization",
    "@id": ID.org,
    name: "AssoUmanoidi",
    legalName: "Associazione per i diritti degli umanoidi",
    alternateName: alternativo,
    url: SITO,
    logo: { "@type": "ImageObject", url: `${SITO}/logoau.png`, width: 1254, height: 1254 },
    image: OG_IMMAGINE.url,
    description: descrizione,
    slogan,
    nonprofitStatus: "NonprofitType",
    address: { "@type": "PostalAddress", streetAddress: SEDE.via, postalCode: SEDE.cap, addressLocality: SEDE.comune, addressRegion: SEDE.provincia, addressCountry: "IT" },
    taxID: SEDE.codiceFiscale,
    areaServed: "IT",
    knowsAbout: ["robot umanoidi", "humanoid robots", "etica dei robot", "robot ethics", "intelligenza artificiale", "artificial intelligence", "diritti degli umanoidi"],
    sameAs: [...SOCIAL.map((s) => s.href), "https://humanoideonline.com"],
  };
}

/** Il sito, con le due lingue e l'editore. */
export function sitoWeb(lingua: Lingua) {
  return {
    "@type": "WebSite",
    "@id": ID.sito,
    url: SITO,
    name: "AssoUmanoidi",
    inLanguage: ["it", "en"],
    publisher: { "@id": ID.org },
    description: lingua === "it" ? "Sito dell'associazione AssoUmanoidi" : "Website of the AssoUmanoidi association",
  };
}

/** Briciole di pane per le pagine di dettaglio: [nome, percorso] dalla home in giù. */
export function briciole(voci: [string, string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: voci.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: new URL(path, SITO).toString() })),
  };
}

/** Serializza un blocco JSON-LD senza permettere la chiusura del tag script. */
export const jsonLd = (dati: unknown) => ({ __html: JSON.stringify(dati).replace(/</g, "\\u003c") });
