// node test.js : engine checks for the severity rule and the V1/V2 book
const E = require('./engine.js'), A = require('assert');
const base = { src: 'photo', partPx: 68893, price: 15000, fit: 4000, paint: 4400, rate: 200, m: 'Metal' };
const run = (o, c) => E.assessPart({ ...base, ...o }, { ...E.DEF, ...c });
let x = run({ type: 'Dent', dmgPx: 27195 }); A.equal(x.sev.toFixed(3), '0.395'); A.equal(x.act, 'Repair'); A.equal(x.lab, Math.round(200 * 27195 / 68893 * 100)); A(x.border);
A.equal(run({ type: 'Dent', dmgPx: 27195 }, { sevMax: 0.39 }).act, 'Replace');
A.equal(run({ type: 'Dent', dmgPx: 20000, rate: 900 }).act, 'Replace');
A.equal(run({ type: 'Scratch', dmgPx: 60000 }).act, 'Repaint');
A.equal(run({ type: 'Shattered', dmgPx: 100 }).act, 'Replace');
const cs = E.buildBook(20261218, Date.now(), E.DEF).claims;
A.equal(cs.length, 49); A(cs.every(c => Number.isFinite(c.res.payable)));
const want = ['stp', { life: 'inv', health: 'approve', motor: 'survey' }, 'reject', 'siu'];
for (const l in E.TOUR) E.TOUR[l].forEach((r, i) => { const n = Date.now(), c = E.makeGen(r.seed, n)[l](r.s); c.id = 'X-1056'; c.fnol = n;
  A.equal(E.evaluate(c, E.DEF, [], n).decision.code, want[i][l] || want[i], l + ' ' + r.s); });
for (const l in E.TOUR) { const r = E.TOUR[l][3], n = Date.now(), c = E.makeGen(r.seed, n)[l](r.s); c.id = 'X-1056'; c.fnol = n;
  A(!E.evaluate(c, E.DEF, [], n).clauses.some(x => x.n === 'Fraud'));
  c.st.siu = 'confirmed'; c.st.committee = 'overturned'; let q = E.evaluate(c, E.DEF, [], n); A.equal(q.decision.code, 'reject'); A.equal(q.decision.who, 'committee'); A.equal(q.clauses.find(x => x.n === 'Fraud').r, 'Breached');
  c.st.siu = 'cleared'; A(!['reject', 'siu', 'stp'].includes(E.evaluate(c, E.DEF, [], n).decision.code)); }
if (process.argv[2]) for (const c of cs) console.log([c.id, c.scn, c.res.decision.code, c.pol.id, c.line === 'motor' ? '' : c.res.payable].join(' '));
else console.log('ok');
