/**
 * L'occhio dell'umanoide, nell'hero.
 * Un'iride meccanica disegnata su <canvas>: fibre d'oro che ruotano piano, un diaframma
 * a otto lamelle che si apre e si chiude (respira, e si stringe quando il cursore si avvicina),
 * una lente con i riflessi, un anello HUD con tacche, gradi e un fascio di scansione.
 * L'occhio segue il puntatore con una molla e ogni tanto sbatte le palpebre.
 * Sul telefono (autonoma) lo sguardo si muove da solo; un tocco lo richiama.
 */
export function creaOcchio(tela: HTMLCanvasElement, autonoma = false) {
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0;
  let H = 0;
  let visibile = true;
  let vivo = true;
  const mouse = { x: -1, y: -1, attivo: false };
  let ultimoTocco = -1e9;
  // stato con molle: sguardo (spostamento dell'iride), apertura del diaframma, messa a fuoco
  const sg = { x: 0, y: 0, vx: 0, vy: 0 };
  let apertura = 0.34;
  let fuoco = 0;
  let prossimoBattito = performance.now() + 4000;
  let battito = -1;

  const ORO = "212,162,58";
  const CREMA = "255,241,209";

  const misura = () => {
    const r = tela.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    tela.width = W * dpr;
    tela.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const disegna = (t: number) => {
    const k = t / 1000;
    ctx.clearRect(0, 0, W, H);
    const R = Math.min(W * 0.32, H * 0.34);
    const cx = W * 0.5;
    const cy = H * 0.47;

    // dove guarda: il cursore, o un andirivieni lento
    let tx = 0;
    let ty = 0;
    if (mouse.attivo && !(autonoma && t - ultimoTocco > 2500)) {
      tx = (mouse.x - cx) / (W * 0.5);
      ty = (mouse.y - cy) / (H * 0.5);
    } else {
      tx = Math.sin(k * 0.37) * 0.7 + Math.sin(k * 1.1) * 0.12;
      ty = Math.sin(k * 0.53 + 1) * 0.45;
    }
    tx = Math.max(-1, Math.min(1, tx));
    ty = Math.max(-1, Math.min(1, ty));
    // molla: lo sguardo arriva con un piccolo rimbalzo, come un attuatore
    sg.vx += (tx * R * 0.16 - sg.x) * 0.06;
    sg.vy += (ty * R * 0.12 - sg.y) * 0.06;
    sg.vx *= 0.78;
    sg.vy *= 0.78;
    sg.x += sg.vx;
    sg.y += sg.vy;

    // messa a fuoco: quanto il cursore è vicino al centro dell'occhio
    const d = mouse.attivo ? Math.hypot(mouse.x - cx, mouse.y - cy) : 1e9;
    const vicino = Math.max(0, 1 - d / (R * 1.6));
    fuoco += (vicino - fuoco) * 0.08;
    // il diaframma respira e si stringe quando il cursore è vicino
    const obiettivo = 0.36 + Math.sin(k * 0.9) * 0.05 - fuoco * 0.17;
    apertura += (obiettivo - apertura) * 0.07;

    const ix = cx + sg.x;
    const iy = cy + sg.y;
    const rIride = R * 0.62;
    const rPupilla = rIride * apertura;

    /* ---- anello esterno HUD (fermo rispetto allo sguardo) ---------------- */
    ctx.save();
    ctx.translate(cx, cy);
    // cerchio sottile
    ctx.strokeStyle = `rgba(${ORO},0.22)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, R * 1.02, 0, Math.PI * 2);
    ctx.stroke();
    // tacche: una ogni 3°, lunghe ogni 30°
    const rot = k * 0.05;
    for (let i = 0; i < 120; i++) {
      const a = rot + (i / 120) * Math.PI * 2;
      const lunga = i % 10 === 0;
      const r1 = R * 1.06;
      const r2 = R * (lunga ? 1.13 : 1.09);
      ctx.strokeStyle = `rgba(${ORO},${lunga ? 0.55 : 0.2})`;
      ctx.lineWidth = lunga ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    // archi che ruotano in verso opposto
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a0 = -k * 0.22 + i * ((Math.PI * 2) / 3);
      ctx.strokeStyle = `rgba(${CREMA},${0.35 + fuoco * 0.4})`;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.18, a0, a0 + 0.55);
      ctx.stroke();
    }
    // fascio di scansione
    const sa = k * 0.7;
    const g = ctx.createConicGradient ? ctx.createConicGradient(sa - 0.6, 0, 0) : null;
    if (g) {
      g.addColorStop(0, `rgba(${ORO},0)`);
      g.addColorStop(0.09, `rgba(${ORO},0.14)`);
      g.addColorStop(0.0955, `rgba(${ORO},0)`);
      g.addColorStop(1, `rgba(${ORO},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, R * 1.16, 0, Math.PI * 2);
      ctx.arc(0, 0, R * 0.98, 0, Math.PI * 2, true);
      ctx.fill();
    }
    // etichette ai quattro punti cardinali
    ctx.font = `${Math.max(9, R * 0.032)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    ctx.fillStyle = `rgba(${ORO},0.6)`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const gradi = (((Math.atan2(sg.y, sg.x) * 180) / Math.PI + 360) % 360).toFixed(1);
    ctx.fillText(`AU·01`, 0, -R * 1.26);
    ctx.fillText(`${gradi}°`, R * 1.3, 0);
    ctx.fillText(fuoco > 0.4 ? "LOCK" : "SCAN", -R * 1.3, 0);
    ctx.restore();

    /* ---- iride: alone, fibre che ruotano, anelli ------------------------- */
    ctx.save();
    ctx.translate(ix, iy);
    const alone = ctx.createRadialGradient(0, 0, rIride * 0.2, 0, 0, rIride * 1.35);
    alone.addColorStop(0, `rgba(${ORO},${0.2 + fuoco * 0.15})`);
    alone.addColorStop(0.6, `rgba(${ORO},0.06)`);
    alone.addColorStop(1, `rgba(${ORO},0)`);
    ctx.fillStyle = alone;
    ctx.beginPath();
    ctx.arc(0, 0, rIride * 1.35, 0, Math.PI * 2);
    ctx.fill();

    const fibre = 180;
    const ruota = k * 0.08;
    for (let i = 0; i < fibre; i++) {
      const a = ruota + (i / fibre) * Math.PI * 2;
      // lunghezza e luce variano come in un'iride vera, ma con un ordine meccanico
      const v = 0.5 + 0.5 * Math.sin(i * 12.9898) * Math.cos(i * 4.1414);
      const r1 = rPupilla * 1.08 + v * rIride * 0.08;
      const r2 = rIride * (0.86 + 0.14 * Math.abs(Math.sin(i * 0.7 + k * 0.4)));
      const luce = 0.12 + 0.32 * v + fuoco * 0.25;
      ctx.strokeStyle = i % 6 === 0 ? `rgba(${CREMA},${luce})` : `rgba(${ORO},${luce})`;
      ctx.lineWidth = i % 6 === 0 ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
      ctx.stroke();
    }
    // bordo dell'iride e anello interno tratteggiato
    ctx.strokeStyle = `rgba(${ORO},0.85)`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rIride, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([2, 6]);
    ctx.strokeStyle = `rgba(${CREMA},0.4)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, rIride * 0.78, -ruota * 2, Math.PI * 2 - ruota * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    /* ---- diaframma: otto lamelle attorno alla pupilla --------------------- */
    const lamelle = 8;
    const torsione = -apertura * 2.2 + k * 0.03;
    for (let i = 0; i < lamelle; i++) {
      const a = torsione + (i / lamelle) * Math.PI * 2;
      const a2 = a + (Math.PI * 2) / lamelle;
      // ogni lamella: dal bordo della pupilla (poligono) fino all'anello interno
      const p1x = Math.cos(a) * rPupilla;
      const p1y = Math.sin(a) * rPupilla;
      const p2x = Math.cos(a2) * rPupilla;
      const p2y = Math.sin(a2) * rPupilla;
      const e = rIride * 0.5;
      ctx.fillStyle = "rgba(4,10,22,0.92)";
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(Math.cos(a2 - 0.25) * Math.max(e, rPupilla * 1.3), Math.sin(a2 - 0.25) * Math.max(e, rPupilla * 1.3));
      ctx.lineTo(Math.cos(a - 0.25) * Math.max(e, rPupilla * 1.3), Math.sin(a - 0.25) * Math.max(e, rPupilla * 1.3));
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(${ORO},0.75)`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.stroke();
    }
    // pupilla: nero profondo, anello della lente, riflessi
    ctx.fillStyle = "#020610";
    ctx.beginPath();
    ctx.arc(0, 0, rPupilla * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(${ORO},${0.5 + fuoco * 0.4})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, rPupilla * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(${ORO},${0.7 + fuoco * 0.3})`;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2, rPupilla * 0.08), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(-rPupilla * 0.38, -rPupilla * 0.42, rPupilla * 0.16, rPupilla * 0.09, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.arc(rPupilla * 0.3, rPupilla * 0.34, rPupilla * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    /* ---- palpebre: ogni tanto l'occhio si chiude e si riapre -------------- */
    if (!ridotto && battito < 0 && t > prossimoBattito) battito = t;
    if (battito >= 0) {
      const p = (t - battito) / 260;
      if (p >= 1) {
        battito = -1;
        prossimoBattito = t + 5000 + Math.random() * 5000;
      } else {
        const c = Math.sin(p * Math.PI); // 0 → 1 → 0
        const h = R * 1.2 * c;
        ctx.fillStyle = "rgba(5,13,29,0.97)";
        // palpebra superiore e inferiore, con il bordo curvo e un filo d'oro
        for (const lato of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx - R * 1.4, cy + lato * R * 1.4);
          ctx.lineTo(cx + R * 1.4, cy + lato * R * 1.4);
          ctx.lineTo(cx + R * 1.4, cy + lato * (R * 1.4 - h));
          ctx.quadraticCurveTo(cx, cy + lato * (R * 1.4 - h * 1.9), cx - R * 1.4, cy + lato * (R * 1.4 - h));
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  };

  const giro = (t: number) => {
    if (!vivo) return;
    if (visibile && !document.hidden) disegna(t);
    requestAnimationFrame(giro);
  };
  const suMouse = (e: MouseEvent) => {
    const r = tela.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.attivo = true;
  };
  const suTocco = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    const r = tela.getBoundingClientRect();
    mouse.x = t.clientX - r.left;
    mouse.y = t.clientY - r.top;
    mouse.attivo = true;
    ultimoTocco = performance.now();
  };
  const osservatore =
    "IntersectionObserver" in window
      ? new IntersectionObserver((v) => {
          visibile = v[0]?.isIntersecting ?? true;
        })
      : null;
  osservatore?.observe(tela);
  window.addEventListener("mousemove", suMouse);
  if (autonoma) {
    window.addEventListener("touchstart", suTocco, { passive: true });
    window.addEventListener("touchmove", suTocco, { passive: true });
  }
  window.addEventListener("resize", misura);
  misura();
  if (ridotto) disegna(1500);
  else requestAnimationFrame(giro);

  return {
    pulisci: () => {
      vivo = false;
      osservatore?.disconnect();
      window.removeEventListener("mousemove", suMouse);
      window.removeEventListener("touchstart", suTocco);
      window.removeEventListener("touchmove", suTocco);
      window.removeEventListener("resize", misura);
    },
  };
}
