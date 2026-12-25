import type { Metadata, Viewport } from "next";
import { manrope } from "./fonts";
import { Transizione } from "./components/Transizione";
import { FuturoProvider } from "./components/Futuro";
import { GETTERMS_LANG, GETTERMS_WIDGET } from "./getterms";
import type { Lingua } from "./lingue";
import { jsonLd, OG_IMMAGINE, organizzazione, SITO, sitoWeb } from "./seo";
import "./globals.css";
import "./landing.css";
import "./pagine.css";

/**
 * L'involucro HTML condiviso dalle due lingue. Ogni gruppo di route (`(it)`, `(en)`) ha il
 * suo layout radice, così `<html lang>` è giusto già nell'HTML statico, senza leggere
 * header a runtime (che renderebbe dinamiche tutte le pagine).
 */


const TESTO = {
  it: {
    titolo: "AssoUmanoidi — Per una società più umana",
    descrizione:
      "Associazione culturale che prepara la società alla convivenza tra esseri umani e umanoidi: etica, diritti, doveri, responsabilità e riconoscimento reciproco. Robotica umanoide e intelligenza artificiale come questione sociale, non solo tecnologica.",
    locale: "it_IT",
    slogan: "Innovare. Connettere. Umanizzare.",
    alternativo: "Associazione Umanoidi",
  },
  en: {
    titolo: "AssoUmanoidi — For a more human society",
    descrizione:
      "Cultural association preparing society for coexistence between humans and humanoids: ethics, rights, duties, responsibility and mutual recognition. Humanoid robotics and artificial intelligence as a social question, not just a technological one.",
    locale: "en_GB",
    slogan: "Innovate. Connect. Humanize.",
    alternativo: "Association for Humanoid Rights",
  },
} as const;

export const metadataRadice = (l: Lingua): Metadata => ({
  metadataBase: new URL(SITO),
  title: TESTO[l].titolo,
  description: TESTO[l].descrizione,
  alternates: {
    canonical: l === "en" ? "/en" : "/",
    languages: { it: "/", en: "/en", "x-default": "/" },
  },
  openGraph: {
    type: "website",
    locale: TESTO[l].locale,
    alternateLocale: l === "en" ? "it_IT" : "en_GB",
    url: SITO,
    siteName: "AssoUmanoidi",
    title: TESTO[l].titolo,
    description: TESTO[l].descrizione,
    images: [OG_IMMAGINE],
  },
  twitter: { card: "summary_large_image", title: TESTO[l].titolo, description: TESTO[l].descrizione, images: [OG_IMMAGINE.url] },
  applicationName: "AssoUmanoidi",
  authors: [{ name: "AssoUmanoidi", url: SITO }],
  publisher: "AssoUmanoidi",
  creator: "AssoUmanoidi",
  category: l === "it" ? "Associazione culturale" : "Cultural association",
  formatDetection: { email: false, address: false, telephone: false },
  robots: { index: true, follow: true },
  // verifica del profilo aziendale (ChatGPT)
  // Google Search Console
  verification: { google: "xBhuiL-3JSw8kyelVUl7xx4F-C-haIuvebRFSdoFZU4" },
  other: { "business-profile-verification": "eAq9hFqVWnRdDoWFicS4lb3mckhGBK1xbPu7j0zBUuU" },
});

export const viewport: Viewport = {
  themeColor: "#050d1d",
  width: "device-width",
  initialScale: 1,
};

export function Shell({ lingua, children }: { lingua: Lingua; children: React.ReactNode }) {
  return (
    <html lang={lingua} className={manrope.variable} suppressHydrationWarning>
      <head>
        {/* prima del primo disegno: l'intro già vista non riappare, e dopo un taglio la tenda è già chiusa */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var d=document.documentElement,s=sessionStorage;if(s.getItem("au-intro-vista")==="1")d.classList.add("au-vista");if(s.getItem("au-trans")==="1"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("au-entra")}catch(e){}`,
          }}
        />
        <link rel="preload" href={`https://gettermscmp.com/cookie-consent/blocker/${GETTERMS_WIDGET}/${GETTERMS_LANG}?auto=true`} as="script" />
        {/* eslint-disable-next-line @next/next/no-sync-scripts -- il blocco dei cookie deve girare prima di tutto */}
        <script type="text/javascript" src={`https://gettermscmp.com/cookie-consent/blocker/${GETTERMS_WIDGET}/${GETTERMS_LANG}?auto=true`} />
        <script async type="text/javascript" src={`https://gettermscmp.com/cookie-consent/widget/${GETTERMS_WIDGET}/${GETTERMS_LANG}?auto=true`} />
      </head>
      <body>
        <FuturoProvider lingua={lingua}>{children}</FuturoProvider>
        <Transizione />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd({
            "@context": "https://schema.org",
            "@graph": [organizzazione(TESTO[lingua].descrizione, TESTO[lingua].alternativo, TESTO[lingua].slogan), sitoWeb(lingua)],
          })}
        />
      </body>
    </html>
  );
}
