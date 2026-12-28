// Rekenhart van Waarde en deal pie. Alles draait in de browser van de klant: geen enkel bedrag gaat naar de server.
// De voorwaarden veranderen. Pas ze hier aan en zet de nieuwe datum erbij (Winwinlening: elk jaar eind januari).
export const NAGEKEKEN = '28 december 2026';
export const PMV = {
  geen: { naam: 'Geen PMV' },
  start: { naam: 'Startlening', min: 5000, max: 100000, rente: 3, uitstel: 1, uitleg: 'Voor wie nog niet of hoogstens vier jaar zelfstandig in hoofdberoep is. Een bank is niet verplicht.' },
  cofi: { naam: 'Cofinanciering', min: 7500, max: 350000, rente: 3.5, bank: true, uitleg: 'Altijd samen met een bank of een andere financier die PMV erkent.' },
  plus: { naam: 'Cofinanciering+', min: 350000, max: 700000, rente: 5.25, bank: true, uitleg: 'Voor bedrijven die al een positieve kasstroom bewezen. Altijd samen met een bank of een erkende financier.' },
};
export const WINWIN = { perGever: 75000, max: 300000, rente: [2.25, 4.5], jaren: [5, 10], jaar: 2026 };
export const BANK = { trappen: [30, 25, 20, 15, 10], richt: 20 };
export const VENDOR = { max: 30, gangbaar: [15, 20], rente: [5, 7], jaren: [5, 7] };
export const EARN = { min: 10, max: 30 };
export const DEKKING = 1.3;
export const BASIS = {
  omzet: { naam: 'Omzet', trap: true, tip: 'Omzet is makkelijk te controleren, maar je kunt ze kopen met kortingen. Leg ook een minimale marge vast.' },
  marge: { naam: 'Brutomarge', trap: true, tip: 'Leg vast welke kosten je van de omzet aftrekt.' },
  ebitda: { naam: 'EBITDA', trap: true, tip: 'Spreek af hoe je EBITDA berekent en welke kosten van jou niet meetellen, zoals je eigen loon.' },
  ebit: { naam: 'EBIT', trap: true, tip: 'Nieuwe investeringen verlagen de EBIT. Spreek af welke afschrijvingen meetellen.' },
  klant: { naam: 'Grootste klant blijft', tip: 'Leg vast wat blijven betekent, bijvoorbeeld minstens 80% van de omzet van vandaag.' },
  sleutel: { naam: 'Sleutelmedewerkers blijven', tip: 'Noem de functies en leg vast wat er gebeurt als jij iemand ontslaat.' },
};
export const START = {
  vorm: 'aandelen', e1: 0, e2: 0, e3: 0, corr: 0, laag: 3, hoog: 4, schuld: 0, cash: 0, intr: 0, gewicht: 25, vraag: 0, max: 0,
  prijs: null, kosten: 5, werk: 0, eigen: 0, partner: 0, familie: 0, vrienden: 0, wwRente: 3, wwJaren: 8,
  pmv: 'geen', pmvBedrag: 0, pmvJaren: 7, vendor: 15, vRente: 6, vJaren: 5, vAfl: 'gelijk',
  earn: false, earnPct: 20, schijven: 2, basis: 'omzet', blijft: 1, eis: 20, bankRente: 5, bankJaren: 7,
  omzet: 0, brutomarge: 40, invest: 0, bestaand: 0, groei: 0,
};
// Voorbeeld uit het boek, blz. 159-160: vraagprijs 500.000, eigen geld 25.000. De resultaten zijn verzonnen.
export const VOORBEELD = { ...START, e1: 145000, e2: 155000, e3: 165000, corr: -10000, schuld: 40000, cash: 20000, intr: 300000, vraag: 500000, max: 500000, prijs: 500000, eigen: 25000, familie: 25000, vendor: 20, omzet: 900000, brutomarge: 35, invest: 15000, bestaand: 10000 };

