import type { Blocco, Inline } from "../dati";

/**
 * Disegna il testo formattato di una notizia (blocchi dalla piattaforma). Tutto passa da elementi React: niente HTML grezzo.
 * L'indirizzo di un link vale solo se è http(s), mailto o un percorso del sito (la piattaforma lo controlla già, qui un secondo controllo).
 */
const ok = (h: string) => /^(https?:\/\/|mailto:)[^\s<>"]+$/i.test(h) || /^\/(?!\/)[^\s<>"]*$/.test(h);

function inline(c: Inline[]): React.ReactNode {
  return c.map((x, i) => {
    if (x.t === "text") return x.v;
    if (x.t === "b") return <strong key={i}>{inline(x.c)}</strong>;
    if (x.t === "i") return <em key={i}>{inline(x.c)}</em>;
    if (!ok(x.href)) return <span key={i}>{inline(x.c)}</span>;
    return /^https?:/i.test(x.href)
      ? <a key={i} href={x.href} target="_blank" rel="noopener noreferrer">{inline(x.c)}</a>
      : <a key={i} href={x.href}>{inline(x.c)}</a>;
  });
}

export function TestoFormattato({ blocchi }: { blocchi: Blocco[] }) {
  return (
    <>
      {blocchi.map((b, i) => {
        if (b.t === "h2") return <h2 key={i}>{inline(b.c)}</h2>;
        if (b.t === "h3") return <h3 key={i}>{inline(b.c)}</h3>;
        if (b.t === "ul") return <ul key={i}>{b.items.map((it, j) => <li key={j}>{inline(it)}</li>)}</ul>;
        return <p key={i}>{inline(b.c)}</p>;
      })}
    </>
  );
}
