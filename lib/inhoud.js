import werkpunten from '@/data/werkpunten.json';
export { werkpunten };
export const perId = Object.fromEntries(werkpunten.map((w) => [w.id, w]));
export { FASES, STATUS, BEDRIJFSTATUS, PROFIEL } from './lijsten';
export const vanFase = (n) => werkpunten.filter((w) => w.fase === n);

// Score van een reeks werkpunten: punten gedeeld door het maximum, zonder n.v.t.
export function bereken(items, records) {
  let punten = 0, max = 0, gescoord = 0, klaar = 0;
  for (const w of items) {
    const r = records[w.id];
    if (r?.status === 'klaar' || r?.score === 'nvt') klaar++;
    if (r?.score === 'nvt') { gescoord++; continue; }
    max += 2;
    if (r?.score != null) { gescoord++; punten += Number(r.score); }
  }
  return { totaal: items.length, gescoord, klaar, pct: max ? Math.round((punten / max) * 100) : gescoord ? 100 : 0 };
}
export const code = (nr) => 'T' + String(nr).padStart(3, '0');
