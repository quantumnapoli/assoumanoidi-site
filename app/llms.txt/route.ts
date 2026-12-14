import { llmsBreve } from "../llms";

/** /llms.txt: testo per gli assistenti AI (llmstxt.org), rigenerato ogni ora dai dati del sito. */
export const revalidate = 3600;

export async function GET() {
  return new Response(await llmsBreve(), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
