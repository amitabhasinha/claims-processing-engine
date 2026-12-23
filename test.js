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
if (process.argv[2]) for (const c of cs) console.log([c.id, c.scn, c.res.decision.code, c.pol.id, c.line === 'motor' ? '' : c.res.payable].join(' '));
else console.log('ok');
