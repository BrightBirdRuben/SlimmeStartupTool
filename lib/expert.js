import { PROFIEL } from './lijsten';
const opties = (id) => PROFIEL.find((p) => p.id === id).opties;
export const VELDEN = {
  hulp: { vraag: 'Waarbij wil je hulp?', opties: ['Samen een bedrijf zoeken', 'Een bedrijf laten nakijken', 'Mijn financiering rondkrijgen', 'De eerste maanden na de overname'] },
  fase: { vraag: 'Waar sta je vandaag?', opties: opties('fase') },
  termijn: { vraag: 'Wanneer wil je kopen?', opties: opties('termijn') },
  inbreng: { vraag: 'Hoeveel kun je zelf inbrengen?', opties: ['Minder dan €50.000', '€50.000 tot €100.000', '€100.000 tot €250.000', '€250.000 tot €500.000', 'Meer dan €500.000', 'Bespreek ik liever'] },
};
export const LIJSTEN = { sector: { vraag: 'In welke sectoren zoek je?', opties: opties('sector'), max: 3 }, regio: { vraag: 'In welke regio’s?', opties: opties('regio'), max: 11 } };
// Het zoektraject, zoals op masterma.be/kopen.html.
export const TRAJECT = [
  ['We scherpen je profiel aan', 'Regio, activiteit en omvang, afgestemd op je ervaring en je budget. Wat je in Slimme Startup invulde, is al een goede start.'],
  ['Wij maken een selectie', 'Je krijgt een lijst van bedrijven die passen. Jij keurt goed wie we mogen aanspreken.'],
  ['Wij benaderen eigenaars, discreet', 'Ook eigenaars die nog niet te koop staan. Jouw naam geven we pas als jij dat wilt.'],
  ['We bereiden het gesprek en je bod voor', 'We toetsen de winst en de prijs aan je financiering en bespreken je bod voor je het doet.'],
];
export const MOMENTEN = [
  ['Je hebt al een bedrijf gevonden', 'Een Overnamecheck geeft je een eerste oordeel over de cijfers en de vraagprijs.', 'Een bedrijf laten nakijken'],
  ['Je zoekt nog financiering', 'We maken met jou het financieringsplan en het dossier voor bank en PMV. Zij beslissen.', 'Mijn financiering rondkrijgen'],
  ['Je hebt net gekocht', 'Met een 100-dagenplan begeleiden we je overdracht en je eerste beslissingen.', 'De eerste maanden na de overname'],
];
