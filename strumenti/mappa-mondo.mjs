// Genera app/mappa-mondo.ts: il planisfero a puntini (terre emerse, Natural Earth 1:110m via world-atlas)
// e la posizione sulla carta di ogni paese, per la mappa della directory.
// Uso (una volta, poi basta il file generato):
//   npm i --no-save d3-geo@3 topojson-client@3 world-atlas@2 && node strumenti/mappa-mondo.mjs
import { geoNaturalEarth1, geoContains } from "d3-geo";
import { feature } from "topojson-client";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const atlante = JSON.parse(fs.readFileSync(require.resolve("world-atlas/land-110m.json")));
const land = feature(atlante, atlante.objects.land);

const W = 1000, H = 520, PASSO = 8;
const proj = geoNaturalEarth1().fitExtent([[6, 6], [W - 6, H - 6]], { type: "Sphere" });

let punti = "";
for (let y = PASSO / 2, k = 0; y < H; y += PASSO, k++)
  for (let x = PASSO / 2 + (k % 2 ? PASSO / 2 : 0); x < W; x += PASSO) {
    const ll = proj.invert([x, y]);
    if (ll && ll[1] > -58 && geoContains(land, ll)) punti += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
  }

// nome italiano (come nei dati della directory) → [lon, lat] del baricentro dell'attività del paese
const PAESI = {
  "Cina": [113.5, 30.5], "Stati Uniti": [-98, 39], "Corea del Sud": [127.5, 36.5], "Giappone": [138.5, 36.2], "Germania": [10.4, 51.1],
  "India": [78.9, 21.5], "Francia": [2.5, 46.6], "Regno Unito": [-1.8, 52.6], "Canada": [-79.4, 45.5], "Russia": [37.6, 55.7],
  "Italia": [12.5, 42.8], "Vietnam": [105.8, 18], "Taiwan": [121, 23.7], "Svezia": [15.5, 59.5], "Norvegia": [10, 60.5],
  "Turchia": [33, 39.3], "Australia": [146, -33.5], "Repubblica Ceca": [15.5, 49.8], "Polonia": [19.4, 52.1], "Svizzera": [8.2, 46.8],
  "Hong Kong": [114.2, 22.3], "Israele": [34.9, 31.5], "Spagna": [-3.7, 40.2], "Portogallo": [-8.2, 39.6], "Singapore": [103.8, 1.35],
  "Iran": [53.7, 32.4], "Paesi Bassi": [5.3, 52.1], "Belgio": [4.5, 50.6], "Danimarca": [9.5, 56], "Finlandia": [25.7, 61.9],
  "Austria": [14.5, 47.5], "Irlanda": [-8, 53.4], "Grecia": [22, 39.1], "Ungheria": [19.5, 47.2], "Romania": [25, 45.9],
  "Ucraina": [31.2, 49], "Estonia": [25, 58.6], "Lituania": [23.9, 55.2], "Slovenia": [14.8, 46.1], "Croazia": [15.2, 45.1],
  "Emirati Arabi Uniti": [54.4, 24], "Arabia Saudita": [45, 24], "Qatar": [51.2, 25.3], "Egitto": [31.2, 30], "Sudafrica": [25, -29],
  "Nigeria": [8, 9.5], "Kenya": [37.9, -0.5], "Marocco": [-6.8, 33], "Brasile": [-47.9, -15.8], "Messico": [-102, 23.6],
  "Argentina": [-63.6, -34.6], "Cile": [-71, -33.4], "Colombia": [-74, 4.6], "Indonesia": [106.8, -6.2], "Malaysia": [101.7, 3.1],
  "Thailandia": [100.5, 13.8], "Filippine": [121, 14.6], "Pakistan": [69.3, 30.4], "Bangladesh": [90.4, 23.7], "Nuova Zelanda": [174.8, -41.3],
  "Kazakistan": [71.4, 51.2], "Lussemburgo": [6.1, 49.8], "Islanda": [-21.9, 64.1], "Serbia": [20.5, 44.8], "Bulgaria": [23.3, 42.7],
  "Slovacchia": [19.7, 48.7], "Lettonia": [24.1, 56.9], "Cipro": [33.4, 35.1], "Malta": [14.5, 35.9], "Giordania": [36, 31.9],
  "Armenia": [44.5, 40.2], "Georgia": [43.4, 42.3], "Uzbekistan": [64.6, 41.4], "Perù": [-75, -9.2], "Uruguay": [-56.2, -34.9],
};
const pos = {};
for (const [n, ll] of Object.entries(PAESI)) { const [x, y] = proj(ll); pos[n] = [+x.toFixed(1), +y.toFixed(1)]; }

const out = `// File generato da strumenti/mappa-mondo.mjs: non modificarlo a mano.
/* eslint-disable */
export const MONDO_W = ${W};
export const MONDO_H = ${H};
/** terre emerse a puntini (un percorso solo: "M x y h0" per ogni punto) */
export const MONDO_PUNTI = ${JSON.stringify(punti)};
/** posizione sulla carta di ogni paese, con i nomi italiani usati nei dati */
export const MONDO_PAESI: Record<string, [number, number]> = ${JSON.stringify(pos)};
`;
fs.writeFileSync(new URL("../app/mappa-mondo.ts", import.meta.url), out);
console.log("punti:", punti.split("M").length - 1, "paesi:", Object.keys(pos).length, "byte:", out.length);
