// Inject genmap.js output into index.html by element id / data-region.
// Usage: node inject.js <geo.json> <index.html>
const fs = require('fs');
const geo = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
let html = fs.readFileSync(process.argv[3], 'utf8');

let misses = [];
function setD(attr, val, d) {
  const re = new RegExp('(<path\\b[^>]*\\b' + attr + '="' + val + '"[^>]*\\bd=")[^"]*(")');
  if (!re.test(html)) { misses.push(attr + '=' + val); return; }
  html = html.replace(re, (_, a, b) => a + d + b);
}

setD('id', 'water', geo.waterPath);
setD('id', 'mexTint', geo.mexPaths.join(''));
setD('id', 'rioUpper', geo.rioUpper);
setD('id', 'rioBorderRiver', geo.rioBorder);
setD('id', 'nuecesRiver', geo.nuecesFull);
setD('id', 'strip', geo.stripPath);
setD('id', 'hitNueces', geo.nuecesLine);
setD('id', 'lineNueces', geo.nuecesLine);
setD('id', 'hitRG', geo.rgLine);
setD('id', 'lineRG', geo.rgLine);
setD('id', 'texasKept', geo.texasKept);
setD('id', 'tradedSpike', geo.tradedSpike);
setD('id', 'claimOutline', geo.claimOutline);
setD('id', 'keptOutlineGlow', geo.texasKept);
setD('id', 'nmRef', geo.nmRef);
for (const k of Object.keys(geo.cession)) setD('data-region', k, geo.cession[k]);

// coastlines: strip runs that lie along the frame edge, emit open polylines
const EDGE = p => p[0] <= 0.6 || p[0] >= 999.4 || p[1] <= 0.6 || p[1] >= 749.4;
const segs = [];
for (const d of geo.coastPaths) {
  const pts = [...d.matchAll(/[ML]([\d.-]+),([\d.-]+)/g)].map(m => [+m[1], +m[2]]);
  if (d.endsWith('Z') && pts.length) pts.push(pts[0]);
  let run = [];
  for (const p of pts) {
    if (EDGE(p)) { if (run.length > 1) segs.push(run); run = []; }
    else run.push(p);
  }
  if (run.length > 1) segs.push(run);
}
const coastHtml = segs.map(r =>
  '<path d="' + r.map((p, i) => (i ? 'L' : 'M') + p[0] + ',' + p[1]).join('') + '"/>').join('\n        ');
html = html.replace(
  /(<g id="coastlines"[^>]*>)[\s\S]*?(<\/g>)/,
  (_, a, b) => a + '\n        ' + coastHtml + '\n      ' + b);

fs.writeFileSync(process.argv[3], html);
console.log('injected; coast segs:', segs.length, '| misses:', misses.length ? misses.join(',') : 'none');
