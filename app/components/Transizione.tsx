"use client";

import { useEffect, useRef } from "react";

/**
 * Taglio tra le pagine: cliccando un link interno una tenda scura sale dal basso
 * con il logo, la pagina si carica, e sulla nuova la tenda si toglie verso l'alto.
 * Il segno di passaggio sta in sessionStorage: lo legge lo script in <head> (vedi
 * shell.tsx) che mette `au-entra` sull'<html> prima del primo disegno, così la tenda
 * è già chiusa quando arriva la pagina nuova e non c'è nessun lampo.
 * Con «riduci movimento» non c'è nessuna tenda.
 */
const CHIAVE = "au-trans";
const EASE = "cubic-bezier(0.76, 0, 0.24, 1)";

/* Il taglio è obliquo: il bordo che avanza sale da destra verso sinistra.
   Poligoni a quattro punti (alto-sx, alto-dx, basso-dx, basso-sx), sempre con lo stesso numero di vertici
   così il browser può interpolarli. */
const CHIUSO_SOTTO = "polygon(0% 135%, 100% 100%, 100% 135%, 0% 135%)";
const PIENO = "polygon(0% -35%, 100% -35%, 100% 135%, 0% 135%)";
const ENTRA_FINE = "polygon(0% 0%, 100% -35%, 100% 135%, 0% 135%)";
const ESCE_FINE = "polygon(0% -35%, 100% -35%, 100% -35%, 0% 0%)";

export function Transizione() {
  const rif = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rif.current;
    if (!el) return;
    const html = document.documentElement;
    const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inCorso = false;

    const apri = () => {
      try {
        sessionStorage.removeItem(CHIAVE);
      } catch {}
      if (!html.classList.contains("au-entra")) return;
      if (ridotto) {
        html.classList.remove("au-entra");
        return;
      }
      const blu = el.querySelector<HTMLElement>(".au-trans-blu");
      const oro = el.querySelector<HTMLElement>(".au-trans-oro");
      const logo = el.querySelector<HTMLElement>(".au-trans-logo");
      window.setTimeout(() => {
        logo?.animate([{ opacity: 1, transform: "scale(1) rotate(0deg)" }, { opacity: 0, transform: "scale(1.25) rotate(8deg)" }], {
          duration: 320, easing: "ease-in", fill: "forwards",
        });
        // il blu si ritira per primo, il filo d'oro gli va dietro
        blu?.animate([{ clipPath: PIENO }, { clipPath: ESCE_FINE }], { duration: 720, delay: 180, easing: EASE, fill: "forwards" });
        const a = oro?.animate([{ clipPath: PIENO }, { clipPath: ESCE_FINE }], { duration: 720, delay: 260, easing: EASE, fill: "forwards" });
        if (!a) return html.classList.remove("au-entra");
        a.onfinish = () => {
          html.classList.remove("au-entra");
          el.getAnimations({ subtree: true }).forEach((x) => x.cancel());
        };
      }, 60);
    };
    apri();

    const alClic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || ridotto || inCorso) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download") || a.dataset.senzaTaglio !== undefined) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      // ancore nella stessa pagina e file: niente taglio
      if (url.pathname === location.pathname && url.search === location.search) return;
      if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith(".html")) return;
      e.preventDefault();
      inCorso = true;
      try {
        sessionStorage.setItem(CHIAVE, "1");
      } catch {}
      el.style.visibility = "visible";
      const blu = el.querySelector<HTMLElement>(".au-trans-blu");
      const oro = el.querySelector<HTMLElement>(".au-trans-oro");
      const logo = el.querySelector<HTMLElement>(".au-trans-logo");
      // il filo d'oro apre il taglio, il blu lo riempie subito dopo, poi entra il simbolo
      oro?.animate([{ clipPath: CHIUSO_SOTTO }, { clipPath: ENTRA_FINE }], { duration: 620, easing: EASE, fill: "forwards" });
      const an = blu?.animate([{ clipPath: CHIUSO_SOTTO }, { clipPath: ENTRA_FINE }], { duration: 620, delay: 80, easing: EASE, fill: "forwards" });
      logo?.animate([{ opacity: 0, transform: "scale(0.6) rotate(-12deg)" }, { opacity: 1, transform: "scale(1) rotate(0deg)" }], {
        duration: 420, delay: 420, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)", fill: "forwards",
      });
      const vai = () => {
        location.href = url.href;
      };
      if (!an) return vai();
      // si naviga quando il simbolo è entrato: un attimo per vederlo
      an.onfinish = () => window.setTimeout(vai, 260);
    };
    document.addEventListener("click", alClic);

    // tornando indietro dalla cache del browser la tenda non deve restare chiusa
    const alRitorno = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      inCorso = false;
      el.getAnimations({ subtree: true }).forEach((x) => x.cancel());
      el.style.visibility = "";
      html.classList.remove("au-entra");
    };
    window.addEventListener("pageshow", alRitorno);
    return () => {
      document.removeEventListener("click", alClic);
      window.removeEventListener("pageshow", alRitorno);
    };
  }, []);

  return (
    <div className="au-trans" ref={rif} aria-hidden="true">
      <div className="au-trans-oro" />
      <div className="au-trans-blu">
        <img className="au-trans-logo" src="/loghi/assoumanoidi-simbolo-scuro.svg" alt="" width={120} height={120} />
      </div>
    </div>
  );
}
