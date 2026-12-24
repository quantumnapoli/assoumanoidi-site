import type { Lingua } from "../lingue";
import { rotte } from "../rotte";
import { INDIRIZZO, SEDE } from "../sede";
import { testi } from "../testi";
import { LinkFuturo } from "./Futuro";

const ICONE: Record<string, React.ReactNode> = {
  Instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </>
  ),
  LinkedIn: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  YouTube: (
    <>
      <path d="M22 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.8-1.8C18.3 5 12 5 12 5s-6.3 0-7.8.5A2.5 2.5 0 0 0 2.4 7.3 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.7 2.5 2.5 0 0 0 1.8 1.8C5.7 19 12 19 12 19s6.3 0 7.8-.5a2.5 2.5 0 0 0 1.8-1.8C22 15.2 22 12 22 12z" />
      <path d="M10 15V9l5 3-5 3z" />
    </>
  ),
};

export function Piede({ lingua = "it" }: { lingua?: Lingua }) {
  const { PAYOFF, PIEDE, SOCIAL } = testi(lingua);
  const ROTTE = rotte(lingua);
  return (
    <footer className="piede">
      <div className="piede-in">
        <div className="piede-marchio">
          <img className="piede-logo" src="/loghi/assoumanoidi-verticale-scuro.svg" alt="AssoUmanoidi" width={240} height={101} />
          <p className="piede-payoff">{PAYOFF}</p>
          <p className="piede-motto">{PIEDE.motto}</p>
          <div className="social" style={{ marginTop: 22 }}>
            {SOCIAL.map((s) => (
              <a
                key={s.nome}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.nome}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  {ICONE[s.nome]}
                </svg>
              </a>
            ))}
          </div>
        </div>

        <div className="piede-cols">
          {PIEDE.colonne.map((col) => (
            <nav className="piede-col" key={col.titolo}>
              <span className="piede-col-titolo">{col.titolo}</span>
              {col.voci.map((v) => (
                <LinkFuturo key={v.testo} chiave={v.chiave}>
                  {v.testo}
                </LinkFuturo>
              ))}
            </nav>
          ))}
          <nav className="piede-col">
            <span className="piede-col-titolo">{PIEDE.partecipa.titolo}</span>
            <a href={ROTTE.aderisci}>{PIEDE.partecipa.aderisci}</a>
            <a href={ROTTE.rete}>{PIEDE.partecipa.collabora}</a>
            <LinkFuturo chiave="contatti">{PIEDE.partecipa.contatti}</LinkFuturo>
          </nav>
        </div>
      </div>

      <div className="piede-basso">
        <span>
          © {new Date().getFullYear()} AssoUmanoidi — {PIEDE.copyright}
        </span>
        <span>
          {INDIRIZZO}, {PIEDE.paese}
        </span>
        <span>
          {lingua === "en" ? "Tax code" : "Codice fiscale"} {SEDE.codiceFiscale}
        </span>
        <LinkFuturo chiave="privacy">{lingua === "en" ? "Privacy policy" : "Privacy"}</LinkFuturo>
        <a href={rotte(lingua).cookie.href}>Cookie policy</a>
        <a href="/download/assoumanoidi-logo-kit.zip" download>
          Logo kit (ZIP)
        </a>
      </div>
    </footer>
  );
}
