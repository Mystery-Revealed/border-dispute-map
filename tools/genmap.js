// Regenerate the Border Dispute Map geometry from real data.
// - Texas: canonical mapShapes.js outline (texas-interactive-map repo — real
//   GeoJSON, DP-simplified), inverted to lon/lat, re-projected into this frame.
// - Land / Mexico / states: Natural Earth 50m, clipped to the window, with the
//   canonical Texas coast spliced into the continental shoreline (same recipe
//   as explorers-routes-map tools/genmap.js) so border and coast agree exactly.
// - Rivers: NE 50m (Rio Grande), NE 10m North America supplement (Nueces).
//
// Frame (matches the hand-plotted v1 anchors): X=(lon+125)*30.3, Y=(43-lat)*37.5
// Window: lon -125..-92, lat 23..43  ->  viewBox 0 0 1000 750
//
// Usage: node genmap.js <mapShapes.js> <ne50m_land> <ne50m_countries>
//                       <ne50m_states> <ne50m_rivers> <ne10m_na_rivers> <out.json>

const fs = require('fs');

const PX = ([lon, lat]) => [(lon + 125) * 30.3, (43 - lat) * 37.5];
const WIN = { w: -125, e: -92, s: 23, n: 43 };

const [, , SHAPES, LAND, COUNTRIES, STATES, RIVERS50, RIVERS10, OUT] = process.argv;

// ---- canonical Texas outline -> lon/lat ----
const shapesSrc = fs.readFileSync(SHAPES, 'utf8');
const outlineStr = shapesSrc.match(/const TEXAS_OUTLINE =([\s\S]*?);/)[1]
  .split('+').map(s => s.trim().replace(/^"|"$/g, '')).join('');
const INV = ([x, y]) => [(x - 25) / 500 * 13.15 - 106.65, 36.5 - (y - 20) / 470 * 10.65];
const ring = [...outlineStr.matchAll(/[ML]\s*([\d.]+),([\d.]+)/g)]
  .map(m => INV([parseFloat(m[1]), parseFloat(m[2])]));
console.log('canonical outline pts:', ring.length);

// ---- helpers ----
const fmt = n => +n.toFixed(1);
function toPath(pts, close) {
  let d = '';
  pts.forEach((p, i) => { d += (i ? 'L' : 'M') + fmt(p[0]) + ',' + fmt(p[1]); });
  return d + (close ? 'Z' : '');
}
function dp(pts, eps) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = 0, idx = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const t = Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / len2));
      const px = ax + t * dx - pts[i][0], py = ay + t * dy - pts[i][1];
      const d2 = px * px + py * py;
      if (d2 > maxD) { maxD = d2; idx = i; }
    }
    if (Math.sqrt(maxD) > eps) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}
function clipPoly(pts, box) {
  const B = box || WIN;
  const edges = [p => p[0] >= B.w, p => p[0] <= B.e, p => p[1] >= B.s, p => p[1] <= B.n];
  const inter = (a, b, e) => {
    const v = [B.w, B.e, B.s, B.n][e];
    if (e < 2) { const t = (v - a[0]) / (b[0] - a[0]); return [v, a[1] + t * (b[1] - a[1])]; }
    const t = (v - a[1]) / (b[1] - a[1]); return [a[0] + t * (b[0] - a[0]), v];
  };
  let out = pts;
  for (let e = 0; e < 4; e++) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const cur = inp[i], prev = inp[(i + inp.length - 1) % inp.length];
      const ci = edges[e](cur), pi = edges[e](prev);
      if (ci) { if (!pi) out.push(inter(prev, cur, e)); out.push(cur); }
      else if (pi) out.push(inter(prev, cur, e));
    }
    if (!out.length) return [];
  }
  return out;
}
function polyArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
}
const dist2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
const nearestIdx = (pts, t) => {
  let best = 0, bd = Infinity;
  pts.forEach((p, i) => { const d = dist2(p, t); if (d < bd) { bd = d; best = i; } });
  return best;
};
const rings = geom =>
  (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).map(g => g[0]);
const lines = geom =>
  geom.type === 'LineString' ? [geom.coordinates] : geom.coordinates;

// ---- NE land, clipped + canonical coast spliced ----
const land = JSON.parse(fs.readFileSync(LAND, 'utf8'));
const polys = [];
for (const f of land.features)
  for (const r of rings(f.geometry)) {
    const c = clipPoly(r);
    if (c.length > 2 && Math.abs(polyArea(c)) > 0.05) polys.push(c);
  }
