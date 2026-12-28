import { DD } from './dd';
import { TVLAGGEN } from './vlaggen';
// Het 90-dagenplan. dag = uiterste dag, dag 1 is de startdatum. als = alleen tonen bij deze situatie.
export const PERIODES = [
  { id: 'voor', naam: 'Voor de start', kort: 'Voor', van: -13, tot: 0, doel: 'Alles staat klaar zodat je op dag 1 kunt werken.' },
  { id: 'dag1', naam: 'Dag 1', kort: 'Dag 1', van: 1, tot: 1, doel: 'Iedereen hoort het nieuws van jou en de deuren gaan gewoon open.' },
  { id: 'w1', naam: 'Week 1 en 2: kennismaken en observeren', kort: 'Week 1-2', van: 2, tot: 14, doel: 'Je luistert, je kijkt en je verandert nog niets groots.' },
  { id: 'w3', naam: 'Week 3 en 4: je team aan het stuur', kort: 'Week 3-4', van: 15, tot: 28, doel: 'Elk domein heeft een verantwoordelijke.' },
  { id: 'w5', naam: 'Week 5 en 6: grip op cash', kort: 'Week 5-6', van: 29, tot: 42, doel: 'Je weet wat er de volgende 13 weken binnenkomt en buitengaat.' },
  { id: 'w7', naam: 'Week 7 en 8: aanbod en prijzen', kort: 'Week 7-8', van: 43, tot: 56, doel: 'Je weet waar je geld verdient en waar niet.' },
  { id: 'w9', naam: 'Week 9 en 10: processen op papier', kort: 'Week 9-10', van: 57, tot: 70, doel: 'Het werk loopt door, ook als er iemand uitvalt.' },
  { id: 'w11', naam: 'Week 11 en 12: je verkoopmotor', kort: 'Week 11-12', van: 71, tot: 84, doel: 'Je weet waar je volgende klanten vandaan komen.' },
  { id: 'slot', naam: 'Dag 85 tot 90: terugkijken en vooruitkijken', kort: 'Dag 85-90', van: 85, tot: 90, doel: 'Je sluit af en kiest je doelen voor het jaar.' },
];
export const MIJLPALEN = [[30, 'Ik ken mijn mensen, mijn grootste klanten en mijn cashpositie.'], [60, 'Elk domein heeft een verantwoordelijke en ik stuur op marge.'], [90, 'Het bedrijf loopt stabiel en ik heb een plan voor het jaar.']];
export const VRAGEN = [
  { id: 'vorm', vraag: 'Wat koop je?', opties: { aandelen: 'De aandelen', handelsfonds: 'Het handelsfonds' } },
  { id: 'team', vraag: 'Heeft het bedrijf personeel?', opties: { ja: 'Ja', nee: 'Nee' } },
  { id: 'sales', vraag: 'Zijn er verkopers in dienst?', opties: { ja: 'Ja', nee: 'Nee' } },
  { id: 'verkoper', vraag: 'Blijft de verkoper nog aan boord?', opties: { ja: 'Ja', nee: 'Nee' } },
];
export const WIE = { ik: 'Ik', verkoper: 'Verkoper', team: 'Medewerker', boekhouder: 'Boekhouder', jurist: 'Jurist', bank: 'Bank', ander: 'Iemand anders' };
export const PSTATUS = { te_doen: 'Te doen', bezig: 'Bezig', klaar: 'Klaar', nvt: 'N.v.t.' };
const t = (id, periode, dag, titel, hoe, wp, o = {}) => ({ id, periode, dag, titel, hoe, wp, wie: 'ik', ...o });
const TEAM = { team: 'ja' }, SALES = { sales: 'ja' }, HF = { vorm: 'handelsfonds' }, AAND = { vorm: 'aandelen' };
export const TAKEN = [
  t('P01', 'voor', -7, 'Regel bankvolmachten en betaalbevoegdheid', 'Vraag aan de bank wat ze nodig heeft en wanneer de volmacht van de verkoper stopt.', '24.6', { ster: true }),
  t('P02', 'voor', -7, 'Lijst alles op wat op naam van de verkoper staat', 'Denk aan software, domeinnaam, tankkaarten, telefoons, abonnementen en alarm.', '24.6', { wie: 'verkoper' }),
  t('P03', 'voor', -5, 'Zet de verzekeringen op de juiste naam', 'Vraag je makelaar een schriftelijke bevestiging vanaf dag 1.', '24.6'),
  t('P04', 'voor', -5, 'Schrijf je korte toespraak', 'Dank de verkoper, zeg waarom je in dit bedrijf gelooft en wat morgen hetzelfde blijft. Kondig geen veranderingen aan.', '24.5', { als: TEAM }),
  t('P05', 'voor', -5, 'Spreek af wie het nieuws wanneer hoort', 'Eerst de sleutelpersonen, dan het team, daarna klanten, leveranciers en de buitenwereld.', '24.5', { wie: 'verkoper' }),
  t('P06', 'voor', -5, 'Laat nakijken wat je vooraf aan het personeel moet melden', 'Bij een handelsfonds gaan de werknemers meestal mee over. Vraag je jurist wat je wanneer moet melden.', '24.5', { wie: 'jurist', als: { ...TEAM, ...HF } }),
  t('P07', 'voor', -3, 'Regel facturatie en Peppol voor je eigen onderneming', 'Je factureert vanaf dag 1 met een ander ondernemingsnummer. Test een factuur.', '24.6', { wie: 'boekhouder', als: HF }),
  t('P08', 'voor', -3, 'Meld de overdracht van vergunningen', 'Vraag per vergunning of ze mee overgaat en bij wie je dat meldt.', '24.2', { wie: 'jurist', als: HF }),
  t('P09', 'voor', -2, 'Zet de betalingen van de eerste twee weken op een rij', 'Lonen, RSZ, btw, leningen en leveranciers. Kijk of er genoeg cash is.', '24.6', { ster: true }),

  t('P10', 'dag1', 1, 'Vertel het nieuws aan het team', 'Doe dit samen met de verkoper, op één moment, met tijd voor vragen.', '24.5', { ster: true, als: TEAM }),
  t('P11', 'dag1', 1, 'Neem sleutels, codes en wachtwoorden over', 'Wijzig alarmcodes en de wachtwoorden van bank, boekhouding, domeinnaam en website.', '24.6', { wie: 'verkoper' }),
  t('P12', 'dag1', 1, 'Test of je kunt betalen', 'Meld je aan bij de bank en doe een kleine betaling.', '24.6'),
  t('P13', 'dag1', 1, 'Plan twee rustmomenten per dag', 'Twee keer een uur in je agenda om na te denken en te noteren. Je boek noemt dit onmisbaar.', '25.1'),
  t('P14', 'dag1', 1, 'Plan een gesprek met elke medewerker', 'Deel de planning meteen, dan weet iedereen wanneer hij aan de beurt is.', '22.4', { als: TEAM }),

  t('P15', 'w1', 5, 'Bel of bezoek je vijf grootste klanten', 'Ga de eerste keer samen met de verkoper. Vraag wat goed is en wat beter kan.', '25.7', { ster: true }),
  t('P16', 'w1', 7, 'Spreek eerst met de sleutelpersonen', 'Vraag wat ze willen behouden, wat hen stoort en wat ze nodig hebben om te blijven.', '22.4', { ster: true, als: TEAM }),
  t('P17', 'w1', 10, 'Pas het UBO-register aan', 'Dat moet binnen een maand na de wijziging. Vraag een bewijs van de aanpassing.', '24.3', { wie: 'jurist', als: AAND }),
  t('P18', 'w1', 10, 'Controleer de publicatie van de bestuurswissel', 'Kijk in het Belgisch Staatsblad en in de KBO of alles klopt.', '24.3', { wie: 'jurist', als: AAND }),
  t('P19', 'w1', 12, 'Bezoek je belangrijkste leveranciers', 'Vraag naar openstaande punten en bevestig de voorwaarden.', '25.7'),
  t('P20', 'w1', 14, 'Voer de gesprekken met het hele team', 'Luister, noteer en beloof niets. Gebruik de gespreksfiche in je Word-plan.', '22.4', { als: TEAM }),
  t('P21', 'w1', 14, 'Beschrijf hoe vijf kernprocessen vandaag lopen', 'Van aanvraag tot offerte, van bestelling tot levering, van levering tot betaling, inkoop en planning.', '25.1'),
  t('P22', 'w1', 14, 'Noteer drie sterktes en drie knelpunten', 'Wat wil je zeker behouden? Waar loopt het vast?', '25.1'),

  t('P23', 'w3', 17, 'Ruim de werkplek op', 'Kantoor, onthaal, werkplaats en magazijn. Een ordelijk bedrijf straalt vertrouwen uit.', '25.8', { wie: 'team' }),
  t('P24', 'w3', 21, 'Kies per domein een verantwoordelijke', 'Verkoop, uitvoering, inkoop, administratie en personeel. Spreek af wat ze zelf mogen beslissen.', '25.2', { ster: true, als: TEAM }),
  t('P25', 'w3', 21, 'Start een vast weekoverleg', 'Elke week hetzelfde moment, hoogstens een uur: cash, team, klanten, levering en je prioriteiten.', '25.9'),
  t('P26', 'w3', 24, 'Maak per afdeling een doel voor 30, 60 en 90 dagen', 'Eén doel per afdeling is genoeg, als je het kunt meten.', '25.9', { als: TEAM }),
  t('P27', 'w3', 26, 'Orden de digitale mappen en de toegangsrechten', 'Zet contracten op één plaats. Kijk na wie wat mag zien. Laat persoonlijke mailboxen met rust.', '25.8'),
  t('P28', 'w3', 28, 'Bereid je voor op het vertrek van een sleutelpersoon', 'Wie neemt over? Welke kennis zit alleen in één hoofd?', '22.6', { als: TEAM }),
  t('P29', 'w3', 28, 'Kijk terug op je eerste maand', 'Vergelijk met de mijlpaal van dag 30. Schrap wat niet belangrijk blijkt.', '25.9'),

  t('P30', 'w5', 31, 'Maak een kasprognose voor 13 weken', 'Gebruik het Excel-bestand en vul het samen met je boekhouder in.', '25.3', { ster: true, wie: 'boekhouder' }),
  t('P31', 'w5', 35, 'Maak een lijst van openstaande facturen', 'Bel zelf over alles wat langer dan 60 dagen openstaat.', '25.3', { ster: true }),
  t('P32', 'w5', 38, 'Factureer sneller', 'Stuur de factuur op de dag van levering. Vraag een voorschot waar het kan.', '25.3', { wie: 'team' }),
  t('P33', 'w5', 40, 'Onderhandel over termijnen met leveranciers', 'Begin met de drie grootste. Vraag langere termijnen of een korting.', '25.3'),
  t('P34', 'w5', 42, 'Bereken wat 10% minder omzet doet', 'Je boek noemt die daling normaal in het eerste jaar. Weet hoelang je buffer meegaat.', '25.10', { wie: 'boekhouder' }),
  t('P35', 'w5', 42, 'Bespreek een plan om klanten te behouden', 'Welke klanten kochten vooral om de vorige eigenaar? Wie belt hen?', '25.10', { wie: 'verkoper', als: { verkoper: 'ja' } }),

  t('P36', 'w7', 47, 'Bereken de marge per product en per klant', 'Begin met de tien grootste. Je ziet snel waar je geld verliest.', '25.4', { ster: true, wie: 'boekhouder' }),
  t('P37', 'w7', 50, 'Spreek af wie korting mag geven', 'Leg vast tot hoeveel, en wie daarboven beslist.', '25.4'),
  t('P38', 'w7', 52, 'Beloon verkopers op marge', 'Bekijk eerst wat er in hun contract staat en vraag je jurist om advies.', '22.5', { wie: 'jurist', als: SALES }),
  t('P39', 'w7', 54, 'Bepaal je standaardaanbod', 'Waar zeg je voortaan nee tegen? Welke dienst kun je terugkerend maken?', '25.4'),
  t('P40', 'w7', 56, 'Verkoop wat niet bij de kern hoort', 'Vraag eerst aan je bank en je adviseur of het mag. Er kan een pand op rusten.', '25.8'),
  t('P41', 'w7', 56, 'Beslis over je prijzen', 'Een kleine verhoging kan veel doen voor je marge. Kijk eerst na wat je contracten toelaten.', '25.4'),

  t('P42', 'w9', 60, 'Kijk terug op je tweede maand', 'Vergelijk met de mijlpaal van dag 60. Bespreek het met je team en vier wat lukte.', '25.9'),
  t('P43', 'w9', 64, 'Schrijf vijf korte handleidingen', 'Laat de persoon die het werk doet ze schrijven. Eén bladzijde per proces is genoeg.', '25.5', { ster: true, wie: 'team' }),
  t('P44', 'w9', 68, 'Laat een ander de handleiding testen', 'Lukt het zonder uitleg? Dan is ze goed.', '25.5', { wie: 'team', als: TEAM }),
  t('P45', 'w9', 70, 'Maak een lijst van contracten met einddatum', 'Klanten, leveranciers, huur, leasing en verzekeringen. Zet de opzegdata in je agenda.', '25.5'),

  t('P46', 'w11', 74, 'Teken je verkooptrechter', 'Hoeveel contacten, offertes en klanten per maand? Waar haken ze af?', '25.6', { ster: true }),
  t('P47', 'w11', 77, 'Verkoop zelf minstens tien uur per week', 'Zo leer je je klanten kennen. Dat raadt je boek aan voor het hele eerste jaar.', '25.6'),
  t('P48', 'w11', 80, 'Bekijk hoe het bedrijf naar buiten komt', 'Website, reviews, folders en sociale media. Vergelijk met drie concurrenten.', '25.6', { wie: 'team' }),
  t('P49', 'w11', 84, 'Kies een margedoel per maand', 'Volg het elke week op in je weekoverleg.', '25.6'),

  t('P50', 'slot', 86, 'Nodig je team en hun gezin uit', 'Een lunch of barbecue. Laat zien wat er al veranderd is en bedank iedereen.', '25.11', { als: TEAM }),
  t('P51', 'slot', 88, 'Evalueer de 90 dagen', 'Omzet, marge, cash, team en prioriteiten: wat was afgesproken en wat is bereikt?', '25.11', { ster: true }),
  t('P52', 'slot', 90, 'Kies je doelen voor de komende twaalf maanden', 'Hoogstens vier, elk met een cijfer en een datum.', '25.11'),
  t('P53', 'slot', 90, 'Herbekijk waarom je dit bedrijf kocht', 'Kloppen je drijfveren nog? Schrijf op waar je over drie jaar wilt staan.', '25.11'),
];
export const MAXPRIO = 10;
export const POLS = {
  cash: { naam: 'Cash', tip: 'Zet vandaag de betalingen van de komende twee weken op een rij. Bel openstaande klanten zelf. Verwacht je een tekort, bel dan je bank voor je een betaling mist.' },
  team: { naam: 'Team', tip: 'Spreek deze week met wie twijfelt. Vraag wat hij nodig heeft en kom erop terug, ook als het antwoord nee is.' },
  klanten: { naam: 'Klanten', tip: 'Bel vandaag de klant om wie het gaat. Vraag wat er mis is en spreek een eerste stap af.' },
  levering: { naam: 'Levering en kwaliteit', tip: 'Zoek waar het vastloopt en zet er tijdelijk iemand extra op. Verwittig klanten voor ze zelf bellen.' },
};
export const KLEUR = { goed: 'Goed', let: 'Let op', fout: 'Probleem' };
export const TERMIJN = [30, 60, 90];

