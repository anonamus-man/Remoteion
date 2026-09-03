/* Reads the SHIPPED index.html, extracts every scroll-stage variable the
   CSS declares, and evaluates its window in scroll-progress space.
   Verifies the transitions actually start at 0, land by the end of their
   gate, and that the story beats are ordered. */
const fs = require('fs');
const html = fs.readFileSync('/home/user/Remoteion/index.html', 'utf8');

let failures = 0;
const fail = (m) => { failures++; console.log('FAIL  ' + m); };
const pass = (m, x) => console.log(`PASS  ${m}${x !== undefined ? '  → ' + x : ''}`);

const RE = /--(a|b|mid|s[0-7]):\s*clamp\(0,\s*calc\(var\(--p,\s*0\)\s*\*\s*([\d.]+)(?:\s*-\s*([\d.]+))?\),\s*1\)/g;
const found = [];
let m;
while ((m = RE.exec(html)) !== null) {
  const A = parseFloat(m[2]);
  const B = m[3] === undefined ? 0 : parseFloat(m[3]);
  found.push({ name: m[1], A, B, start: B / A, end: (1 + B) / A, raw: m[0] });
}

console.log(`extracted ${found.length} stage variables from the built page\n`);
if (found.length !== 44) fail(`expected 44 stage vars (12 gates x 3 + 8 story beats), got ${found.length}`);
else pass(`all ${found.length} stage variables parsed from shipped CSS (12 gates x 3 + 8 story beats)`);

found.forEach(v => {
  if (!(v.start >= 0)) fail(`${v.name} starts before p=0 (${v.start.toFixed(3)}) :: ${v.raw}`);
  if (v.end > 1.0001) fail(`${v.name} never completes inside its gate (ends p=${v.end.toFixed(3)}) :: ${v.raw}`);
  if (v.end <= v.start) fail(`${v.name} window is empty`);
});

/* --- gates: the outgoing system must fully hand over to the incoming one --- */
const gateCss = html.slice(html.indexOf('.g1 {'), html.indexOf('/* ---- 01-core.js'));
const gates = gateCss.split(/\.g(\d+) \{/).filter(Boolean);
const perGate = {};
const gre = /--(a|b|mid):\s*clamp\(0,\s*calc\(var\(--p,\s*0\)\s*\*\s*([\d.]+)(?:\s*-\s*([\d.]+))?\),\s*1\)/g;
let g;
const blocks = html.match(/\.g(\d+) \{[^}]*\}/g) || [];
blocks.forEach(b => {
  const id = b.match(/\.g(\d+)/)[1];
  gre.lastIndex = 0;
  let mm;
  perGate[id] = {};
  while ((mm = gre.exec(b)) !== null) {
    const A = parseFloat(mm[2]), B = mm[3] === undefined ? 0 : parseFloat(mm[3]);
    perGate[id][mm[1]] = { start: B / A, end: (1 + B) / A };
  }
});
const ids = Object.keys(perGate).sort((a, b) => a - b);
console.log('\ngate  --a (outgoing)     --b (incoming)     --mid (caption)   lands@');
ids.forEach(id => {
  const p = perGate[id];
  if (!p.a || !p.b || !p.mid) return fail(`gate ${id} is missing a stage variable`);
  const lands = p.b.end.toFixed(3);
  console.log(`  ${id.padStart(2)}   ${p.a.start.toFixed(2)} → ${p.a.end.toFixed(2)}        ${p.b.start.toFixed(2)} → ${p.b.end.toFixed(2)}        ${p.mid.start.toFixed(2)} → ${p.mid.end.toFixed(2)}      ${lands}`);
  if (p.b.start <= p.a.start) fail(`gate ${id}: incoming starts before outgoing`);
  if (p.b.end < 0.999) fail(`gate ${id}: incoming design only reaches ${lands} of the way by the end of the gate`);
});
if (ids.length !== 12) fail(`expected 12 gates, found ${ids.length}`);
else pass('12 gates each complete their hand-over at p = 1.000');

/* --- story beats must be chronological --- */
const beats = ['s0', 's1', 's2', 's3', 's4', 's5', 's6', 's7']
  .map(n => found.filter(v => v.name === n).pop())
  .filter(Boolean);
console.log('\nstory reel  window in scroll-progress');
let prev = -1;
beats.forEach(b => {
  console.log(`  ${b.name}   ${b.start.toFixed(3)} → ${b.end.toFixed(3)}`);
  if (b.start < prev - 0.001) fail(`story beat ${b.name} starts before the previous beat`);
  prev = b.start;
});
const last = beats[beats.length - 1];
if (last.name !== 's7') fail('final story stage is not s7 (the STORY-DRIVEN WEBSITE reveal)');
else if (last.end > 1.0001) fail('the final reveal does not finish before the section ends');
else pass(`final reveal (STORY-DRIVEN WEBSITE) runs ${last.start.toFixed(2)} → ${last.end.toFixed(2)}`);

console.log(failures === 0 ? '\nTRANSITION MATH OK' : `\n${failures} PROBLEM(S)`);
process.exit(failures ? 1 : 0);