polys.sort((a, b) => Math.abs(polyArea(b)) - Math.abs(polyArea(a)));
console.log('clipped land polys:', polys.length);

const SABINE = [-93.87, 29.7], RGMOUTH = [-97.15, 25.95];
const continent = polys[0];
const oSab = nearestIdx(ring, SABINE), oRG = nearestIdx(ring, RGMOUTH);
const coastSeg = ring.slice(Math.min(oSab, oRG), Math.max(oSab, oRG) + 1);
const coastSabFirst = dist2(coastSeg[0], SABINE) < dist2(coastSeg[coastSeg.length - 1], SABINE)
  ? coastSeg : [...coastSeg].reverse();
const cSab = nearestIdx(continent, SABINE), cRG = nearestIdx(continent, RGMOUTH);
let spliced;
{
  const n = continent.length;
  const fwd = [];
  for (let i = cSab; ; i = (i + 1) % n) { fwd.push(i); if (i === cRG) break; if (fwd.length > n) break; }
  const bwd = [];
  for (let i = cSab; ; i = (i - 1 + n) % n) { bwd.push(i); if (i === cRG) break; if (bwd.length > n) break; }
  const drop = (fwd.length <= bwd.length) ? fwd : bwd;
  const rest = [];
  for (let i = cRG; ; i = (i + (drop === fwd ? 1 : -1) + n) % n) {
    rest.push(continent[i]); if (i === cSab) break; if (rest.length > n + 1) break;
  }
  spliced = [...coastSabFirst, ...rest.slice(1, -1)];
  console.log('splice: dropped', drop.length, 'NE pts for', coastSabFirst.length, 'canonical pts');
}
const landRings = [dp(spliced.map(PX), 1.2),
  ...polys.slice(1).map(p => dp(p.map(PX), 1.2)).filter(p => p.length > 2)];

// water = frame minus land (evenodd compound path)
const waterPath = 'M0,0H1000V750H0Z' + landRings.map(r => toPath(r, true)).join('');
const coastPaths = landRings.map(r => toPath(r, true));

// ---- Mexico tint (admin-0) ----
const countries = JSON.parse(fs.readFileSync(COUNTRIES, 'utf8'));
const mex = countries.features.find(f =>
  (f.properties.ADMIN || f.properties.admin || f.properties.NAME || f.properties.name) === 'Mexico');
const mexPaths = rings(mex.geometry)
  .map(r => clipPoly(r)).filter(c => c.length > 2 && Math.abs(polyArea(c)) > 0.05)
  .map(c => toPath(dp(c.map(PX), 1.2), true));
console.log('mexico rings:', mexPaths.length);

// ---- rivers ----
const rv50 = JSON.parse(fs.readFileSync(RIVERS50, 'utf8'));
const rv10 = JSON.parse(fs.readFileSync(RIVERS10, 'utf8'));
function riverPts(src, nameRe) {
  const segs = [];
  for (const f of src.features) {
    if (!nameRe.test(f.properties.name || '')) continue;
    for (const ln of lines(f.geometry)) {
      const inWin = ln.filter(p => p[0] >= WIN.w && p[0] <= WIN.e && p[1] >= WIN.s && p[1] <= WIN.n);
      if (inWin.length > 1) segs.push(inWin);
    }
  }
  // stitch segments end-to-start by proximity into one polyline
  if (!segs.length) return [];
  let chain = segs.shift();
  let guard = segs.length * segs.length + 8;
  while (segs.length && guard--) {
    let bi = -1, brev = false, bhead = false, bd = Infinity;
    segs.forEach((s, i) => {
      const cands = [
        [dist2(chain[chain.length - 1], s[0]), false, false],
        [dist2(chain[chain.length - 1], s[s.length - 1]), true, false],
        [dist2(chain[0], s[s.length - 1]), false, true],
        [dist2(chain[0], s[0]), true, true],
      ];
      for (const [d, rev, head] of cands)
        if (d < bd) { bd = d; bi = i; brev = rev; bhead = head; }
    });
    let s = segs.splice(bi, 1)[0];
    if (brev) s = [...s].reverse();
    chain = bhead ? [...s, ...chain] : [...chain, ...s];
  }
  // orient north-to-south (downstream for both our rivers)
  if (chain[0][1] < chain[chain.length - 1][1]) chain.reverse();
  return chain;
}
const rioAll = riverPts(rv50, /^(Rio Grande|Grande)$/i);
const nueces = riverPts(rv10, /^Nueces$/i);
console.log('rio grande pts:', rioAll.length, 'nueces pts:', nueces.length);

