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
      window.setTimeout(() => {
        const a = el.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }],
          { duration: 650, easing: EASE, fill: "forwards" },
        );
        a.onfinish = () => {
          html.classList.remove("au-entra");
          a.cancel();
        };
      }, 80);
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
      const an = el.animate(
        [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }],
        { duration: 480, easing: EASE, fill: "forwards" },
      );
      an.onfinish = () => {
        location.href = url.href;
      };
    };
    document.addEventListener("click", alClic);

    // tornando indietro dalla cache del browser la tenda non deve restare chiusa
    const alRitorno = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      inCorso = false;
      el.getAnimations().forEach((x) => x.cancel());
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
      <img src="/loghi/assoumanoidi-verticale-scuro.svg" alt="" width={240} height={101} />
    </div>
  );
}