const klem = (x, a, b) => Math.min(Math.max(x, a), Math.max(a, b));
const vloer = (x, stap) => Math.max(0, Math.floor((x + 0.01) / stap) * stap);
const rond = (x, stap) => Math.round(x / stap) * stap;

export function waarde(d) {
  const j = [[d.e1, 1], [d.e2, 2], [d.e3, 3]].filter(([e]) => e !== 0), g = j.reduce((a, [, w]) => a + w, 0);
  const ebitda = g ? j.reduce((a, [e, w]) => a + e * w, 0) / g + d.corr : 0;
  const brug = d.vorm === 'aandelen' ? d.cash - d.schuld : 0;
  const w = d.intr > 0 ? d.gewicht / 100 : 0;
  const bij = (m) => Math.max(0, (Math.max(0, ebitda) * m + brug) * (1 - w) + d.intr * w);
  const laag = ebitda > 0 ? bij(Math.min(d.laag, d.hoog)) : 0, hoog = ebitda > 0 ? bij(Math.max(d.laag, d.hoog)) : 0;
  return { ebitda, brug, laag, hoog, midden: (laag + hoog) / 2 };
}

// Prijs en grenzen. De klant houdt zijn eigen keuze; is ze tijdelijk niet mogelijk, dan rekent de tool met het dichtstbijzijnde toegelaten bedrag.
export function bouw(d) {
  const w = waarde(d), ref = [w.laag, w.hoog, d.vraag, d.max].filter((x) => x > 0);
  if (!ref.length) return { w, leeg: true };
  const top = Math.max(...ref) * 1.2, stap = top < 300000 ? 1000 : top < 3000000 ? 5000 : 25000;
  const pMin = Math.max(stap, vloer(Math.min(...ref) * 0.5, stap)), pMax = Math.ceil(top / stap) * stap;
  const eerste = w.midden ? Math.min(w.midden * 0.8, d.vraag || Infinity) : ref[0] * 0.8;
  const prijs = klem(d.prijs ?? rond(eerste, stap), pMin, pMax);
  const earn = d.earn ? prijs * klem(d.earnPct, EARN.min, EARN.max) / 100 : 0;
  const vendor = prijs * klem(d.vendor, 0, VENDOR.max) / 100;
  const kosten = prijs * d.kosten / 100, nodig = prijs - earn + kosten + d.werk;
  const familie = Math.min(d.familie, WINWIN.max), vrienden = Math.min(d.vrienden, WINWIN.max - familie), winwin = familie + vrienden;
  const eigenPmv = d.eigen + d.partner + familie; // vrienden tellen niet mee als eigen inbreng bij PMV
  const rest = nodig - d.eigen - d.partner - winwin - vendor;

  const P = PMV[d.pmv]; let pmvMax = 0, reden = '';
  if (d.pmv !== 'geen') {
    const g = [[P.max, 'het maximum van deze lening'], [eigenPmv * 4, 'vier keer je eigen inbreng'], [rest, 'meer heb je niet nodig']];
    if (P.bank) g.push([nodig / 2, 'de helft van wat je nodig hebt'], [rest - nodig * 0.2, 'de bank moet minstens 20% dragen']);
    const [m, waarom] = g.sort((a, b) => a[0] - b[0])[0];
    if (P.bank && eigenPmv < nodig * 0.1 - 0.01) reden = `Kan nog niet: PMV vraagt minstens ${geld(nodig * 0.1)} eigen inbreng (10%). Jij hebt ${geld(eigenPmv)}.`;
    else if (vloer(m, 2500) < P.min) reden = `Kan niet: deze lening start bij ${geld(P.min)} en jij komt uit op ${geld(Math.max(0, m))} (${waarom}).`;
    else { pmvMax = vloer(m, 2500); reden = `Tot ${geld(pmvMax)}: ${waarom}.`; }
  }
  const pmv = pmvMax ? klem(d.pmvBedrag, P.min, pmvMax) : 0;
  const bank = rest - pmv, teveel = bank < -0.5 ? -bank : 0;
  const quasi = d.eigen + d.partner + winwin + vendor + pmv, quasiPct = nodig > 0 ? Math.min(100, quasi / nodig * 100) : 0;
  return { w, d, prijs, pMin, pMax, stap, earn, vendor, kosten, nodig, familie, vrienden, winwin, eigenPmv, pmv, pmvMax, pmvMin: P.min || 0, reden, bank: Math.max(0, bank), teveel, quasi, quasiPct,
    closing: prijs - earn - vendor, gevers: Math.ceil(familie / WINWIN.perGever) + Math.ceil(vrienden / WINWIN.perGever) };
}