// Rio Grande split: upper course (source -> El Paso corner) is drawn as a river;
// below El Paso the canonical Texas outline IS the river (border) — don't
// double-draw it at a slightly different position.
const EPC_LL = ring[nearestIdx(ring, [-106.6, 32.0])];       // El Paso corner on the outline
const iEP50 = nearestIdx(rioAll, EPC_LL);
const rioUpper = rioAll.slice(0, iEP50 + 1);                  // north-to-south ends at El Paso
rioUpper.push(EPC_LL);                                        // land exactly on the outline vertex
// border stretch (outline pts, El Paso -> mouth) for basemap emphasis + layer 1
const iEPo = nearestIdx(ring, EPC_LL), iRGo = nearestIdx(ring, RGMOUTH);
const rioBorder = ring.slice(Math.min(iEPo, iRGo), Math.max(iEPo, iRGo) + 1);

// ---- Layer 1: the disputed strip ----
// Bounded by: Nueces (mouth -> upstream cutoff), straight closure to the Rio
// Grande near Del Rio, outline pts downstream to the mouth, canonical coast
// back up to the Nueces mouth.
const NUE_CUT = [-100.1, 29.85];
const iNC = nearestIdx(nueces, NUE_CUT);
const nuecesSeg = nueces.slice(iNC);                          // cutoff -> mouth (n->s orientation)
const DELRIO = ring[nearestIdx(ring, [-100.9, 29.36])];
const iDR = nearestIdx(ring, DELRIO);
const rgStrip = ring.slice(Math.min(iDR, iRGo), Math.max(iDR, iRGo) + 1); // Del Rio -> mouth along border
const NUEMOUTH = nuecesSeg[nuecesSeg.length - 1];
const iNM = nearestIdx(ring, NUEMOUTH);
const coastStrip = ring.slice(Math.min(iRGo, iNM), Math.max(iRGo, iNM) + 1); // mouth -> Nueces mouth on coast
const stripLL = [
  ...[...nuecesSeg].reverse(),                                // Nueces mouth -> cutoff
  DELRIO,
  ...(rgStrip[0] === DELRIO ? rgStrip.slice(1) : [...rgStrip].reverse().slice(1)), // -> RG mouth
  ...(coastStrip[0] === ring[iRGo] ? coastStrip.slice(1) : [...coastStrip].reverse().slice(1)),
];
const stripPath = toPath(dp(stripLL.map(PX), 0.9), true);
const nuecesLine = dp(nuecesSeg.map(PX), 0.9);
const rgLine = dp((rgStrip[0] === DELRIO ? rgStrip : [...rgStrip].reverse()).map(PX), 0.9);

// ---- Layer 2: cession states (real outlines) ----
const states = JSON.parse(fs.readFileSync(STATES, 'utf8'));
const stateRing = name => {
  const f = states.features.find(f =>
    (f.properties.admin === 'United States of America' || f.properties.ADMIN === 'United States of America')
    && (f.properties.name === name || f.properties.NAME === name));
  return rings(f.geometry).sort((a, b) => Math.abs(polyArea(b)) - Math.abs(polyArea(a)))[0];
};
const statePath = (name, box) =>
  toPath(dp(clipPoly(stateRing(name), box).map(PX), 1.0), true);

// NM west of the Rio Grande: walk the ring keeping points west of the river,
// inserting river points along the crossing edge.
function nmWestOfRio() {
  const nm = stateRing('New Mexico');
  const rio = rioAll.filter(p => p[1] >= 31.6 && p[1] <= 37.2);  // n->s within NM lats
  const lonAt = lat => {
    for (let i = 0; i < rio.length - 1; i++) {
      const [a, b] = [rio[i], rio[i + 1]];
      if ((lat <= a[1] && lat >= b[1]) || (lat >= a[1] && lat <= b[1])) {
        const t = (lat - a[1]) / (b[1] - a[1] || 1e-9);
        return a[0] + t * (b[0] - a[0]);
      }
    }
    return rio[lat > 34 ? 0 : rio.length - 1][0];
  };
  const west = p => p[0] <= lonAt(p[1]);
  const n = nm.length, out = [];
  for (let i = 0; i < n; i++) {
    const cur = nm[i], prev = nm[(i + n - 1) % n];
    const ci = west(cur), pi = west(prev);
    if (ci && pi) { out.push(cur); continue; }
    if (!ci && !pi) continue;
    // crossing: find river latitude band on this edge, walk river between them
    const latX = (prev[1] + cur[1]) / 2;                       // NM borders are ~E-W or N-S
    const cross = [lonAt(latX), latX];
    if (pi && !ci) {                                           // exiting west half: add crossing, then river run
      out.push(cross); out._exit = { at: out.length, lat: latX };
    } else {                                                   // entering: river run from last exit lat to here
      if (out._exit) {
        const seg = rio.filter(p =>
          (p[1] < Math.max(out._exit.lat, latX)) && (p[1] > Math.min(out._exit.lat, latX)));
        const run = out._exit.lat > latX ? seg : [...seg].reverse();
        out.push(...run);
        delete out._exit;
      }
      out.push(cross, cur);
    }
  }
  return toPath(dp(out.map(PX), 1.0), true);
}

