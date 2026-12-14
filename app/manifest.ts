import type { MetadataRoute } from "next";

/** Manifest del sito: nome, colori e icone quando la pagina viene aggiunta alla schermata home. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AssoUmanoidi — Associazione per i diritti degli umanoidi",
    short_name: "AssoUmanoidi",
    description: "Associazione culturale che prepara la società alla convivenza tra esseri umani e umanoidi.",
    start_url: "/",
    display: "standalone",
    background_color: "#050d1d",
    theme_color: "#050d1d",
    lang: "it",
    icons: [
      { src: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/logoau.png", type: "image/png", sizes: "1254x1254" },
    ],
  };
}