// Per jaar: [rente, kapitaal]. Maandelijkse annuïteit, eventueel met uitstel van kapitaal.
export function lening(bedrag, pct, jaren, uitstel = 0) {
  const uit = [], r = pct / 1200, n = (jaren - uitstel) * 12; let saldo = bedrag;
  const last = !bedrag ? 0 : r ? bedrag * r / (1 - (1 + r) ** -n) : bedrag / n;
  for (let j = 0; j < jaren; j++) { let rente = 0, kap = 0; for (let m = 0; m < 12; m++) { const i = saldo * r; rente += i; if (j >= uitstel) { kap += last - i; saldo -= last - i; } } uit.push([rente, kap]); }
  return uit;
}
export const bullet = (bedrag, pct, jaren) => Array.from({ length: jaren }, (_, j) => [bedrag * pct / 100, j === jaren - 1 ? bedrag : 0]);

export function earnUit(basis, bereikt) { return !BASIS[basis].trap ? (bereikt >= 1 ? 1 : 0) : bereikt >= 1 ? 1 : bereikt >= 0.8 ? 0.5 : 0; }

export function plan(b, daling = 0) {
  const d = b.d, verlies = d.omzet * daling * d.brutomarge / 100, ebitda = b.w.ebitda - verlies;
  const bereikt = { omzet: 1 - daling, marge: 1 - daling, ebitda: b.w.ebitda > 0 ? ebitda / b.w.ebitda : 0, ebit: b.w.ebitda - d.invest > 0 ? (ebitda - d.invest) / (b.w.ebitda - d.invest) : 0 }[d.basis] ?? 1;
  const deel = daling ? earnUit(d.basis, bereikt) : 1;
  const L = { bank: lening(b.bank, d.bankRente, d.bankJaren), pmv: b.pmv ? lening(b.pmv, PMV[d.pmv].rente, d.pmvJaren, PMV[d.pmv].uitstel || 0) : [],
    vendor: d.vAfl === 'gelijk' ? lening(b.vendor, d.vRente, d.vJaren) : bullet(b.vendor, d.vRente, d.vJaren), winwin: b.winwin ? bullet(b.winwin, d.wwRente, d.wwJaren) : [] };
  const lang = Math.max(b.bank ? d.bankJaren : 0, b.pmv ? d.pmvJaren : 0, b.vendor ? d.vJaren : 0, b.winwin ? d.wwJaren : 0, b.earn ? d.schijven : 0, 1);
  let kas = 0; const jaren = [];
  for (let j = 0; j < lang; j++) {
    const s = (k) => (L[k][j] || [0, 0]), som = (k) => s(k)[0] + s(k)[1];
    const rente = ['bank', 'pmv', 'vendor', 'winwin'].reduce((a, k) => a + s(k)[0], 0);
    // Aandelen: de prijs en de rente zitten in je holding en verlagen de belasting van het bedrijf niet. Handelsfonds: je schrijft de prijs af (hier op 10 jaar) en de rente telt mee.
    const aftrek = d.invest + (d.vorm === 'handelsfonds' ? (j < 10 ? b.prijs / 10 : 0) + rente : 0);
    const belasting = Math.max(0, ebitda - aftrek) * 0.25;
    const vrij = ebitda - belasting - d.invest - d.groei - (d.vorm === 'aandelen' ? d.bestaand : 0);
    const eo = j < d.schijven ? b.earn / d.schijven * deel : 0;
    const last = som('bank') + som('pmv') + som('vendor') + som('winwin') + eo;
    const slot = (b.vendor > 0 && d.vAfl !== 'gelijk' && j === d.vJaren - 1) || (b.winwin > 0 && j === d.wwJaren - 1);
    kas += vrij - last;
    jaren.push({ jaar: j + 1, vrij, belasting, bank: som('bank'), pmv: som('pmv'), vendor: som('vendor'), winwin: som('winwin'), earn: eo, last, over: vrij - last, kas, slot, dekking: last > 0 ? vrij / last : 99 });
  }
  const gewoon = jaren.filter((x) => !x.slot), krap = (gewoon.length ? gewoon : jaren).reduce((a, x) => (x.dekking < a.dekking ? x : a));
  const laagste = jaren.reduce((a, x) => (x.kas < a.kas ? x : a));
  return { jaren, dekking: krap.dekking, krapJaar: krap.jaar, tekort: laagste.kas < -0.5 ? laagste : null, deel, ebitda, staat: laagste.kas < -0.5 || krap.dekking < 1 ? 'fout' : krap.dekking < DEKKING ? 'let' : 'ok' };
}

