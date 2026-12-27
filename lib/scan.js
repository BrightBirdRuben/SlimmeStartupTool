import data from '@/data/koperscan.json';
export const THEMAS = data.themas;
export const VLAGGEN = data.vlaggen;
export const VRAGEN = THEMAS.flatMap((t) => t.vragen);

// scores: { '2.1': 0..2 }, vlaggen: { K1: 'Ja' | 'Nee' | 'nvt' }
export function rapport(scores, vlaggen) {
  const themas = THEMAS.map((t) => ({ naam: t.naam, pct: Math.round((t.vragen.reduce((a, v) => a + (scores[v.id] || 0), 0) / (t.vragen.length * 2)) * 100) }));
  const totaal = Math.round((VRAGEN.reduce((a, v) => a + (scores[v.id] || 0), 0) / (VRAGEN.length * 2)) * 100);
  const rood = VLAGGEN.filter((k) => vlaggen[k.id] === k.rood);
  // Prioriteiten: eerst wat op 0 staat, dan op 1, telkens uit het zwakste thema.
  const volgorde = Object.fromEntries(themas.map((t) => [t.naam, t.pct]));
  const prioriteiten = THEMAS.flatMap((t) => t.vragen.map((v) => ({ ...v, thema: t.naam, s: scores[v.id] || 0 }))).filter((v) => v.s < 2)
    .sort((a, b) => a.s - b.s || volgorde[a.thema] - volgorde[b.thema]).slice(0, 3).map((v) => ({ id: v.id, titel: v.titel, stap: v.stappen[v.s] }));
  const oordeel = rood.length ? 'Los eerst je rode vlaggen op' : totaal < 40 ? 'Je staat aan het begin' : totaal < 75 ? 'Je bent goed op weg' : 'Je bent klaar om te zoeken';
  return { totaal, themas, rood, prioriteiten, oordeel };
}
