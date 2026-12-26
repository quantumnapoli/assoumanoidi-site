import type { Lingua } from "../lingue";
import { rotte } from "../rotte";
import { testi } from "../testi";
import { Nav } from "./Nav";
import { Piede } from "./Piede";

/** Barra e piè di pagina attorno a una pagina interna. */
export function Guscio({ lingua, altraLingua, children }: { lingua: Lingua; altraLingua: string; children: React.ReactNode }) {
  const { NAV, NAV_TESTI } = testi(lingua);
  const ROTTE = rotte(lingua);
  return (
    <>
      <Nav sottopagina lingua={lingua} voci={NAV(ROTTE)} testi={NAV_TESTI} aderisci={ROTTE.aderisci} altraLingua={altraLingua} />
      {children}
      <Piede lingua={lingua} />
    </>
  );
}

export function Testa({ art, a, b, children }: { art: string; a: string; b: string; children?: React.ReactNode }) {
  return (
    <header className="au-pag-testa">
      <div className="art">{art}</div>
      <h1>{a}{" "}<br /><span className="h">{b}</span></h1>
      {children}
    </header>
  );
}
