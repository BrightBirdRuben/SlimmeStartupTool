export const FASES = [
  null,
  { naam: 'Klaar om te kopen', kort: 'Klaar', poort: 'Ben ik er persoonlijk en financieel klaar voor?', map: '01_Koper' },
  { naam: 'Zoekprofiel', kort: 'Profiel', poort: 'Heb ik een meetbaar zoekprofiel en vijf vaste Gouden Regels?', map: '01_Koper/03_Zoekprofiel_en_Gouden_Regels' },
  { naam: 'Zoektocht', kort: 'Zoeken', poort: 'Heb ik een shortlist en spreek ik eigenaars?', map: '02_Zoektocht' },
  { naam: 'Target beoordelen', kort: 'Beoordelen', poort: 'Haalt dit bedrijf alle cheatcodes en Gouden Regels?', map: '01_Fiche_en_score, 02_Gesprekken_en_bezoeken of 03_Publieke_informatie' },
  { naam: 'Waarderen', kort: 'Waarderen', poort: 'Kan het bedrijf de overname zelf terugbetalen?', map: '04_Cijfers_en_waardering' },
  { naam: 'Financieren', kort: 'Financieren', poort: 'Heb ik een deal pie die een bank wil steunen?', map: '07_Financiering' },
  { naam: 'Bieden en onderzoeken', kort: 'Bieden', poort: 'Zijn alle bevindingen vertaald naar prijs, garantie, voorwaarde of actie?', map: '05_NDA_LOI_en_SPA of 06_Due_diligence' },
  { naam: 'Closing en eerste 90 dagen', kort: 'Closing', poort: 'Loopt het bedrijf stabiel onder mijn leiding na 90 dagen?', map: '08_Closing' },
];
export const STATUS = { te_doen: 'Te doen', bezig: 'Bezig', klaar: 'Klaar' };
export const BEDRIJFSTATUS = { actief: 'Actief', geparkeerd: 'Geparkeerd', gestopt: 'Gestopt', gekocht: 'Gekocht' };
export const PROFIEL = [
  { id: 'fase', vraag: 'Waar sta je vandaag?', opties: ['Ik denk erover na', 'Ik zoek actief', 'Ik heb een bedrijf op het oog', 'Ik ben in onderhandeling'] },
  { id: 'eerste', vraag: 'Is dit je eerste overname?', opties: ['Ja', 'Nee, ik heb al een bedrijf'] },
  { id: 'samen', vraag: 'Koop je alleen of samen?', opties: ['Alleen', 'Met een zakenpartner', 'Met een investeerder'] },
  { id: 'termijn', vraag: 'Wanneer wil je kopen?', opties: ['Binnen 6 maanden', 'Binnen 6 tot 12 maanden', 'Later'] },
  { id: 'sector', vraag: 'In welke sectoren zoek je?', hulp: 'Kies er maximaal drie.', max: 3, opties: ['Bouw en installatie', 'Productie en maakindustrie', 'Groothandel en distributie', 'Detailhandel', 'Horeca en voeding', 'Transport en logistiek', 'Zakelijke diensten', 'IT en software', 'Zorg en welzijn', 'Groen en landbouw', 'Automotive', 'Andere sector'] },
  { id: 'regio', vraag: 'In welke regio’s zoek je?', max: 11, opties: ['West-Vlaanderen', 'Oost-Vlaanderen', 'Antwerpen', 'Limburg', 'Vlaams-Brabant', 'Brussel', 'Waals-Brabant', 'Henegouwen', 'Namen', 'Luik', 'Luxemburg'] },
  { id: 'omzet', vraag: 'Welke omzet past bij je?', opties: ['Tot €500.000', '€500.000 tot €1 miljoen', '€1 tot €2,5 miljoen', '€2,5 tot €5 miljoen', 'Meer dan €5 miljoen'] },
  { id: 'team', vraag: 'Hoeveel medewerkers?', opties: ['1 tot 5', '6 tot 10', '11 tot 25', '26 tot 50', 'Meer dan 50'] },
  { id: 'klanten', vraag: 'Welke klanten heeft het bedrijf?', opties: ['Bedrijven (B2B)', 'Particulieren (B2C)', 'Beide zijn goed'] },
];
