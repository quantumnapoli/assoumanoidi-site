/**
 * Sagome in scala: riempiono sempre tutta l'altezza del riquadro (80×200), quindi basta dare all'SVG l'altezza giusta.
 * Sono simboli per tipo (persona, umanoide, umanoide su ruote), non ritratti dei singoli robot.
 */
export type TipoSagoma = "persona" | "umanoide" | "umanoide su ruote";

export function Sagoma({ tipo, altezza }: { tipo: TipoSagoma; altezza: number | string }) {
  return (
    <svg className={`au-sagoma ${tipo === "persona" ? "persona" : "robot"}`} viewBox="0 0 80 200" style={{ height: altezza }} aria-hidden="true">
      {tipo === "persona" ? (
        <>
          <circle cx="40" cy="14" r="14" />
          <path d="M28 32h24c12 0 18 7 19 18l3 47a6 6 0 0 1-12 1l-4-35v53l-2 78a6 6 0 0 1-12 0l-3-74h-2l-3 74a6 6 0 0 1-12 0l-2-78V63l-4 35a6 6 0 0 1-12-1l3-47c1-11 7-18 19-18Z" />
        </>
      ) : (
        <>
          <path d="M31 0h18a7 7 0 0 1 7 7v13a7 7 0 0 1-7 7H31a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7Zm0 8a3 3 0 0 0-3 3v2a3 3 0 0 0 3 3h18a3 3 0 0 0 3-3v-2a3 3 0 0 0-3-3Z" fillRule="evenodd" />
          <path d="M26 31h28a6 6 0 0 1 6 6l-4 42a5 5 0 0 1-5 5H29a5 5 0 0 1-5-5l-4-42a6 6 0 0 1 6-6Z" />
          <circle cx="13" cy="40" r="7" /><circle cx="67" cy="40" r="7" />
          <rect x="8" y="50" width="10" height="24" rx="5" /><rect x="62" y="50" width="10" height="24" rx="5" />
          <rect x="7" y="77" width="10" height="28" rx="5" /><rect x="63" y="77" width="10" height="28" rx="5" />
          {tipo === "umanoide" ? (
            <>
              <rect x="25" y="87" width="30" height="13" rx="5" />
              <rect x="24" y="103" width="13" height="40" rx="6" /><rect x="43" y="103" width="13" height="40" rx="6" />
              <rect x="25" y="146" width="11" height="42" rx="5" /><rect x="44" y="146" width="11" height="42" rx="5" />
              <rect x="20" y="190" width="18" height="10" rx="4" /><rect x="42" y="190" width="18" height="10" rx="4" />
            </>
          ) : (
            <>
              <rect x="33" y="87" width="14" height="74" rx="6" />
              <rect x="12" y="164" width="56" height="20" rx="8" />
              <circle cx="22" cy="190" r="10" /><circle cx="58" cy="190" r="10" />
            </>
          )}
        </>
      )}
    </svg>
  );
}