export function toets(b, p, dal) {
  const d = b.d, uit = [], zet = (s, t) => uit.push([s, t]);
  if (b.teveel) zet('fout', `Je hebt ${geld(b.teveel)} meer dan nodig. Verlaag een van je bronnen.`);
  if (d.max > 0 && b.prijs > d.max) zet('fout', `Deze prijs ligt ${geld(b.prijs - d.max)} boven je maximum van ${geld(d.max)}.`);
  const q = b.quasiPct, qt = `${komma(q)}% (quasi-)eigen inbreng`;
  if (b.bank > 0) zet(q < 10 ? 'fout' : q < Math.max(d.eis, BANK.richt) - 0.05 ? 'let' : 'ok', q < 10 ? `${qt}. Onder 10% volgt een bank normaal niet.` : q < d.eis - 0.05 ? `${qt}. Je bank vraagt ${d.eis}%: je komt ${geld(b.nodig * d.eis / 100 - b.quasi)} tekort.` : q < BANK.richt - 0.05 ? `${qt}. Onder 20% heb je een sterk dossier en extra waarborgen nodig.` : `${qt}. Dat haalt de ${Math.max(d.eis, 10)}% van je bank.`);
  if (b.bank > 0 && d.eigen + d.partner <= 0) zet('let', 'Je brengt zelf geen geld in. Een bank wil bijna altijd zien dat jij ook risico neemt.');
  if (d.vendor > VENDOR.gangbaar[1]) zet('let', `Vendor loan van ${d.vendor}%. Gangbaar is 15 tot 20%, 30% is het maximum.`);
  if (d.earn && d.blijft === 0 && ['ebitda', 'ebit', 'marge'].includes(d.basis)) zet('let', `De verkoper vertrekt en kan de ${BASIS[d.basis].naam} niet meer sturen. Kies liever omzet of het behoud van klanten.`);
  if (d.earn && d.blijft > 0 && d.schijven > d.blijft) zet('let', `De earn-out loopt ${d.schijven} jaar, de verkoper blijft ${d.blijft} jaar. Spreek af hoe hij daarna de cijfers kan volgen.`);
  if (b.closing < b.prijs * 0.6) zet('let', `De verkoper krijgt maar ${Math.round(b.closing / b.prijs * 100)}% bij de closing. Verwacht vragen over zekerheid.`);
  if (b.winwin && b.gevers > 1) zet('info', `Winwinlening: je hebt minstens ${b.gevers} kredietgevers nodig, want elk leent hoogstens ${geld(WINWIN.perGever)}.`);
  if (b.w.ebitda > 0) {
    zet(p.staat, p.tekort ? `Het bedrijf komt in jaar ${p.tekort.jaar} ${geld(-p.tekort.kas)} tekort.` : `Het bedrijf kan de jaarlast ${komma(p.dekking, 2)} keer betalen in het zwaarste jaar. Richtwaarde: ${komma(DEKKING)}.`);
    if (d.omzet > 0) zet(dal.staat === 'fout' ? 'fout' : dal.staat, dal.tekort ? `Bij 10% minder omzet: ${geld(-dal.tekort.kas)} tekort in jaar ${dal.tekort.jaar}.` : `Bij 10% minder omzet: ${komma(dal.dekking, 2)} keer.`);
    else zet('info', 'Vul de omzet in bij de test, dan zie je ook wat er gebeurt bij 10% minder omzet.');
  } else zet('info', 'Vul de EBITDA in om te zien of het bedrijf dit kan betalen.');
  return uit;
}