const cession = {
  california: statePath('California'),
  nevada: statePath('Nevada'),
  utah: statePath('Utah'),
  arizona: statePath('Arizona'),
  newmexico: nmWestOfRio(),
  colorado: statePath('Colorado', { w: WIN.w, e: -106.4, s: WIN.s, n: WIN.n }),
  wyoming: statePath('Wyoming', { w: WIN.w, e: -107.5, s: WIN.s, n: 42 }),
};

// ---- Layer 3: kept Texas, traded spike, full-claim outline ----
const texasKept = toPath(dp(ring.map(PX), 0.7), true);

// spike: El Paso corner -> Rio Grande north through NM -> source -> due north
// to 42N -> east to -103 -> south sharing the outline's west-edge vertices.
const rioNM = [...rioUpper].reverse();                         // El Paso -> north -> source
const RGTOP = rioNM[rioNM.length - 1];
const NWC = ring[0];                                           // panhandle NW corner (-103, 36.5)
const westEdge = ring.slice(iEPo);                             // El Paso corner -> 32N pts -> NW corner
const spikeLL = [
  ...rioNM,
  [RGTOP[0], 42], [-103, 42],
  ...[...westEdge].reverse(),                                  // NW corner -> 32N -> El Paso corner
];
const tradedSpike = toPath(dp(spikeLL.map(PX), 0.8), true);

// full claim = ring from NW corner clockwise to El Paso corner, then up the NM river arc
const claimLL = [
  ...ring.slice(0, iEPo + 1),
  ...rioNM.slice(1),
  [RGTOP[0], 42], [-103, 42],
];
const claimOutline = toPath(dp(claimLL.map(PX), 0.8), true);

// NM Territory faint reference = real full NM ring
const nmRef = statePath('New Mexico');

// ---- verification battery ----
const cm = shapesSrc.match(/const CITIES = \[([\s\S]*?)\];/)[1];
const cities = [...cm.matchAll(/name: '([^']+)', x: ([\d.]+), y: ([\d.]+)/g)].map(m => {
  const [lon, lat] = INV([parseFloat(m[2]), parseFloat(m[3])]);
  const [X, Y] = PX([lon, lat]);
  return { name: m[1], x: fmt(X), y: fmt(Y) };
});
const anchors = {
  elPasoCorner: PX(EPC_LL).map(fmt),
  panhandleNW: PX(NWC).map(fmt),
  rgMouth: PX(ring[iRGo]).map(fmt),
  nuecesMouth: PX(NUEMOUTH).map(fmt),
  santaFe: PX([-105.94, 35.69]).map(fmt),
  areaKept: Math.abs(polyArea(dp(ring.map(PX), 0.7))).toFixed(0),
  areaCanonical: (Math.abs(polyArea(ring.map(([x, y]) => [x, y]))) ).toFixed(3),
};

fs.writeFileSync(OUT, JSON.stringify({
  waterPath, coastPaths, mexPaths,
  rioUpper: toPath(dp(rioUpper.map(PX), 0.9), false),
  rioBorder: toPath(dp((rioBorder[0][1] > rioBorder[rioBorder.length-1][1] ? rioBorder : [...rioBorder].reverse()).map(PX), 0.9), false),
  nuecesFull: toPath(dp(nueces.map(PX), 0.9), false),
  stripPath, nuecesLine: toPath(nuecesLine, false), rgLine: toPath(rgLine, false),
  cession, texasKept, tradedSpike, claimOutline, nmRef,
  cities, anchors,
}, null, 1));
console.log('anchors:', JSON.stringify(anchors));
console.log('wrote', OUT);
