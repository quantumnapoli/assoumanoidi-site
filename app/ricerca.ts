import { haScheda, inLingua, modelli, notizie, produttori } from "./dati";
import { PAGINE, type Lingua } from "./lingue";
import { MINIMO_PAESE, pagPaese, perPaese } from "./osservatorio";
import { nomePaese } from "./societa-en";

/** Una voce dell'indice di ricerca: gruppo, titolo, descrizione breve, indirizzo. */
export type VoceRicerca = { g: "pagina" | "modello" | "azienda" | "notizia"; t: string; d: string; h: string };

const FISSE: [keyof typeof PAGINE, string, string, string, string][] = [
  ["altezze", "A grandezza naturale", "Quanto sono alti i robot accanto a te", "Life size", "How tall robots are next to you"],
  ["modelli", "Modelli di umanoidi", "Schede tecniche e confronto", "Humanoid models", "Specs and comparison"],
  ["directory", "Directory dei costruttori", "Chi costruisce umanoidi, e dove", "Builders directory", "Who builds humanoids, and where"],
  ["numeri", "I numeri del settore", "Paesi, altezze, prezzi, dati da scaricare", "Industry figures", "Countries, heights, prices, data to download"],
  ["domande", "Domande frequenti", "Che cos’è un umanoide, quanto costa, chi lo costruisce", "FAQ", "What a humanoid is, what it costs, who builds it"],
  ["chiSiamo", "Chi siamo", "L’associazione e le tre Camere", "About us", "The association and its three Chambers"],
  ["cariche", "Cariche sociali", "Consiglio direttivo, scientifico, probiviri", "Governing bodies", "Board, scientific council, arbitrators"],
  ["statuto", "Statuto", "Testo integrale", "Statute", "Full text"],
  ["notizie", "Notizie", "Comunicati dell’associazione", "News", "From the association"],
  ["normeAutori", "Norme per gli autori", "Scrivere per Humanoide", "Author guidelines", "Writing for Humanoide"],
  ["colophon", "Colophon", "La rivista Humanoide", "Colophon", "The journal Humanoide"],
  ["privacy", "Privacy", "Informativa", "Privacy", "Policy"],
];

export async function indiceRicerca(l: Lingua): Promise<VoceRicerca[]> {
  const [{ lista }, mod, news] = await Promise.all([produttori(), modelli(), notizie(50)]);
  const it = l === "it";
  return [
    ...FISSE.map(([k, a, b, c, d]): VoceRicerca => ({ g: "pagina", t: it ? a : c, d: it ? b : d, h: PAGINE[k][l] })),
    ...perPaese(lista).filter((p) => p.aziende.length >= MINIMO_PAESE).map((p): VoceRicerca => ({
      g: "pagina", t: nomePaese(p.paese, l), d: it ? `${p.aziende.length} costruttori di umanoidi` : `${p.aziende.length} humanoid builders`, h: pagPaese(p.paese, l) })),
    ...mod.filter(haScheda).map((m): VoceRicerca => ({ g: "modello", t: m.name, d: m.company.name, h: `${PAGINE.modelli[l]}/${m.slug}` })),
    ...lista.map((p): VoceRicerca => ({ g: "azienda", t: p.nome, d: p.paese.split(" / ").map((c) => nomePaese(c, l)).join(" / "),
      h: p.premium ? `${PAGINE.directory[l]}/${p.slug}` : `${PAGINE.directory[l]}?q=${encodeURIComponent(p.nome)}` })),
    ...news.map((n): VoceRicerca => ({ g: "notizia", t: inLingua(n.title, l), d: inLingua(n.summary, l).slice(0, 90), h: `${PAGINE.notizie[l]}/${n.slug}` })),
  ];
}
