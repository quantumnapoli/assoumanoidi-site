/**
 * Le due mani nell'hero: una umana e una robotica che si cercano, come nella Creazione di Adamo,
 * fatte di punti. I punti vengono da una foto campionata una volta sola (public/mani-punti.json:
 * x, y, luce e lato per ogni punto); qui si compongono all'apertura, respirano, si avvicinano piano
 * e il mouse li disperde (una molla li riporta a posto). Tra i due indici pulsa una scintilla.
 */
type Punto = { ox: number; oy: number; x: number; y: number; vx: number; vy: number; l: number; robot: boolean; s: number };

export function creaMani(tela: HTMLCanvasElement, autonoma = false) {
  const ctx = tela.getContext("2d");
  if (!ctx) return null;
  const ridotto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W = 0;
  let H = 0;
  let iw = 1344;
  let ih = 752;
  let grezzi: Uint8Array | null = null;
  let punti: Punto[] = [];
  let scala = 1;
  let ox0 = 0;
  let oy0 = 0;
  let visibile = true;
  let vivo = true;
  const mouse = { x: -1e4, y: -1e4 };
  let ultimoTocco = -1e9;
  // il varco tra i due indici, nelle coordinate della foto
  const VARCO = { x: 672, y: 336 };

  const posiziona = () => {
    if (!grezzi) return;
    const r = tela.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    tela.width = W * dpr;
    tela.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // la foto occupa tutta la larghezza (un po' di più sul telefono, dove le mani si tagliano ai lati)
    scala = (W / iw) * (W < 700 ? 1.6 : 1.04);
    ox0 = W / 2 - VARCO.x * scala;
    oy0 = H * 0.52 - VARCO.y * scala;
    const vecchi = punti;
    punti = [];
    for (let i = 0; i < grezzi.length; i += 6) {
      const x = grezzi[i] | (grezzi[i + 1] << 8);
      const y = grezzi[i + 2] | (grezzi[i + 3] << 8);
      const l = grezzi[i + 4] / 255;
      const robot = grezzi[i + 5] === 1;
      const px = ox0 + x * scala;
      const py = oy0 + y * scala;
      const v = vecchi[punti.length];
      punti.push({
        ox: px, oy: py,
        // la prima volta i punti partono sparsi ai lati: le mani si compongono entrando
        x: v ? v.x : robot ? W + Math.random() * W * 0.4 : -Math.random() * W * 0.4,
        y: v ? v.y : py + (Math.random() - 0.5) * H * 0.6,
        vx: 0, vy: 0, l, robot,
        s: (0.6 + l * 1.3) * Math.max(0.8, Math.min(1.3, scala * 1.2)),
      });
    }
  };

  // otto fasce di colore (quattro di luce per lato): poche fillStyle per frame anche con 7000 punti
  const COLORI = (robot: boolean, f: number) =>
    robot ? `rgba(236,188,96,${0.3 + f * 0.65})` : `rgba(255,236,212,${0.28 + f * 0.68})`;

  const disegna = (t: number) => {
    const k = t / 1000;
    if (autonoma && t - ultimoTocco > 2500) {
      mouse.x = W * (0.5 + 0.34 * Math.sin(k * 0.45));
      mouse.y = H * (0.5 + 0.22 * Math.sin(k * 0.7 + 1.2));
    }
    ctx.clearRect(0, 0, W, H);
    // respiro e avvicinamento: le mani si cercano e si ritraggono di pochi pixel
    const cerca = Math.sin(k * 0.6) * 7 * scala * 1.4;
    const respiro = Math.sin(k * 1.1) * 2;
    const RAGGIO = Math.max(110, W * 0.09);
    const fasce: Array<Array<number>> = Array.from({ length: 8 }, () => []);

    for (const p of punti) {
      const tx = p.ox + (p.robot ? -cerca : cerca);
      const ty = p.oy + respiro * (p.robot ? -1 : 1);
      const dx = p.x - mouse.x;
      const dy = p.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < RAGGIO && d > 0.1) {
        const f = (1 - d / RAGGIO) * 3.2;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
      p.vx += (tx - p.x) * 0.045;
      p.vy += (ty - p.y) * 0.045;
      p.vx *= 0.82;
      p.vy *= 0.82;
      p.x += p.vx;
      p.y += p.vy;
      const fascia = Math.min(3, Math.floor(p.l * 4)) + (p.robot ? 4 : 0);
      fasce[fascia].push(p.x, p.y, p.s);
    }
    fasce.forEach((f, i) => {
      if (!f.length) return;
      ctx.fillStyle = COLORI(i >= 4, (i % 4) / 3);
      for (let j = 0; j < f.length; j += 3) ctx.fillRect(f[j], f[j + 1], f[j + 2], f[j + 2]);
    });

    // la scintilla tra i due indici: un nucleo che pulsa e qualche filo di luce
    const sx = ox0 + VARCO.x * scala;
    const sy = oy0 + VARCO.y * scala;
    const pulsa = 0.6 + 0.4 * Math.sin(k * 3.2);
    const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 90 * scala * 1.6);
    rg.addColorStop(0, `rgba(255,236,190,${0.75 * pulsa})`);
    rg.addColorStop(0.15, `rgba(232,164,5,${0.35 * pulsa})`);
    rg.addColorStop(1, "rgba(232,164,5,0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy, 90 * scala * 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,240,205,${0.5 * pulsa})`;
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const a = k * 0.8 + i * 1.26;
      const l = (14 + 10 * Math.sin(k * 2 + i)) * scala * 1.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l * 0.5);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff6e0";
    ctx.beginPath();
    ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  };

  const giro = (t: number) => {
    if (!vivo) return;
    if (visibile && !document.hidden && punti.length) disegna(t);
    requestAnimationFrame(giro);
  };
  const suMouse = (e: MouseEvent) => {
    const r = tela.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  };
  const suTocco = (e: TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    const r = tela.getBoundingClientRect();
    mouse.x = t.clientX - r.left;
    mouse.y = t.clientY - r.top;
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
  window.addEventListener("resize", posiziona);

  fetch("/mani-punti.json")
    .then((r) => r.json())
    .then((d: { w: number; h: number; punti: string }) => {
      iw = d.w;
      ih = d.h;
      const bin = atob(d.punti);
      grezzi = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) grezzi[i] = bin.charCodeAt(i);
      posiziona();
      if (ridotto) {
        punti.forEach((p) => ((p.x = p.ox), (p.y = p.oy)));
        disegna(0);
      } else requestAnimationFrame(giro);
    })
    .catch(() => {});
  void ih;

  return {
    pulisci: () => {
      vivo = false;
      osservatore?.disconnect();
      window.removeEventListener("mousemove", suMouse);
      window.removeEventListener("touchstart", suTocco);
      window.removeEventListener("touchmove", suTocco);
      window.removeEventListener("resize", posiziona);
    },
  };
}
