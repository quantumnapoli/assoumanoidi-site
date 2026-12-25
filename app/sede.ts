/**
 * Dati fiscali dell'associazione, dal certificato di attribuzione del codice fiscale
 * (Agenzia delle Entrate, 24 dicembre 2026). Unico punto da aggiornare: piè di pagina,
 * colophon della rivista e dati strutturati leggono da qui.
 */
export const SEDE = {
  via: "Via Protospata Lupo 54",
  cap: "75100",
  comune: "Matera",
  provincia: "MT",
  codiceFiscale: "93072620771",
} as const;

export const INDIRIZZO = `${SEDE.via}, ${SEDE.cap} ${SEDE.comune} (${SEDE.provincia})`;