// Drie vertrekpunten om mee te spelen. Prijs en eigen middelen blijven staan.
export const MIXEN = {
  zeker: { naam: 'Zekerheid voor de verkoper', uitleg: 'Veel geld bij de closing', zet: { vendor: 10, earn: false } },
  midden: { naam: 'Evenwicht', uitleg: 'Gangbare vendor loan', zet: { vendor: 20, earn: false } },
  risico: { naam: 'Gedeeld risico', uitleg: 'Vendor loan en earn-out', zet: { vendor: 15, earn: true, earnPct: 20, schijven: 2 } },
};
export function verkoper(b) {
  const d = b.d, rente = b.vendor ? (d.vAfl === 'gelijk' ? lening(b.vendor, d.vRente, d.vJaren) : bullet(b.vendor, d.vRente, d.vJaren)).reduce((a, x) => a + x[0], 0) : 0;
  return { closing: b.closing, vendor: b.vendor, rente, earn: b.earn, zeker: b.closing + b.vendor, laatste: Math.max(b.vendor ? d.vJaren : 0, b.earn ? d.schijven : 0) };
}
// Wat uit een bestand of uit de browser komt, wordt altijd opnieuw nagekeken.
export function schoon(x) {
  const uit = { ...START }; if (!x || typeof x !== 'object') return uit;
  const keuze = { vorm: ['aandelen', 'handelsfonds'], pmv: Object.keys(PMV), vAfl: ['gelijk', 'einde'], basis: Object.keys(BASIS), schijven: [1, 2, 3], blijft: [0, 1, 2], eis: BANK.trappen, earn: [true, false] };
  const grens = { laag: [1, 8], hoog: [1, 8], gewicht: [0, 50], kosten: [0, 20], vendor: [0, 30], vRente: VENDOR.rente, vJaren: VENDOR.jaren, earnPct: [10, 30], wwRente: WINWIN.rente, wwJaren: WINWIN.jaren, pmvJaren: [3, 10], bankRente: [1, 10], bankJaren: [3, 12], brutomarge: [0, 100] };
  for (const k of Object.keys(START)) {
    if (keuze[k]) { if (keuze[k].includes(x[k])) uit[k] = x[k]; continue; }
    if (k === 'prijs' && x[k] === null) continue;
    if (typeof x[k] !== 'number' || !Number.isFinite(x[k])) continue;
    const [a, z] = grens[k] || (['e1', 'e2', 'e3', 'corr'].includes(k) ? [-1e8, 1e8] : [0, 1e8]); uit[k] = klem(x[k], a, z);
  }
  return uit;
}
export const geld = (x) => (x < -0.5 ? '-' : '') + '€' + Math.abs(Math.round(x)).toString().replace(/\B(?=(\d{3})+$)/g, '.');
export const komma = (x, n = 1) => (x >= 99 ? 'ruim 20' : Number(x.toFixed(n)).toString().replace('.', ','));
