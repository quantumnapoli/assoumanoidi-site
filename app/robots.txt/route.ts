import { SITO } from "../seo";

/**
 * robots.txt scritto a mano (non con MetadataRoute.Robots) per poter dichiarare i Content Signals
 * e nominare i crawler degli assistenti AI. Un gruppo solo con più User-agent: le regole valgono per tutti,
 * e un crawler che trova il proprio nome non ignora per questo i divieti.
 */
const BOT_AI = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot-Extended", "Meta-ExternalAgent", "MistralAI-User", "DuckAssistBot",
];

const REGOLE = ["Allow: /", "Disallow: /api/", "Disallow: /admin/", "Disallow: /anteprima/", "Disallow: /*?premium="];

export function GET() {
  const testo = [
    "# AssoUmanoidi — https://assoumanoidi.it",
    "# Sommario per i modelli linguistici: https://assoumanoidi.it/llms.txt (versione completa: /llms-full.txt)",
    "",
    "User-agent: *",
    ...REGOLE,
    // search: indicizzazione; ai-input: uso nelle risposte degli assistenti con rimando alla fonte.
    // ai-train (addestramento dei modelli) non è dichiarato: è una scelta dell'associazione.
    "Content-Signal: search=yes, ai-input=yes",
    "",
    ...BOT_AI.map((b) => `User-agent: ${b}`),
    ...REGOLE,
    "",
    `Sitemap: ${SITO}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(testo, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