export const past = (taak, inst) => !taak.als || Object.entries(taak.als).every(([k, v]) => inst[k] === v);
export const klaarmaken = (inst) => TAKEN.filter((x) => past(x, inst));
export function plusDagen(iso, n) { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export const datumVan = (start, dag) => plusDagen(start, dag - 1);
export const dagNu = (start, vandaag) => Math.round((Date.parse(`${vandaag}T12:00:00Z`) - Date.parse(`${start}T12:00:00Z`)) / 864e5) + 1;
export const periodeVan = (dag) => PERIODES.find((p) => dag <= p.tot) || PERIODES[PERIODES.length - 1];
// Problemen die de koper eerder zelf aanduidde om na de overname op te lossen.
export function eigenActies(controles, vlaggen) {
  return [
    ...TVLAGGEN.filter((f) => vlaggen[f.id]?.antwoord === f.rood && ['oplossen', 'aanvaard'].includes(vlaggen[f.id].aanpak)).map((f) => ({ id: f.id, titel: f.naam, bron: 'Rode vlag', hoe: f.dan })),
    ...DD.filter((d) => controles[d.id]?.status === 'probleem' && controles[d.id].gevolg === 'actie').map((d) => ({ id: d.id, titel: d.punt, bron: 'Due diligence', hoe: '' })),
  ];
}
export const af = (r) => r?.status === 'klaar' || r?.status === 'nvt';
const IDS = new Set([...TAKEN.map((x) => x.id), ...TVLAGGEN.map((f) => f.id), ...DD.map((d) => d.id)]);
export const bestaat = (id) => IDS.has(id);
