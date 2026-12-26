const maak = (id, naam, gewicht, uitleg, namen) => ({ id, naam, gewicht, uitleg, criteria: namen.map((n, i) => ({ id: `${id}${i + 1}`, naam: n })) });
export const BLOKKEN = [
  maak('c', 'Cheatcodes', 20, 'Een nul op één cheatcode zet de hele score op nul.', ['Prijs steunt op bewezen resultaten', 'Goed bedrijf in de groeifase', 'Winst en terugkerende omzet', 'De motor past bij jouw expertise', 'Geen one-man-show', 'Geen one-client-show', 'Machtsverhoudingen en goud', 'Uitlegbaar, met trots', 'Verbeterpunten zijn haalbaar', 'Waard voor jou']),
  maak('g', 'Gouden Regels', 20, 'Jouw vijf regels staan in je werkboek (6.1). Een nul zet de hele score op nul.', ['Gouden Regel 1', 'Gouden Regel 2', 'Gouden Regel 3', 'Gouden Regel 4', 'Gouden Regel 5']),
  maak('f', 'Financieel', 10, '', ['Terugkerende inkomsten', 'Winstmarge', 'Schuldpositie', 'Werkkapitaal en kaspositie', 'Kwaliteit van klanten en vorderingen']),
  maak('o', 'Operationeel', 10, '', ['Bedrijfsprocessen', 'Technologie en systemen', 'Locatie en gebouwen']),
  maak('p', 'Personeel', 10, '', ['Aantal medewerkers', 'Sleutelpersonen', 'Kwaliteit en expertise', 'Leeftijdsopbouw']),
  maak('r', 'Rode vlaggen', 10, 'Hier betekent 10: geen probleem.', ['Personeelsverloop', 'Klantenreviews', 'Orde en indruk', 'Boekhouding', 'Geschillen', 'Eigendomsstructuur', 'Conflicten met familie of vennoot']),
  maak('w', 'Waarde en prijs', 20, 'Hoe goed is de prijs tegenover jouw berekende waarde?', ['Prijs tegenover waarde']),
];
export const CRITERIA = BLOKKEN.flatMap((b) => b.criteria.map((c) => c.id));

// Gemiddelde per blok x gewicht. Zolang er criteria ontbreken, is de score voorlopig en telt ze alleen wat ingevuld is.
export function targetscore(punten) {
  let som = 0, gewicht = 0, ingevuld = 0, nul = false;
  const blokken = {};
  for (const b of BLOKKEN) {
    const p = b.criteria.map((c) => punten[c.id]).filter((x) => x != null);
    ingevuld += p.length;
    if (!p.length) { blokken[b.id] = null; continue; }
    const gem = p.reduce((a, x) => a + x, 0) / p.length / 10;
    blokken[b.id] = Math.round(gem * 100);
    som += gem * b.gewicht; gewicht += b.gewicht;
    if ((b.id === 'c' || b.id === 'g') && p.includes(0)) nul = true;
  }
  return { score: !gewicht ? null : nul ? 0 : Math.round((som / gewicht) * 1000) / 10, volledig: ingevuld === CRITERIA.length, ingevuld, totaal: CRITERIA.length, nul, blokken };
}
