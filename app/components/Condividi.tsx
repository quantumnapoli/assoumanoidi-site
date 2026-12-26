"use client";

import { useState } from "react";
import type { Lingua } from "../lingue";

/** Condivisione del telefono dove c'è, altrimenti copia il link. `copia` copia sempre un testo (per le citazioni). */
export function Condividi({ lingua, testo, percorso, copia, etichetta }: { lingua: Lingua; testo?: string; percorso?: string; copia?: string; etichetta?: string }) {
  const [esito, setEsito] = useState<"" | "ok" | "ko">("");
  const it = lingua === "it";
  const fai = async () => {
    const url = percorso ? new URL(percorso, location.origin).toString() : location.href;
    try {
      if (!copia && navigator.share && matchMedia("(pointer: coarse)").matches) return await navigator.share({ text: testo, url });
      await navigator.clipboard.writeText(copia ?? url);
      setEsito("ok");
    } catch (e) {
      // chi chiude il pannello di condivisione non ha sbagliato niente
      if ((e as Error).name === "AbortError") return;
      setEsito("ko");
    }
    setTimeout(() => setEsito(""), 2400);
  };
  return (
    <button type="button" className="btn btn-sm btn-pieno" onClick={fai}>
      <span aria-live="polite">{esito === "ok" ? (it ? "Copiato ✓" : "Copied ✓") : esito === "ko" ? (it ? "Copia non riuscita" : "Copy failed") : etichetta ?? (it ? "Condividi" : "Share")}</span>
    </button>
  );
}
