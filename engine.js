/* Unified claims engine: synthetic data generator + rules/decision engine (no DOM). */
const H = 36e5, D = 24 * H, Y = 365 * D;

const DEF = {
  stp: { life: 500000, health: 60000, motor: 75000 },
  fraudWarn: 35, fraudRefer: 60, aiConf: 0.85,
  survey: 50000, ctl: 75, salvage: 20, sevMax: 0.4, sevBand: 0.05,
  contestYears: 3, suicideMonths: 12, suicideRefund: 80,
  pedMonths: 36, tpProp: 750000, motorSlaDays: 7,
  rules: { prop: true, nonpay: true, ped: true, los: true, contest: true, dep: true, pkg: true }
};

const ROLES = [
  { k: 'handler', n: 'Claims handler', lim: 500000, clin: false, siu: false, com: false },
  { k: 'medical', n: 'Medical officer', lim: 500000, clin: true, siu: false, com: false },
  { k: 'senior', n: 'Senior approver', lim: 2500000, clin: false, siu: false, com: false },
  { k: 'siu', n: 'SIU investigator', lim: 0, clin: false, siu: true, com: false },
  { k: 'committee', n: 'Claims review committee', lim: 1e15, clin: true, siu: false, com: true }
];

function prng(s) {
  return () => {
    s |= 0; s = s + 0x6D2B79F5 | 0;
    let t = Math.imul(s ^ s >>> 15, 1 | s);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const FN = ['Aarav', 'Diya', 'Kabir', 'Meera', 'Rohan', 'Ananya', 'Vikram', 'Isha', 'Arjun', 'Nisha', 'Karan', 'Pooja', 'Sanjay', 'Leela', 'Dev', 'Tara', 'Imran', 'Farah', 'Joseph', 'Grace', 'Harpreet', 'Simran', 'Ravi', 'Kavya', 'Neel', 'Zoya', 'Arnav', 'Rhea'];
const HOSP = [
  { n: 'Lakeview Multispeciality', net: true, out: false },
  { n: 'Sunrise Heart Institute', net: true, out: false },
  { n: 'Green Park Eye Centre', net: true, out: false },
  { n: 'Riverside General Hospital', net: true, out: false },
  { n: 'City Care Nursing Home', net: true, out: true },
  { n: 'Hilltop Clinic', net: false, out: false }
];
const DX = {
  app: { code: 'K35.8', n: 'Acute appendicitis', proc: 'Laparoscopic appendectomy', los: 3, pkg: 85000, surg: true },
  cat: { code: 'H25.9', n: 'Age-related cataract', proc: 'Phacoemulsification with lens implant', los: 1, pkg: 32000, sub: 40000, surg: true },
  ami: { code: 'I21.9', n: 'Acute myocardial infarction', proc: 'Coronary angioplasty, one stent', los: 5, surg: true, implant: true },
  pne: { code: 'J18.9', n: 'Pneumonia', proc: 'Medical management', los: 5 },
  dm: { code: 'E11.9', n: 'Type 2 diabetes, uncontrolled', proc: 'Medical management', los: 3, ped: true },
  den: { code: 'A90', n: 'Dengue fever', proc: 'Medical management', los: 4 },
  frac: { code: 'S72.0', n: 'Fracture of neck of femur', proc: 'Hemiarthroplasty', los: 6, surg: true, implant: true },
  opd: { code: 'J06.9', n: 'Upper respiratory infection', proc: 'OPD consultation and pharmacy', los: 0 }
};
const PARTS = {
  ws: { p: 'Windscreen', m: 'Glass', c: [9000, 16000], l: 1500 },
  fb: { p: 'Front bumper', m: 'Plastic', c: [6000, 14000], l: 2500 },
  hl: { p: 'Headlamp assembly', m: 'Plastic', c: [5000, 12000], l: 800 },
  bn: { p: 'Bonnet', m: 'Metal', c: [9000, 18000], l: 3500 },
  fe: { p: 'Front fender', m: 'Metal', c: [4000, 8000], l: 2500 },
  rd: { p: 'Radiator', m: 'Metal', c: [7000, 14000], l: 1500 },
  dr: { p: 'Front door', m: 'Metal', c: [12000, 22000], l: 4000 },
  rb: { p: 'Rear bumper', m: 'Plastic', c: [5000, 11000], l: 2200 },
  tl: { p: 'Tail lamp', m: 'Plastic', c: [2500, 6000], l: 500 },
  sm: { p: 'Side mirror', m: 'Plastic', c: [2500, 7000], l: 400 },
  ty: { p: 'Tyre', m: 'Rubber', c: [4000, 8000], l: 300 },
  ab: { p: 'Airbag module', m: 'Metal', c: [25000, 45000], l: 3000 },
  ch: { p: 'Chassis frame', m: 'Metal', c: [60000, 90000], l: 15000 },
  en: { p: 'Engine assembly', m: 'Metal', c: [90000, 120000], l: 12000 }
};
const GAR = [
  { n: 'Highway Auto Works', net: true, ring: false },
  { n: 'Metro Motors Service', net: true, ring: false },
  { n: 'Prime Wheels Body Shop', net: true, ring: false },
  { n: 'QuickFix Garage', net: false, ring: true },
  { n: 'Eastside Motors', net: false, ring: false }
];
const VEH = [
  { n: 'Compact hatchback', price: 650000, cc: 1197 },
  { n: 'Mid-size sedan', price: 1100000, cc: 1497 },
  { n: 'Compact SUV', price: 1200000, cc: 1462 },
  { n: 'Premium SUV', price: 2800000, cc: 1956 },
  { n: 'Electric hatchback', price: 1300000, cc: 0 }
];

const SCN = {
  life: [
    ['mat', 'Maturity payout, clean'], ['surv', 'Survival benefit, clean'], ['death-clean', 'Death claim, non-early, clean'],
    ['death-large', 'Death claim, large sum assured'], ['early', 'Early death claim (contestable)'], ['early-nd', 'Early claim, non-disclosure found'],
    ['adb', 'Accidental death with rider'], ['suicide', 'Suicide inside exclusion window'], ['ulip', 'Unit-linked death claim'],
    ['ci', 'Critical illness rider'], ['docs', 'Death claim, document missing'], ['fraud', 'Suspicious death claim']
  ],
  health: [
    ['pa-cat', 'Cashless pre-auth, cataract package'], ['pa-app', 'Cashless pre-auth, appendectomy'], ['dis-room', 'Discharge with room upgrade'],
    ['ami', 'Discharge, cardiac stent'], ['reimb-np', 'Reimbursement with non-payables'], ['ped', 'Pre-existing disease in waiting period'],
    ['outlier', 'Outlier provider, long stay'], ['opd', 'OPD consultation'], ['exhaust', 'Sum insured nearly exhausted'], ['docs', 'Reimbursement, document missing']
  ],
  motor: [
    ['glass', 'Windscreen only'], ['minor', 'Minor front damage'], ['lowconf', 'Low AI confidence photos'], ['major', 'Major front-end damage'],
    ['zd', 'Damage with zero-depreciation add-on'], ['ctl', 'Constructive total loss'], ['theft', 'Vehicle theft'], ['staged', 'Staged accident pattern'],
    ['tpprop', 'Third-party property damage'], ['tpdeath', 'Third-party death (MACT)'], ['tpinj', 'Third-party injury (MACT)'], ['before', 'Loss before policy start']
  ]
};

/* ---------- AI Assist: damage segmentation + severity rule ----------
   severity = damaged pixels / part pixels (0..1)
   scratch -> repaint; shattered or broken -> replace; dent -> replace above the limit,
   otherwise repair at rate x severity x 100, unless that costs more than the part. */
const HIDDEN = ['rd', 'ab', 'ch', 'en'];           // not visible in photos: found when the garage strips the car
const PART_PX = { ws: 61000, fb: 74000, hl: 21000, bn: 88000, fe: 43000, dr: 68900, rb: 71000, tl: 16000, sm: 9000, ty: 24000 };
const SEV = { glass: [0.3, 0.8], minor: [0.08, 0.3], lowconf: [0.2, 0.6], major: [0.3, 0.8], zd: [0.25, 0.7], ctl: [0.62, 0.95], staged: [0.2, 0.6], before: [0.1, 0.3] };
const SHOTS = ['Registration plate', 'Chassis number', 'Odometer', '45° front left', '45° front right', '45° rear left', '45° rear right', 'Front', 'Rear', 'Damage close-ups'];
function damage(k, scn, q) {
  const P = PARTS[k];
  if (HIDDEN.includes(k)) return { type: 'Internal', src: 'strip' };
  const [a, b] = SEV[scn] || [0.1, 0.5];
  const sev = ['hl', 'tl', 'sm'].includes(k) ? 0.6 + q() * 0.4 : a + q() * (b - a);
  const type = P.m === 'Glass' ? 'Shattered' : ['hl', 'tl', 'sm'].includes(k) ? 'Broken' : sev < 0.22 && q() < 0.7 ? 'Scratch' : 'Dent';
  const partPx = Math.round(PART_PX[k] * (0.9 + q() * 0.2));
  return { type, src: 'photo', partPx, dmgPx: Math.round(partPx * sev) };
}
const sevOf = x => x.src === 'photo' ? Math.min(1, x.dmgPx / x.partPx) : null;
function assessPart(x, cfg) {
  const s = sevOf(x), o = { ...x, sev: s, border: false };
  const rep = why => Object.assign(o, { act: 'Replace', cost: x.price, lab: x.fit, why });
  if (x.src === 'strip') return rep('Found at strip-down; garage estimate');
  if (x.type === 'Shattered') return rep('Shattered glass is always replaced');
  if (x.type === 'Broken') return rep('Broken part is always replaced');
  if (x.type === 'Scratch') return Object.assign(o, { act: 'Repaint', cost: 0, lab: x.paint, why: 'Scratch is always repaired: repaint cost' });
  o.border = !x.checked && Math.abs(s - cfg.sevMax) <= cfg.sevBand;
  if (s > cfg.sevMax) return rep(`Severity ${s.toFixed(2)} above limit ${cfg.sevMax}`);
  const cost = Math.round(x.rate * s * 100);
  if (cost > x.price) return rep('Repair would cost more than the part');
  return Object.assign(o, { act: 'Repair', cost: 0, lab: cost, why: `₹${x.rate} × ${s.toFixed(2)} × 100` });
}

function makeGen(seed, now) {
  const r = prng(seed);
  const rnd = (a, b) => a + r() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = a => a[Math.floor(r() * a.length)];
  const rr = (n, s) => Math.round(n / s) * s;
  const person = () => `${pick(FN)} ${pick('ABCDEGHJKMNPRSTV'.split(''))}.`;
  const pid = p => `${p}-${ri(100000, 999999)}`;
  const doc = (n, ok = true, lo = 0.88, hi = 0.99) => ({ n, ok, conf: +rnd(lo, hi).toFixed(2) });

  function life(s) {
    const yrs = { mat: ri(10, 20), surv: rnd(4, 8), early: rnd(1, 2.6), 'early-nd': rnd(1.2, 2.5), suicide: rnd(0.4, 0.9), fraud: rnd(3.1, 3.6) }[s] ?? rnd(4, 16);
    const prod = s === 'ulip' ? 'ULIP' : s === 'surv' ? 'Money-back' : ['mat', 'adb', 'ci', 'death-clean'].includes(s) ? 'Endowment' : 'Term';
    const sa = s === 'death-large' ? rr(rnd(1e7, 2e7), 5e5) : s === 'death-clean' ? rr(rnd(2e5, 3.5e5), 1e4)
      : prod === 'Term' ? rr(rnd(2e6, 8e6), 1e5) : rr(rnd(3e5, 2e6), 5e4);
    const prem = prod === 'Term' ? rr(sa * 0.0012 + 2000, 100) : prod === 'ULIP' ? rr(sa * 0.08, 100) : rr(sa * 0.055, 100);
    const fnol = now - rnd(0.3, 16) * D;
    let issue = now - yrs * Y, due = null;
    if (s === 'mat') { due = now + rnd(-2, 12) * D; issue = due - yrs * Y; }
    if (s === 'surv') { due = now + rnd(-2, 10) * D; }
    const holder = person();
    const many = r() < 0.3 && s !== 'fraud';
    const pol = {
      id: pid('LP'), line: 'life', product: prod, holder, sa, prem, issue, status: 'In force',
      bonus: ['Endowment', 'Money-back'].includes(prod) ? rr(sa * 0.045 * yrs, 100) : 0,
      fund: prod === 'ULIP' ? rr(prem * yrs * rnd(1.4, 2.1), 100) : 0,
      loan: r() < 0.25 && prod !== 'Term' ? rr(sa * 0.08, 100) : 0,
      riders: { adb: s === 'adb' ? sa : 0, ci: s === 'ci' ? rr(sa * 0.5, 1000) : 0 },
      nominees: s === 'fraud' ? [{ n: person(), rel: 'Friend', share: 100 }]
        : many ? [{ n: person(), rel: 'Spouse', share: 50 }, { n: person(), rel: 'Daughter (minor, appointee named)', share: 50 }]
        : [{ n: person(), rel: pick(['Spouse', 'Son', 'Daughter', 'Mother']), share: 100 }]
    };
    const type = s === 'mat' ? 'Maturity' : s === 'surv' ? 'Survival benefit' : s === 'ci' ? 'Critical illness rider' : 'Death';
    const cause = type === 'Death' ? (s === 'adb' ? 'Accidental' : s === 'suicide' ? 'Suicide' : 'Natural') : '';
    const loss = type === 'Death' || type === 'Critical illness rider' ? fnol - rnd(3, 25) * D : due;
    let docs;
    if (type === 'Death') {
      docs = [doc('Claim form'), doc('Death certificate'), doc('Medical cause-of-death certificate', s !== 'docs'), doc('Nominee ID and bank proof')];
      if (cause !== 'Natural') docs.push(doc('Police report (FIR)'), doc('Post-mortem report'));
      if (yrs < 3) docs.push(doc('Hospital records'));
    } else if (type === 'Critical illness rider') docs = [doc('Claim form'), doc('Diagnosis report'), doc('Treating doctor certificate')];
    else docs = [doc('Discharge form'), doc('Bank account proof')];
    return {
      pol, line: 'life', scn: s, type, cause, loss, fnol, due,
      claimant: type === 'Death' ? pol.nominees[0].n : holder,
      channel: pick(['Agent portal', 'Branch', 'Mobile app', 'Call centre', 'Bancassurance API']),
      docs, kyc: true,
      f: { nd: s === 'early-nd', nomUnrel: s === 'fraud', multiPol: s === 'fraud', docReuse: s === 'fraud', highSa: s === 'fraud' },
      st: { invDone: s === 'early-nd' }
    };
  }

  function bill(total, los, rate, dx, cons) {
    const lines = [];
    const room = rate * los;
    if (room > total * 0.4) total = rr(room / 0.4, 100);
    if (los > 0) lines.push({ cat: 'Room', amt: room });
    const rest = total - room;
    const w = dx.los === 0 ? { 'Doctor fees': 0.45, Pharmacy: 0.55 }
      : { Nursing: 0.1, 'Doctor fees': 0.2, 'OT charges': dx.surg ? 0.18 : 0, Pharmacy: 0.22, Investigations: 0.15, Implants: dx.implant ? 0.3 : 0, Consumables: cons ? 0.05 : 0 };
    const sum = Object.values(w).reduce((a, b) => a + b, 0);
    for (const [k, v] of Object.entries(w)) if (v) lines.push({ cat: k, amt: rr(rest * v / sum, 100) });
    return lines;
  }

  function health(s) {
    const si = pick([300000, 500000, 1000000, 1500000]);
    const incMonths = s === 'ped' ? ri(10, 20) : s === 'outlier' ? 2.5 : rnd(24, 80);
    const dxKey = { 'pa-cat': 'cat', 'pa-app': 'app', 'dis-room': 'pne', ami: 'ami', 'reimb-np': 'den', ped: 'dm', outlier: 'pne', opd: 'opd', exhaust: 'frac', docs: 'den' }[s];
    const dx = DX[dxKey];
    const total = { 'pa-cat': 34000, 'pa-app': 92000, 'dis-room': 118000, ami: 320000, 'reimb-np': 52000, ped: 64000, outlier: 146000, opd: 1800, exhaust: 165000, docs: 48000 }[s] * rnd(0.92, 1.08);
    const pol = {
      id: pid('HP'), line: 'health', product: pick(['Family floater', 'Individual', 'Corporate group']), holder: person(), si,
      used: s === 'exhaust' ? si - 60000 : rr(si * rnd(0, 0.25), 100),
      roomLimit: rr(si * 0.01, 100), opd: 10000, copay: r() < 0.25 ? 10 : 0,
      inception: now - incMonths * (Y / 12), members: ri(1, 4)
    };
    const hosp = s === 'pa-cat' ? HOSP[2] : s === 'ami' ? HOSP[1] : s === 'outlier' ? HOSP[4] : s === 'reimb-np' ? HOSP[5] : pick([HOSP[0], HOSP[3], HOSP[1]]);
    const mode = s.startsWith('pa-') ? 'Pre-auth' : ['dis-room', 'ami', 'outlier'].includes(s) ? 'Discharge' : s === 'opd' ? 'OPD' : 'Reimbursement';
    const los = s === 'outlier' ? dx.los * 2 : dx.los;
    const rate = s === 'dis-room' ? rr(pol.roomLimit * 1.5, 100) : rr(pol.roomLimit * rnd(0.6, 1), 100);
    const start = mode === 'Pre-auth' ? now - rnd(4, 70) * 6e4 : mode === 'Discharge' ? now - rnd(10, 210) * 6e4 : now - rnd(0.5, 14) * D;
    const docs = mode === 'Pre-auth' ? [doc('Pre-auth request form'), doc('Treating doctor note'), doc('Member ID card')]
      : mode === 'Discharge' ? [doc('Final bill'), doc('Discharge summary')]
      : mode === 'OPD' ? [doc('Prescription'), doc('Pharmacy bill')]
      : [doc('Claim form'), doc('Final bill'), doc('Discharge summary', s !== 'docs'), doc('Investigation reports'), doc('Pharmacy bills')];
    return {
      pol, line: 'health', scn: s, type: mode === 'OPD' ? 'OPD' : `Inpatient, ${mode === 'Reimbursement' ? 'reimbursement' : 'cashless'}`,
      mode, dxKey, hosp, los, rate, admit: start - los * D, fnol: start, loss: start - los * D,
      bill: bill(rr(total, 100), los, rate, dx, s === 'reimb-np' || r() < 0.4),
      claimant: pol.holder, patient: { n: person(), age: ri(8, 72) },
      channel: mode === 'Reimbursement' || mode === 'OPD' ? pick(['Mobile app', 'Email', 'TPA portal']) : 'Hospital API (NHCX)',
      docs, kyc: true, f: { freq: s === 'outlier' }, st: {}
    };
  }

  function motor(s) {
    const v = s === 'ctl' ? VEH[0] : s === 'tpdeath' ? VEH[3] : pick(VEH);
    const age = s === 'ctl' ? 9 : s === 'zd' ? rnd(0.5, 2.5) : rnd(0.3, 8);
    const idv = rr(v.price * (1 - Math.min(0.5, age * 0.1)), 1000);
    const loss = now - rnd(0.5, 9) * D;
    const start = s === 'staged' ? loss - rnd(1, 3) * D : s === 'before' ? loss + rnd(2, 8) * H : loss - rnd(30, 330) * D;
    const pol = {
      id: pid('MP'), line: 'motor', product: pick(['Comprehensive private car', 'Comprehensive private car', 'Package policy']), holder: person(),
      vehicle: v.n, cc: v.cc, age, idv, start, reg: `XX-${ri(10, 99)}-${'ABCDEFGH'[ri(0, 7)]}${'KLMNPRST'[ri(0, 7)]}-${ri(1000, 9999)}`,
      ncb: pick([0, 20, 25, 35, 45, 50]), zd: s === 'zd' || (age < 3 && r() < 0.4)
    };
    const set = { glass: ['ws'], minor: ['fb', 'hl'], lowconf: ['rb', 'tl', 'dr'], major: ['bn', 'fe', 'fb', 'hl', 'rd'], zd: ['fb', 'bn', 'hl', 'fe'],
      ctl: ['bn', 'rd', 'ab', 'dr', 'fe', 'fb', 'hl', 'ch', 'en'], staged: ['fb', 'hl', 'bn'], before: ['fb', 'sm'] }[s] || [];
    const q = prng(seed * 31 + Math.round(idv) + s.length);
    const parts = set.map(k => {
      const P = PARTS[k];
      const act = P.m === 'Metal' && r() < 0.3 && !['ch', 'en', 'ab', 'rd'].includes(k) ? 'Repair' : 'Replace';
      // V1 draws are kept in the same order, so the rest of the book matches V1; damage uses its own stream
      const v1 = act === 'Replace' ? rr(rnd(...P.c), 100) : 0;
      const price = v1 || rr(P.c[0] + q() * (P.c[1] - P.c[0]), 100);
      return { k, p: P.p, m: P.m, price, fit: P.l, paint: rr(P.l * 0.8 + 1200, 100), rate: Math.max(20, rr(price * 0.014, 5)), ...damage(k, s, q),
        conf: +(s === 'lowconf' ? rnd(0.64, 0.76) : rnd(0.87, 0.98)).toFixed(2) };
    });
    const kind = { theft: 'Theft', tpprop: 'TP property damage', tpdeath: 'TP death (MACT)', tpinj: 'TP injury (MACT)', glass: 'Glass only' }[s] || 'Own damage';
    const tp = kind.startsWith('TP');
    const garage = s === 'staged' ? GAR[3] : tp || s === 'theft' ? null : pick([GAR[0], GAR[1], GAR[2], GAR[4]]);
    let docs = [doc('Claim form'), doc('Driving licence'), doc('Registration certificate')];
    if (!tp && s !== 'theft') docs.push(doc('Photos and video', true, s === 'lowconf' ? 0.64 : 0.88, s === 'lowconf' ? 0.76 : 0.99));
    if (s === 'theft') docs.push(doc('Police report (FIR)'), doc('Non-traceable report', false), doc('All keys handed over'));
    if (tp) docs = [doc('Claim petition / notice'), doc('Police report (FIR)'), doc(s === 'tpdeath' ? 'Post-mortem report' : s === 'tpinj' ? 'Medical records' : 'Repair estimate of third party')];
    const fnol = loss + rnd(1, 20) * H;
    const c = {
      pol, line: 'motor', scn: s, type: kind, kind, loss, fnol: Math.min(fnol, now - 600000), parts, garage,
      claimant: tp ? person() + ' (third party)' : pol.holder,
      channel: tp ? 'Tribunal notice' : pick(['Mobile app', 'Mobile app', 'Call centre', 'Garage portal', 'Broker portal']),
      docs, kyc: true, night: s === 'staged',
      f: { photoReuse: s === 'staged', prior: s === 'staged', fault: tp ? ri(60, 100) : null }, st: {}
    };
    if (parts.length) c.cap = { shots: s === 'lowconf' ? 8 : 10, km: +(q() * 0.6).toFixed(1), video: false };
    if (s === 'tpdeath') c.victim = { age: ri(24, 55), monthly: rr(rnd(18000, 60000), 500), emp: pick(['Salaried', 'Self-employed']), married: r() < 0.75, dep: ri(1, 5) };
    if (s === 'tpinj') c.injury = { med: rr(rnd(80000, 250000), 1000), months: ri(2, 8), monthly: rr(rnd(15000, 45000), 500) };
    if (s === 'tpprop') c.tpAmt = rr(rnd(60000, 180000), 1000);
    if (s === 'theft') c.theftDays = ri(30, 90);
    return c;
  }

  return { life, health, motor, r, rnd, pick };
}

/* ---------- policy wordings (synthetic clause library) ---------- */
const WORDING = {
  life: { code: 'LW-2024 v3', name: 'Life assurance wording', eff: '1 Apr 2024', clauses: [
    { no: '2.1', t: 'Benefit', n: 'Death benefit', d: p => p.product === 'Term' ? `Sum assured ${fmt(p.sa)}` : p.product === 'ULIP' ? `Higher of sum assured ${fmt(p.sa)} or fund value` : `Sum assured ${fmt(p.sa)} plus vested bonus` },
    { no: '2.2', t: 'Benefit', n: 'Maturity benefit', d: p => `Sum assured plus vested bonus on the maturity date`, only: p => p.product === 'Endowment' },
    { no: '2.3', t: 'Benefit', n: 'Survival benefit', d: p => `20% of sum assured at each scheduled anniversary`, only: p => p.product === 'Money-back' },
    { no: '3.1', t: 'Rider', n: 'Accidental death benefit', d: p => `Additional ${fmt(p.riders.adb)} if death follows an accident within 180 days`, only: p => p.riders.adb > 0 },
    { no: '3.2', t: 'Rider', n: 'Critical illness', d: p => `${fmt(p.riders.ci)} on first diagnosis of a listed condition, 30-day survival`, only: p => p.riders.ci > 0 },
    { no: '4.1', t: 'Exclusion', n: 'Suicide', d: (p, cfg) => `Within ${cfg.suicideMonths} months of issue or revival: ${cfg.suicideRefund}% of premiums paid refunded instead` },
    { no: '5.1', t: 'Condition', n: 'Contestability (Insurance Act s.45)', d: (p, cfg) => `Policy can be questioned for misstatement within ${cfg.contestYears} years of issue` },
    { no: '5.2', t: 'Condition', n: 'Policy loan', d: p => `Outstanding loan and interest deducted from proceeds${p.loan ? `; current loan ${fmt(p.loan)}` : ''}` },
    { no: '5.3', t: 'Condition', n: 'Nomination', d: p => `Paid to nominees in the recorded shares (${p.nominees.map(n => n.share + '%').join(' / ')})` },
    { no: '5.4', t: 'Condition', n: 'Claim documents', d: () => 'Intimation with the documents listed in the claim checklist' },
    { no: '5.5', t: 'Condition', n: 'Fraud', d: () => 'Nothing is payable on a claim proved to be fraudulent', siu: true }
  ] },
  health: { code: 'HW-2024 v2', name: 'Health insurance wording', eff: '1 Oct 2024', clauses: [
    { no: '1.1', t: 'Limit', n: 'Sum insured', d: p => `${fmt(p.si)} per policy year${p.members > 1 ? `, floating across ${p.members} members` : ''}` },
    { no: '1.2', t: 'Limit', n: 'Room rent', d: p => `Up to ${fmt(p.roomLimit)} a day (1% of sum insured); above it, associated charges paid proportionately` },
    { no: '1.3', t: 'Sub-limit', n: 'Cataract', d: () => `${fmt(40000)} per eye` },
    { no: '1.4', t: 'Limit', n: 'OPD', d: p => `${fmt(p.opd)} per policy year` },
    { no: '1.5', t: 'Co-pay', n: 'Co-payment', d: p => p.copay ? `${p.copay}% of every admissible claim` : 'None on this policy' },
    { no: '2.1', t: 'Condition', n: 'Network package rates', d: () => 'Listed procedures at network hospitals paid at the agreed package rate' },
    { no: '3.1', t: 'Waiting period', n: 'Initial waiting period', d: () => '30 days from inception for illness; accidents covered from day one' },
    { no: '3.2', t: 'Waiting period', n: 'Pre-existing diseases', d: (p, cfg) => `${cfg.pedMonths} months of continuous cover` },
    { no: '4.1', t: 'Exclusion', n: 'Non-payable items', d: () => 'Consumables and items on the non-payable list' },
    { no: '4.2', t: 'Exclusion', n: 'Cosmetic and elective treatment', d: () => 'Not covered unless medically necessary after an accident' },
    { no: '5.1', t: 'Condition', n: 'Fraud', d: () => 'Nothing is payable on a claim proved to be fraudulent', siu: true }
  ] },
  motor: { code: 'PC-2024 v1', name: 'Private car package wording', eff: '1 Jan 2024', clauses: [
    { no: 'I.1', t: 'Limit', n: 'Own damage', d: p => `Up to the insured declared value, ${fmt(p.idv)}` },
    { no: 'I.2', t: 'Deductible', n: 'Compulsory deductible', d: p => `${fmt(p.cc > 1500 ? 2000 : 1000)} per claim (${p.cc > 1500 ? 'above' : 'up to'} 1,500 cc)` },
    { no: 'I.3', t: 'Condition', n: 'Depreciation on parts', d: () => 'Rubber, nylon and plastic 50%; glass nil; metal by vehicle age (5% to 50%)' },
    { no: 'I.4', t: 'Add-on', n: 'Zero depreciation', d: () => 'No depreciation deducted on replaced parts', only: p => p.zd },
    { no: 'I.5', t: 'Condition', n: 'Constructive total loss', d: (p, cfg) => `Repair cost above ${cfg.ctl}% of IDV settled as total loss, net of salvage` },
    { no: 'I.6', t: 'Cover', n: 'Theft', d: () => 'Insured declared value, after the police untraced report' },
    { no: 'II.1', t: 'Limit', n: 'Third-party property damage', d: (p, cfg) => `Up to ${fmt(cfg.tpProp)}` },
    { no: 'II.2', t: 'Cover', n: 'Third-party death and injury', d: () => 'Unlimited, as awarded under the Motor Vehicles Act' },
    { no: 'III.1', t: 'Exclusion', n: 'Outside period of insurance', d: p => `Losses before ${new Date(p.start).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}` },
    { no: 'III.2', t: 'Exclusion', n: 'Unlicensed driver', d: () => 'Driver without a valid licence for the vehicle class' },
    { no: 'III.3', t: 'Exclusion', n: 'Alcohol or drugs', d: () => 'Driver under the influence of alcohol or drugs' },
    { no: 'III.4', t: 'Exclusion', n: 'Wear and tear', d: () => 'Wear and tear, mechanical or electrical breakdown' },
    { no: 'III.5', t: 'Condition', n: 'Fraud', d: () => 'Nothing is payable on a claim proved to be fraudulent', siu: true }
  ] }
};

/* ---------- engine ---------- */
function depPct(mat, age) {
  if (mat === 'Glass') return 0;
  if (mat === 'Plastic' || mat === 'Rubber') return 50;
  if (age < 0.5) return 0; if (age < 1) return 5; if (age < 2) return 10; if (age < 3) return 15;
  if (age < 4) return 25; if (age < 5) return 35; if (age < 10) return 40; return 50;
}
function multiplier(a) {
  return a <= 25 ? 18 : a <= 30 ? 17 : a <= 35 ? 16 : a <= 40 ? 15 : a <= 45 ? 14 : a <= 50 ? 13 : a <= 55 ? 11 : a <= 60 ? 9 : a <= 65 ? 7 : 5;
}
function mact(v, year) {
  const fp = v.emp === 'Salaried' ? (v.age < 40 ? 0.5 : v.age < 50 ? 0.3 : v.age <= 60 ? 0.15 : 0) : (v.age < 40 ? 0.4 : v.age < 50 ? 0.25 : v.age <= 60 ? 0.1 : 0);
  const ded = !v.married ? 0.5 : v.dep <= 3 ? 1 / 3 : v.dep <= 6 ? 0.25 : 0.2;
  const m = multiplier(v.age);
  const annual = v.monthly * 12;
  const dep = annual * (1 + fp) * (1 - ded) * m;
  const esc = Math.pow(1.1, Math.floor((year - 2017) / 3));
  const conv = (15000 + 15000) * esc + 40000 * esc * (v.married ? 1 + Math.min(v.dep, 3) : Math.min(v.dep, 2));
  return { fp, ded, m, annual, dep, conv, esc, total: dep + conv };
}
function authFor(amt) { return amt <= ROLES[0].lim ? 'handler' : amt <= ROLES[2].lim ? 'senior' : 'committee'; }

function evaluate(c, cfg, all, now) {
  const ck = [], fr = [], st = c.st || {};
  const add = (stage, id, label, r, d, kind, cl) => ck.push({ stage, id, label, r, d, kind, cl });
  const hits = {}; const hit = (no, r, obs) => { hits[no] = { r, obs }; };
  const p = c.pol;
  let rows = [], payable = 0, clock = null, needs = null, extra = {};
  const docsMissing = c.docs.filter(x => !x.ok && !st.docsOk);
  const confs = c.docs.filter(x => x.ok || st.docsOk).map(x => st.docsOk && !x.ok ? 0.99 : x.conf);
  const minConf = confs.length ? Math.min(...confs) : 1;

  add('intake', 'CMN-01', `Received via ${c.channel}`, 'pass', 'One claim record created; same data model on every channel');
  const dup = (all || []).find(o => o.id !== c.id && o.pol.id === p.id && o.type === c.type && Math.abs(o.fnol - c.fnol) < 30 * D);
  add('intake', 'CMN-04', 'Duplicate and related-claim check', dup ? 'warn' : 'pass', dup ? `Related claim ${dup.id} on the same policy within 30 days` : 'No duplicate or related claim found');
  add('intake', 'CMN-07', 'AI document extraction', minConf >= cfg.aiConf ? 'pass' : 'warn',
    `${confs.length} documents read; lowest field confidence ${Math.round(minConf * 100)}% (threshold ${Math.round(cfg.aiConf * 100)}%)${minConf < cfg.aiConf ? ': fields queued for human verification' : ''}`);
  add('intake', 'CMN-06', 'Document checklist', docsMissing.length ? 'fail' : 'pass',
    docsMissing.length ? `Missing: ${docsMissing.map(x => x.n).join(', ')}. Reminder sent to claimant` : `All ${c.docs.length} required documents received`, docsMissing.length ? 'query' : null);

  if (c.line === 'life') {
    const durY = ((c.loss || c.fnol) - p.issue) / Y;
    const early = c.type === 'Death' && durY < cfg.contestYears;
    add('coverage', 'CMN-03', 'Policy in force on date of event', p.status === 'In force' ? 'pass' : 'fail', `${p.product}, issued ${durY.toFixed(1)} years before the event`, p.status === 'In force' ? null : 'reject');
    add('coverage', 'LIF-04', 'Claim classification', 'info', `${c.type}${c.cause ? ', ' + c.cause.toLowerCase() : ''}; ${c.type === 'Death' ? (early ? `early claim (inside ${cfg.contestYears}-year contestability window)` : 'non-early claim') : 'living benefit'}`);
    add('coverage', 'LIF-05', 'Beneficiaries and shares', c.f.nomUnrel ? 'warn' : 'pass', p.nominees.map(n => `${n.n} (${n.rel}) ${n.share}%`).join('; ') + (c.f.nomUnrel ? '. Nominee not a family member' : ''));
    add('coverage', 'LIF-06', 'Claimant KYC and bank account verification', c.kyc ? 'pass' : 'warn', c.kyc ? 'e-KYC matched; bank account validated by penny drop' : 'KYC pending');
    if (early && cfg.rules.contest) {
      if (!st.invDone) { add('assessment', 'LIF-09', 'Contestability review', 'warn', 'Field investigation and medical history check required before decision', null, '5.1'); needs = 'inv'; }
      else if (c.f.nd) add('assessment', 'LIF-09', 'Contestability review', 'fail', 'Investigation found treatment for diabetes two years before the proposal, not disclosed. Underwriter view: policy would not have been issued on standard terms', 'reject', '5.1');
      else add('assessment', 'LIF-09', 'Contestability review', 'pass', 'Investigation complete; no material non-disclosure found', null, '5.1');
      add('assessment', 'LIF-10', 'Field investigation', st.invDone ? 'pass' : 'info', st.invDone ? 'Report filed with geo-tagged evidence' : 'Investigator assigned; report awaited');
    }
    const months = durY * 12;
    const suicideEx = c.cause === 'Suicide' && months < cfg.suicideMonths;
    if (c.type === 'Death') add('assessment', 'LIF-11', 'Exclusions for this product version', suicideEx ? 'fail' : 'pass',
      suicideEx ? `Suicide ${months.toFixed(0)} months after issue, inside the ${cfg.suicideMonths}-month exclusion. ${cfg.suicideRefund}% of premiums paid is refundable` : 'No exclusion applies', suicideEx ? 'reject' : null, '4.1');
    // benefit calculation
    const paidYrs = Math.max(1, Math.floor(durY));
    if (c.type === 'Death') {
      hit('2.1', suicideEx ? 'Not paid' : 'Applied', suicideEx ? 'Replaced by premium refund under 4.1' : `Death on ${new Date(c.loss).toLocaleDateString('en-IN')}, ${c.cause.toLowerCase()} cause`);
      hit('4.1', suicideEx ? 'Excluded' : 'Passed', c.cause === 'Suicide' ? `Suicide ${months.toFixed(0)} months after issue` : 'Cause of death is not suicide');
      hit('5.1', !early ? 'Passed' : !cfg.rules.contest ? 'Not tested' : !st.invDone ? 'Under review' : c.f.nd ? 'Breached' : 'Passed',
        !early ? `${durY.toFixed(1)} years since issue: outside the window` : st.invDone && c.f.nd ? 'Undisclosed diabetes treatment before proposal' : `${durY.toFixed(1)} years since issue: inside the window`);
      hit('5.3', 'Applied', p.nominees.map(n => `${n.n} ${n.share}%`).join(', '));
      if (p.riders.adb) hit('3.1', c.cause === 'Accidental' ? 'Applied' : 'Not triggered', c.cause === 'Accidental' ? 'Accidental death within 180 days of the accident' : 'Death was not accidental');
    }
    if (c.type === 'Maturity') hit('2.2', 'Applied', `Matures ${new Date(c.due).toLocaleDateString('en-IN')}`);
    if (c.type === 'Survival benefit') hit('2.3', 'Applied', 'Scheduled anniversary reached');
    if (c.type === 'Critical illness rider') hit('3.2', 'Applied', 'Myocardial infarction confirmed; survived 30 days');
    hit('5.2', p.loan && !suicideEx ? 'Applied' : 'Not triggered', p.loan ? `${fmt(p.loan)} deducted` : 'No loan outstanding');
    hit('5.4', docsMissing.length ? 'Pending' : 'Passed', docsMissing.length ? `Missing: ${docsMissing.map(x => x.n).join(', ')}` : 'All documents received');
    if (c.type === 'Death') {
      if (suicideEx) { const prem = p.prem * paidYrs; rows.push(['Premiums paid', prem], [`Refund at ${cfg.suicideRefund}%`, -prem * (1 - cfg.suicideRefund / 100)]); }
      else {
        if (p.product === 'ULIP') { rows.push(['Sum assured', p.sa], ['Fund value at NAV on intimation date', p.fund], ['Death benefit: higher of the two', 0]); }
        else rows.push(['Sum assured', p.sa]);
        if (p.bonus) rows.push(['Vested reversionary bonus', p.bonus]);
        if (c.cause === 'Accidental' && p.riders.adb) rows.push(['Accidental death benefit rider', p.riders.adb]);
      }
    } else if (c.type === 'Maturity') rows.push(['Sum assured on maturity', p.sa], ['Vested reversionary bonus', p.bonus]);
    else if (c.type === 'Survival benefit') rows.push(['Survival benefit, 20% of sum assured', p.sa * 0.2]);
    else rows.push(['Critical illness rider sum assured', p.riders.ci]);
    if (p.loan && !suicideEx) rows.push(['Less policy loan and interest', -p.loan]);
    payable = p.product === 'ULIP' && c.type === 'Death' && !suicideEx ? Math.max(p.sa, p.fund) + rows.filter(x => x[0].startsWith('Less')).reduce((a, x) => a + x[1], 0)
      : rows.reduce((a, x) => a + x[1], 0);
    add('decision', 'LIF-14', 'Benefit calculated by product version', 'pass', `Payable ${fmt(payable)}`);
    const inv = early && cfg.rules.contest;
    clock = c.due ? { start: c.fnol, due: Math.max(c.due, c.fnol + H), label: 'Pay on due date' }
      : { start: c.fnol, due: c.fnol + (inv ? 45 : 15) * D, label: inv ? '45-day clock (investigation)' : '15-day clock' };
    add('triage', 'LIF-22', 'Regulatory clock started', 'info', clock.label);
    if (early) fr.push(['Early claim', 20]);
    if (c.f.nomUnrel) fr.push(['Nominee unrelated to life assured', 20]);
    if (c.f.multiPol) fr.push(['3 policies bought in last 18 months', 20]);
    if (c.f.docReuse) fr.push(['Death certificate image seen on another claim', 25]);
    if (c.f.highSa) fr.push(['Sum assured 40x declared income', 10]);
  }

  if (c.line === 'health') {
    const dx = DX[c.dxKey];
    const bal = p.si - p.used;
    const incM = (c.admit - p.inception) / (Y / 12);
    add('coverage', 'HLT-01', 'Provider status', c.hosp.net ? 'pass' : (c.mode === 'Reimbursement' ? 'info' : 'warn'), `${c.hosp.n}: ${c.hosp.net ? 'network hospital, tariff in force' : 'non-network'}`);
    add('coverage', 'HLT-04', 'Eligibility and sum insured', bal > 0 ? 'pass' : 'fail', `Sum insured ${fmt(p.si)}, available ${fmt(bal)}; room-rent limit ${fmt(p.roomLimit)} a day${p.copay ? `; co-pay ${p.copay}%` : ''}`, bal > 0 ? null : 'reject', '1.1');
    const incD = (c.admit - p.inception) / D;
    const initWait = c.mode !== 'OPD' && incD < 30;
    hit('3.1', initWait ? 'Excluded' : 'Passed', `Admitted ${Math.round(incD)} days after inception`);
    if (initWait) add('coverage', 'HLT-05', 'Initial waiting period', 'fail', `Illness admitted ${Math.round(incD)} days after inception; 30-day waiting period applies`, 'reject', '3.1');
    hit('3.2', dx.ped ? (cfg.rules.ped && incM < cfg.pedMonths ? 'Excluded' : 'Passed') : 'Not triggered', dx.ped ? `Declared pre-existing condition; policy ${incM.toFixed(0)} months old` : 'Condition not pre-existing');
    hit('4.2', 'Passed', 'Medically necessary treatment');
    if (dx.ped && cfg.rules.ped && incM < cfg.pedMonths) add('coverage', 'HLT-05', 'Waiting period check', 'fail', `Pre-existing condition declared at proposal; ${cfg.pedMonths}-month waiting period, policy ${incM.toFixed(0)} months old`, 'reject', '3.2');
    else add('coverage', 'HLT-05', 'Waiting period check', 'pass', `Policy ${incM.toFixed(0)} months old; no waiting period applies`, null, '3.2');
    add('assessment', 'HLT-14', 'Medical coding', 'pass', `ICD-10 ${dx.code} ${dx.n}; procedure: ${dx.proc}`, null);
    if (dx.los && cfg.rules.los && c.los > dx.los * 1.5) add('assessment', 'HLT-15', 'Length-of-stay norm', 'warn', `${c.los} days against a norm of ${dx.los} for this diagnosis`);
    else if (dx.los) add('assessment', 'HLT-15', 'Length-of-stay norm', 'pass', `${c.los} days, norm ${dx.los}`);
    const billed = c.bill.reduce((a, b) => a + b.amt, 0);
    rows.push(['Billed amount', billed]);
    let lines = c.bill.map(b => ({ ...b, ded: 0, why: '' }));
    if (cfg.rules.nonpay) for (const l of lines) if (l.cat === 'Consumables') { l.ded = l.amt; l.why = 'Non-payable items list'; }
    const npd = lines.reduce((a, l) => a + l.ded, 0);
    if (npd) rows.push(['Less non-payable items', -npd]);
    let ratio = 1;
    if (cfg.rules.prop && c.los && c.rate > p.roomLimit) {
      ratio = p.roomLimit / c.rate;
      for (const l of lines) if (['Room', 'Nursing', 'Doctor fees', 'OT charges'].includes(l.cat)) { const d = Math.round(l.amt * (1 - ratio)); l.ded += d; l.why = `Proportionate deduction ${Math.round((1 - ratio) * 100)}%`; }
      add('assessment', 'HLT-16', 'Room-rent proportionate deduction', 'info', `Room ${fmt(c.rate)} a day against limit ${fmt(p.roomLimit)}: associated charges paid at ${Math.round(ratio * 100)}%`, null, '1.2');
    }
    const pdd = lines.reduce((a, l) => a + l.ded, 0) - npd;
    if (c.los) hit('1.2', ratio < 1 ? 'Applied' : c.rate > p.roomLimit ? 'Not tested' : 'Within limit', `Room ${fmt(c.rate)} a day${ratio < 1 ? `: associated charges paid at ${Math.round(ratio * 100)}%, ${fmt(pdd)} deducted` : ''}`);
    hit('4.1', npd ? 'Applied' : 'Passed', npd ? `${fmt(npd)} of consumables disallowed` : 'No non-payable items billed');
    if (pdd) rows.push(['Less proportionate deduction', -pdd]);
    let adm = billed - npd - pdd;
    if (dx.pkg) hit('2.1', c.hosp.net && cfg.rules.pkg ? (adm > dx.pkg ? 'Applied' : 'Within limit') : 'Not triggered', c.hosp.net ? `Package ${fmt(dx.pkg)} for ${dx.proc.toLowerCase()}` : 'Non-network hospital');
    if (cfg.rules.pkg && c.hosp.net && dx.pkg && adm > dx.pkg) { rows.push([`Package rate cap (${fmt(dx.pkg)})`, dx.pkg - adm]); add('assessment', 'HLT-16', 'Package rate applied', 'info', `Network package for ${dx.proc}: ${fmt(dx.pkg)}`, null, '2.1'); adm = dx.pkg; }
    if (dx.sub) hit('1.3', adm > dx.sub ? 'Applied' : 'Within limit', `Admissible ${fmt(adm)} for one eye`);
    if (dx.sub && adm > dx.sub) { rows.push([`Sub-limit for ${dx.n.toLowerCase()}`, dx.sub - adm]); adm = dx.sub; }
    add('assessment', 'HLT-16', 'Line-item bill audit', 'pass', `${c.bill.length} bill lines checked against tariff and non-payables list`);
    if (p.copay) hit('1.5', 'Applied', `${fmt(adm * p.copay / 100)} borne by the insured`);
    if (c.mode === 'OPD') hit('1.4', adm <= p.opd ? 'Within limit' : 'Breached', `${fmt(adm)} against ${fmt(p.opd)}`);
    if (p.copay) rows.push([`Less co-pay ${p.copay}%`, -adm * p.copay / 100]);
    let pay = adm * (1 - p.copay / 100);
    if (pay > bal) { rows.push(['Capped at available sum insured', bal - pay]); add('decision', 'HLT-17', 'Sum insured cap', 'warn', `Admissible amount exceeds available balance by ${fmt(pay - bal)}`); pay = Math.max(0, bal); }
    hit('1.1', adm * (1 - p.copay / 100) > bal ? 'Breached' : 'Within limit', `This claim ${fmt(Math.min(adm * (1 - p.copay / 100), Math.max(bal, 0)))}; ${fmt(bal)} was available`);
    payable = pay; extra.lines = lines;
    add('decision', 'HLT-17', 'Payable computed', 'pass', `Payable ${fmt(payable)}`);
    clock = c.mode === 'Pre-auth' ? { start: c.fnol, due: c.fnol + H, label: '1-hour cashless decision' }
      : c.mode === 'Discharge' ? { start: c.fnol, due: c.fnol + 3 * H, label: '3-hour discharge authorisation' }
      : { start: c.fnol, due: c.fnol + 15 * D, label: '15-day settlement' };
    add('triage', c.mode === 'Pre-auth' ? 'HLT-07' : c.mode === 'Discharge' ? 'HLT-09' : 'HLT-13', 'Regulatory clock started', 'info', clock.label);
    if (c.hosp.out) fr.push([`${c.hosp.n}: billing 2.4x peer average`, 25]);
    if (incM < 3) fr.push(['Admission within 90 days of inception', 20]);
    if (dx.los && c.los > dx.los * 1.5) fr.push(['Stay far above norm', 15]);
    if (c.f.freq) fr.push(['4th claim this policy year', 10]);
    if (!c.hosp.net && billed > 40000) fr.push(['High bill at non-network provider', 8]);
  }

  if (c.line === 'motor') {
    const ded = p.cc > 1500 ? 2000 : 1000;
    const okCover = c.loss >= p.start;
    add('coverage', 'MOT-04', 'Cover at the time of loss', okCover ? 'pass' : 'fail', okCover ? `${p.product}; IDV ${fmt(p.idv)}; ${p.zd ? 'zero-depreciation add-on' : 'no add-ons'}; NCB ${p.ncb}%` : `Loss ${dur(p.start - c.loss)} before policy start time`, okCover ? null : 'reject', 'III.1');
    hit('III.1', okCover ? 'Passed' : 'Excluded', okCover ? 'Loss inside the period of insurance' : `Loss ${dur(p.start - c.loss)} before cover began`);
    hit('III.2', 'Passed', 'Licence valid for the vehicle class (registry check)');
    if (!c.kind.startsWith('TP') && c.kind !== 'Theft') { hit('III.3', 'Passed', 'No alcohol or drugs recorded'); hit('III.4', 'Passed', 'Damage consistent with impact, not wear'); }
    add('coverage', 'MOT-05', 'Registry checks (vehicle and licence)', 'pass', `${p.reg} matched to chassis; driving licence valid`);
    if (c.kind.startsWith('TP')) {
      add('assessment', 'MOT-18', 'Liability determination', 'info', `Insured driver ${c.f.fault}% at fault from police report and statements`);
      if (c.victim) {
        const m = mact(c.victim, new Date(now).getFullYear());
        extra.mact = m;
        rows.push([`Annual income ${fmt(m.annual)} plus ${Math.round(m.fp * 100)}% future prospects`, m.annual * (1 + m.fp)], [`Less personal expenses (${m.ded === 0.5 ? '1/2' : m.ded > 0.3 ? '1/3' : m.ded === 0.25 ? '1/4' : '1/5'})`, -m.annual * (1 + m.fp) * m.ded], [`Multiplier ${m.m} for age ${c.victim.age}: loss of dependency`, m.dep - m.annual * (1 + m.fp) * (1 - m.ded)], ['Conventional heads (estate, funeral, consortium)', m.conv]);
        payable = m.total;
        hit('II.2', 'Applied', `Insured ${c.f.fault}% at fault; liability unlimited`);
        add('assessment', 'MOT-20', 'Compensation computed (multiplier method)', 'info', `Expected award about ${fmt(m.total)}; reserve set at this figure`);
      } else if (c.injury) {
        const i = c.injury; const ps = 100000;
        rows.push(['Medical expenses', i.med], [`Loss of earnings, ${i.months} months`, i.monthly * i.months], ['Pain and suffering (configured)', ps]);
        payable = i.med + i.monthly * i.months + ps;
        hit('II.2', 'Applied', `Insured ${c.f.fault}% at fault; liability unlimited`);
        add('assessment', 'MOT-20', 'Compensation computed', 'info', `Expected award about ${fmt(payable)}`);
      } else {
        rows.push(['Third-party property damage claimed', c.tpAmt]);
        if (c.tpAmt > cfg.tpProp) rows.push(['Capped at statutory limit', cfg.tpProp - c.tpAmt]);
        payable = Math.min(c.tpAmt, cfg.tpProp);
        hit('II.1', c.tpAmt > cfg.tpProp ? 'Breached' : 'Within limit', `Claimed ${fmt(c.tpAmt)}`);
        add('assessment', 'MOT-17', 'Third-party property claim assessed', 'pass', `Payable up to ${fmt(cfg.tpProp)}`, null, 'II.1');
      }
      if (c.victim || c.injury) { needs = 'legal'; add('assessment', 'MOT-19', 'Litigation file opened', 'info', 'Panel advocate assigned; next hearing diarised; Lok Adalat settlement recommended'); }
      clock = { start: c.fnol, due: c.fnol + (c.victim || c.injury ? 30 : cfg.motorSlaDays) * D, label: c.victim || c.injury ? 'Written statement due in 30 days' : `${cfg.motorSlaDays}-day service SLA` };
    } else if (c.kind === 'Theft') {
      rows.push(['Insured declared value', p.idv], ['Less compulsory deductible', -ded]);
      payable = p.idv - ded;
      hit('I.6', 'Applied', `Settled at IDV ${fmt(p.idv)}`); hit('I.2', 'Applied', `${fmt(ded)} deducted`);
      add('assessment', 'MOT-13', 'Theft settlement at IDV', 'pass', `Vehicle untraced for ${c.theftDays} days; subrogation letter and RC transfer on settlement`, null, 'I.6');
      clock = { start: c.fnol, due: c.fnol + 30 * D, label: '30-day settlement after untraced report' };
    } else {
      const seen = c.parts.filter(x => x.src === 'photo'), hidden = c.parts.length - seen.length;
      const minPart = seen.length ? Math.min(...seen.map(x => x.conf)) : 1;
      if (c.cap) add('intake', 'MOT-01', 'Guided photo capture (mcube Mobility)', c.cap.shots >= SHOTS.length || st.surveyDone ? 'pass' : 'warn',
        `${c.cap.shots} of ${SHOTS.length} guided shots accepted${c.cap.shots < SHOTS.length ? ': close-ups blurred, live video requested' : ''}; location and time stamped, ${c.cap.km} km from the reported place`);
      add('triage', 'CMN-08', 'Photo forensics', c.f.photoReuse || c.f.prior ? 'warn' : 'pass', c.f.photoReuse ? 'Image hash matches an earlier claim; same damage visible in pre-inspection photos' : 'No reused or edited photo found; no matching damage in pre-inspection photos');
      const conf = st.surveyDone ? 0.99 : minPart;
      let gross = 0, net = 0;
      const pl = c.parts.map(y => {
        const x = assessPart(y, cfg);
        const d = cfg.rules.dep && !p.zd && x.act === 'Replace' ? depPct(x.m, p.age) : 0;
        const pn = x.cost * (1 - d / 100);
        gross += x.cost + x.lab; net += pn + x.lab;
        return { ...x, dep: d, net: pn };
      });
      extra.parts = pl;
      add('assessment', 'MOT-06', 'AI Assist damage assessment', conf >= cfg.aiConf ? 'pass' : 'warn',
        `${seen.length} damaged part${seen.length === 1 ? '' : 's'} segmented from photos${hidden ? `, ${hidden} more found at strip-down` : ''}; lowest confidence ${Math.round(conf * 100)}%${st.surveyDone ? ' (surveyor validated)' : ''}`);
      const cnt = a => pl.filter(x => x.act === a).length, border = st.surveyDone ? [] : pl.filter(x => x.border);
      add('assessment', 'MOT-30', 'Repair or replace by severity', border.length ? 'warn' : 'pass', `${cnt('Replace')} replace, ${cnt('Repair')} repair, ${cnt('Repaint')} repaint at severity limit ${cfg.sevMax}${border.length ? `. Borderline: ${border.map(x => `${x.p} ${x.sev.toFixed(2)}`).join(', ')}; photos cannot show depth, so a person checks` : ''}`);
      const ctl = gross > p.idv * cfg.ctl / 100;
      const survey = (gross > cfg.survey || conf < cfg.aiConf || border.length || hidden) && c.kind !== 'Glass only';
      extra.video = survey && !st.surveyDone && gross <= cfg.survey;
      if (survey && !st.surveyDone) { add('assessment', 'MOT-07', 'Licensed surveyor', 'warn', gross > cfg.survey ? `Estimate ${fmt(gross)} above survey threshold ${fmt(cfg.survey)}` : `${conf < cfg.aiConf ? 'AI confidence below threshold' : hidden ? 'Internal damage found at strip-down' : 'Borderline severity'}: live video inspection booked`); needs = 'survey'; }
      else if (survey) add('assessment', 'MOT-07', 'Licensed surveyor', 'pass', 'Inspection complete; severities confirmed or corrected by the surveyor');
      add('assessment', 'MOT-08', 'Depreciation and add-ons', 'info', p.zd ? 'Zero-depreciation add-on: no depreciation on parts' : `Vehicle age ${p.age.toFixed(1)} years: metal ${depPct('Metal', p.age)}%, plastic 50%, glass 0%`, null, 'I.3');
      hit('I.1', gross > p.idv ? 'Breached' : 'Within limit', `Estimate ${fmt(gross)} against IDV ${fmt(p.idv)}`);
      hit('I.2', 'Applied', `${fmt(ded)} deducted`);
      hit('I.5', ctl ? 'Applied' : 'Passed', `Estimate is ${Math.round(gross / p.idv * 100)}% of IDV`);
      if (p.zd) { hit('I.4', 'Applied', `${fmt(pl.reduce((a, x) => a + x.cost * depPct(x.m, p.age) / 100, 0))} of depreciation waived`); hit('I.3', 'Not triggered', 'Waived by the add-on'); }
      else hit('I.3', ctl ? 'Not triggered' : cfg.rules.dep ? 'Applied' : 'Not tested', ctl ? 'Settled as total loss instead' : `${fmt(gross - net)} deducted on parts`);
      if (ctl) {
        const salv = p.idv * cfg.salvage / 100;
        rows.push(['Repair estimate', gross], ['Settled as constructive total loss at IDV', p.idv - gross], [`Less salvage (${cfg.salvage}% of IDV, retained by insured)`, -salv], ['Less compulsory deductible', -ded]);
        payable = p.idv - salv - ded;
        add('assessment', 'MOT-12', 'Constructive total loss test', 'warn', `Estimate is ${Math.round(gross / p.idv * 100)}% of IDV, above ${cfg.ctl}%`, null, 'I.5');
      } else {
        rows.push(['Parts and labour estimate', gross]);
        if (gross - net) rows.push(['Less depreciation on parts', net - gross]);
        rows.push(['Less compulsory deductible', -ded]);
        payable = Math.max(0, net - ded);
      }
      add('assessment', 'MOT-10', c.garage && c.garage.net ? 'Cashless repair at network garage' : 'Reimbursement repair', 'info', c.garage ? c.garage.n : '');
      clock = { start: c.fnol, due: c.fnol + cfg.motorSlaDays * D, label: `${cfg.motorSlaDays}-day service SLA` };
    }
    if (okCover && c.loss - p.start < 7 * D) fr.push(['Loss within 7 days of policy start', 25]);
    if (c.f.photoReuse) fr.push(['Photo hash matches an earlier claim', 30]);
    if (c.garage && c.garage.ring) fr.push([`${c.garage.n} linked to a flagged claim network`, 20]);
    if (c.f.prior) fr.push(['Damage visible in pre-inspection photos', 15]);
    if (c.night) fr.push(['Single-vehicle loss at night, no witness', 8]);
  }

  // fraud
  const fs = Math.min(99, fr.reduce((a, x) => a + x[1], 0) + Math.round(((c.id || 'x').charCodeAt((c.id || 'x').length - 1) % 7)));
  add('triage', 'CMN-24', 'Fraud score', fs >= cfg.fraudRefer ? 'fail' : fs >= cfg.fraudWarn ? 'warn' : 'pass', `${fs} / 100${fr.length ? ': ' + fr.map(x => x[0]).join('; ') : ''}`);
  add('triage', 'CMN-26', 'Industry registry and watchlist check', 'pass', 'No sanctions or blacklist hit');

  // confirmed fraud is a proposed rejection like any other: it cites its clause and goes to the committee (CMN-40)
  if (st.siu === 'confirmed') {
    const no = WORDING[c.line].clauses.find(w => w.siu).no;
    add('decision', 'CMN-25', 'SIU investigation', 'fail', 'Investigator confirmed fraud; review committee sign-off required', 'reject', no);
    hit(no, 'Breached', 'Fraud confirmed by SIU investigation');
  }

  // decision
  payable = Math.max(0, Math.round(payable));
  const rejects = ck.filter(x => x.kind === 'reject' && (x.id === 'CMN-25' || st.committee !== 'overturned'));
  const warns = ck.filter(x => x.r === 'warn');
  let d;
  if (rejects.length) d = { code: 'reject', label: 'Repudiation recommended', who: c.line === 'health' ? 'committee' : 'committee', why: rejects.map(x => x.label).join('; ') };
  else if (docsMissing.length) d = { code: 'query', label: 'Query raised: documents awaited', who: 'handler', why: 'Clock paused per rule until documents arrive' };
  else if ((fs >= cfg.fraudRefer || st.siuManual) && st.siu !== 'cleared') d = { code: 'siu', label: 'Referred to SIU', who: 'siu', why: `Fraud score ${fs} at or above ${cfg.fraudRefer}` };
  else if (needs === 'inv') d = { code: 'inv', label: 'Investigation in progress', who: 'handler', why: 'Early claim: contestability review' };
  else if (needs === 'survey') d = { code: 'survey', label: 'Survey in progress', who: 'handler', why: 'Surveyor validation needed' };
  else if (needs === 'legal') d = { code: 'legal', label: 'Litigation: settlement authority needed', who: authFor(payable), why: 'Third-party bodily injury before the tribunal' };
  else if (payable <= cfg.stp[c.line] && fs < cfg.fraudWarn && !warns.length && minConf >= cfg.aiConf)
    d = { code: 'stp', label: 'Auto-approved (straight-through)', who: 'engine', why: `All rules passed; payable under ${fmt(cfg.stp[c.line])} STP limit; fraud score ${fs}` };
  else d = { code: 'approve', label: 'Approval required', who: c.line === 'health' && c.mode !== 'OPD' && warns.length ? (payable <= ROLES[1].lim ? 'medical' : authFor(payable)) : authFor(payable),
    why: [payable > cfg.stp[c.line] ? `Payable above ${fmt(cfg.stp[c.line])} STP limit` : '', fs >= cfg.fraudWarn ? `Fraud score ${fs} needs review` : '', ...warns.filter(w => w.id !== 'CMN-24').map(w => w.label)].filter(Boolean).join('; ') };
  add('decision', 'CMN-20', 'Decision recorded with reasons', 'info', `${d.label}. ${d.why}`);
  if (d.code !== 'stp' && d.who !== 'engine') add('decision', 'CMN-13', 'Delegated authority', 'info', `Needs: ${ROLES.find(x => x.k === d.who)?.n || d.who}`);
  const route = d.code === 'stp' ? 'STP' : fs >= cfg.fraudRefer ? 'SIU' : ['reject', 'legal', 'inv'].includes(d.code) || payable > cfg.stp[c.line] * 4 ? 'Complex' : warns.length ? 'Standard' : 'Fast track';
  add('triage', 'CMN-11', 'Triage route', 'info', `${route} desk`);
  const W = WORDING[c.line];
  const clauses = W.clauses.filter(w => (!w.only || w.only(p)) && (!w.siu || hits[w.no])).map(w => ({ no: w.no, t: w.t, n: w.n, def: w.d(p, cfg), ...(hits[w.no] || { r: 'Not triggered', obs: '' }) }));
  return { clauses, wording: W.code, checks: ck, fraud: { score: fs, drivers: fr }, rows, payable, clock, decision: d, route, minConf, extra };
}

function fmt(n) { return (n < 0 ? '−' : '') + '₹' + Math.abs(Math.round(n)).toLocaleString('en-IN'); }
function dur(ms) {
  const a = Math.abs(ms);
  if (a < H) return `${Math.max(1, Math.round(a / 6e4))} min`;
  if (a < 48 * H) return `${Math.round(a / H)} h`;
  return `${Math.round(a / D)} days`;
}

/* ---------- book of claims ---------- */
const PREFIX = { life: 'LIF', health: 'HLT', motor: 'MOT' };
const MIX = {
  life: ['mat', 'mat', 'surv', 'surv', 'death-clean', 'death-clean', 'death-clean', 'death-large', 'early', 'early', 'early-nd', 'adb', 'suicide', 'ulip', 'ci', 'docs', 'fraud'],
  health: ['pa-cat', 'pa-cat', 'pa-app', 'dis-room', 'ami', 'reimb-np', 'reimb-np', 'ped', 'outlier', 'opd', 'opd', 'opd', 'exhaust', 'docs', 'pa-app', 'dis-room'],
  motor: ['glass', 'glass', 'minor', 'minor', 'minor', 'lowconf', 'major', 'zd', 'ctl', 'theft', 'staged', 'tpprop', 'tpdeath', 'tpinj', 'before', 'major']
};
function settle(c, cfg, all, now, at) {
  c.res = evaluate(c, cfg, all, now);
  const d = c.res.decision;
  if (d.code === 'stp' && !c.paid) {
    c.paid = true;
    c.closedAt = at ?? now;
    c.audit.push({ t: c.closedAt, who: 'Engine', what: `Auto-approved and paid ${fmt(c.res.payable)} (straight-through)` });
  }
  c.status = c.paid ? 'Settled' : c.repudiated ? 'Repudiated' : {
    reject: 'Committee review', query: 'Awaiting documents', siu: 'With SIU', inv: 'Investigation', survey: 'Survey',
    legal: 'Litigation', approve: 'Awaiting approval', stp: 'Settled'
  }[d.code];
  return c;
}
function buildBook(seed, now, cfg) {
  const g = makeGen(seed, now);
  const claims = [];
  let n = 1001;
  for (const line of ['life', 'health', 'motor']) {
    for (const s of MIX[line]) {
      const c = g[line](s);
      c.id = `${PREFIX[line]}-${n++}`;
      c.audit = [{ t: c.fnol, who: c.channel, what: 'First notice received; claim registered' }];
      c.st = c.st || {};
      c.init = JSON.parse(JSON.stringify(c.st));
      claims.push(c);
    }
  }
  for (const c of claims) {
    const at = c.due ? Math.max(c.fnol, Math.min(c.due, now)) : c.fnol + (c.line === 'health' && c.mode !== 'Reimbursement' && c.mode !== 'OPD' ? g.rnd(8, 40) * 6e4 : g.rnd(0.1, 0.9) * D);
    c.audit.push({ t: c.fnol + 9e4, who: 'Engine', what: 'Rules, fraud and triage run' });
    settle(c, cfg, claims, now, Math.min(at, now));
  }
  return { claims, gen: g };
}
/* guided journeys: a fixed seed per route, so each one always reaches the same outcome */
const TOUR = {
  life: [{ s: 'death-clean', seed: 149, why: 'All rules passed and the amount was under the automatic limit' }, { s: 'early', seed: 231, why: 'Early claim investigated, and above the handler\'s limit' }, { s: 'early-nd', seed: 155, why: 'Clause 5.1: illness not disclosed' }, { s: 'fraud', seed: 208, why: 'Clause 5.5: fraud confirmed by SIU' }],
  health: [{ s: 'pa-cat', seed: 247, why: 'All rules passed at the agreed package rate' }, { s: 'exhaust', seed: 284, why: 'Clause 1.1: yearly cover nearly used up' }, { s: 'ped', seed: 319, why: 'Clause 3.2: waiting period not over' }, { s: 'outlier', seed: 356, why: 'Clause 5.1: fraud confirmed by SIU' }],
  motor: [{ s: 'minor', seed: 393, why: 'All rules passed and photos were clear' }, { s: 'lowconf', seed: 430, why: 'Photos not clear enough for the AI' }, { s: 'before', seed: 467, why: 'Clause III.1: loss before the policy started' }, { s: 'staged', seed: 504, why: 'Clause III.5: fraud confirmed by SIU' }]
};
if (typeof module !== 'undefined') module.exports = { TOUR, DEF, ROLES, SCN, makeGen, evaluate, buildBook, settle, mact, depPct, assessPart, sevOf, fmt, dur, D, H, Y };
