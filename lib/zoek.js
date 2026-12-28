// Zoektool. NACE-codes: NACE Rev. 2.1, in België NACE-BEL 2025. Nagekeken op 28 december 2026.
const s = (codes, woorden, wie) => ({ codes, woorden, wie });
export const SECTOREN = {
  'Bouw en installatie': s([['43.21', 'Elektrische installatie'], ['43.22', 'Sanitair, verwarming en airco'], ['43.32', 'Schrijnwerk'], ['43.41', 'Dakwerken'], ['43.34', 'Schilderen en glaszetten'], ['43.23', 'Isolatie']], ['installatiebedrijf', 'schrijnwerkerij', 'dakwerken', 'elektriciteitswerken', 'sanitair en verwarming'], 'groothandels in bouwmateriaal en sanitair'),
  'Productie en maakindustrie': s([['25.11', 'Metalen constructies'], ['25.53', 'Metaalbewerking'], ['16.25', 'Houten deuren en ramen'], ['22.26', 'Kunststofproducten'], ['28.99', 'Machines voor specifieke sectoren'], ['31.00', 'Meubelen']], ['metaalconstructie', 'machinebouw', 'maatwerk', 'fabrikant', 'productiebedrijf'], 'leveranciers van machines en grondstoffen'),
  'Groothandel en distributie': s([['46.83', 'Hout, bouwmaterialen en sanitair'], ['46.84', 'IJzerwaren, loodgieterij en verwarming'], ['46.64', 'Machines en toebehoren'], ['46.72', 'Auto-onderdelen'], ['46.90', 'Niet-gespecialiseerde groothandel']], ['groothandel', 'invoerder', 'verdeler', 'distributeur'], 'vertegenwoordigers en transporteurs in de sector'),
  Detailhandel: s([['47.52', 'Bouwmaterialen, verf en ijzerwaren'], ['47.55', 'Meubelen en verlichting'], ['47.71', 'Kleding'], ['47.63', 'Fietsen en sportartikelen'], ['47.76', 'Bloemen, planten en huisdieren']], ['speciaalzaak', 'familiezaak', 'winkel', 'webshop en winkel'], 'leveranciers en de lokale handelsvereniging'),
  'Horeca en voeding': s([['10.71', 'Brood en vers gebak'], ['10.13', 'Vlees- en gevogelteproducten'], ['10.85', 'Bereide maaltijden'], ['56.21', 'Catering van evenementen'], ['56.11', 'Restaurants'], ['46.39', 'Groothandel in voeding']], ['bakkerij', 'traiteur', 'voedingsbedrijf', 'catering', 'ambachtelijk'], 'drankenhandels en leveranciers van keukens'),
  'Transport en logistiek': s([['49.41', 'Goederenvervoer over de weg'], ['49.42', 'Verhuizingen'], ['52.10', 'Opslag'], ['53.20', 'Post en koerier'], ['49.31', 'Personenvervoer']], ['transportbedrijf', 'logistiek', 'koerierdienst', 'verhuisfirma', 'opslag'], 'garages voor vrachtwagens en verladers'),
  'Zakelijke diensten': s([['69.20', 'Boekhouding en fiscaal advies'], ['71.12', 'Ingenieurs en technisch advies'], ['81.21', 'Schoonmaak van gebouwen'], ['73.11', 'Reclamebureaus'], ['80.01', 'Bewaking en beveiliging'], ['77.32', 'Verhuur van bouwmachines']], ['studiebureau', 'schoonmaakbedrijf', 'kantoor', 'verhuurbedrijf', 'dienstverlener'], 'beroepsverenigingen en hun leden'),
  'IT en software': s([['62.10', 'Software maken'], ['62.20', 'IT-advies en IT-beheer'], ['62.90', 'Andere IT-diensten'], ['95.10', 'Herstelling van computers'], ['46.50', 'Groothandel in ICT']], ['softwarebedrijf', 'IT-partner', 'managed services', 'webbureau'], 'softwareleveranciers met een partnernetwerk'),
  'Zorg en welzijn': s([['88.91', 'Kinderopvang'], ['88.10', 'Hulp voor ouderen, zonder verblijf'], ['87.30', 'Woonzorg'], ['47.74', 'Medische en orthopedische winkels'], ['96.22', 'Schoonheidsverzorging'], ['96.21', 'Kappers']], ['thuiszorgwinkel', 'kinderopvang', 'zorgbedrijf', 'praktijk'], 'leveranciers van zorgmateriaal'),
  'Groen en landbouw': s([['81.30', 'Tuinaanleg en groenonderhoud'], ['01.61', 'Loonwerk'], ['46.61', 'Groothandel in landbouwmachines'], ['47.76', 'Bloemen, planten en huisdieren'], ['28.30', 'Landbouwmachines maken']], ['tuinaanleg', 'groenonderhoud', 'loonwerk', 'tuincentrum', 'kwekerij'], 'boomkwekers en verdelers van tuinmachines'),
  Automotive: s([['95.31', 'Onderhoud en herstelling van voertuigen'], ['47.81', 'Verkoop van voertuigen'], ['46.72', 'Groothandel in auto-onderdelen'], ['47.82', 'Winkels voor auto-onderdelen'], ['77.11', 'Verhuur van auto’s']], ['garage', 'carrosserie', 'bandencentrale', 'auto-onderdelen'], 'leveranciers van onderdelen en verzekeraars'),
};
export const POSTCODES = { 'West-Vlaanderen': '8000 tot 8999', 'Oost-Vlaanderen': '9000 tot 9999', Antwerpen: '2000 tot 2999', Limburg: '3500 tot 3999', 'Vlaams-Brabant': '1500 tot 1999 en 3000 tot 3499', Brussel: '1000 tot 1299', 'Waals-Brabant': '1300 tot 1499', Henegouwen: '6000 tot 6599 en 7000 tot 7999', Namen: '5000 tot 5999', Luik: '4000 tot 4999', Luxemburg: '6600 tot 6999' };
export const PLEKKEN = [
  { naam: 'Te koop', uitleg: 'Bekijk ze elke week op hetzelfde moment en zet een melding aan als dat kan.', links: [['Overnamemarkt', 'https://www.overnamemarkt.be', 'Kleinere bedrijven in Vlaanderen en Brussel'], ['Bedrijventekoop', 'https://www.bedrijventekoop.be', 'Heel België. Je kunt er ook zelf een vraag plaatsen'], ['OvernamePro', 'https://www.overnamepro.be', 'Vooral handelszaken, rechtstreeks contact met de overlater']] },
  { naam: 'Zelf bedrijven vinden', uitleg: 'Zo vind je bedrijven die nog niet te koop staan. Daar heb je minder concurrentie.', links: [['KBO, zoeken op activiteit', 'https://kbopub.economie.fgov.be/kbopub/zoekactiviteitform.html?lang=nl', 'Gratis, met NACE-code en gemeente of hoogstens vier postcodes'], ['Companyweb', 'https://www.companyweb.be', 'Betalend, met cijfers en meldingen'], ['LinkedIn', 'https://www.linkedin.com', 'Eigenaars en gemeenschappelijke kennissen']] },
  { naam: 'Een bedrijf nakijken', uitleg: 'Doe dit voor je iemand aanspreekt.', links: [['Balanscentrale', 'https://consult.cbso.nbb.be', 'Gratis jaarrekeningen van de Nationale Bank'], ['Belgisch Staatsblad', 'https://www.ejustice.just.fgov.be/tsv/tsvn.htm', 'Bestuurders, oprichting en wijzigingen'], ['Openthebox', 'https://openthebox.be', 'Wie zit met wie in welk bedrijf?']] },
];
export const TEMPO = {
  t2: { naam: '2 uur per week', doel: { gevonden: 5, aangesproken: 1, gesprek: 0 }, stappen: [['30 min.', 'Bekijk de platformen'], ['45 min.', 'Voeg vijf bedrijven toe aan je longlist'], ['45 min.', 'Spreek één eigenaar of tussenpersoon aan']] },
  t5: { naam: '5 uur per week', doel: { gevonden: 15, aangesproken: 3, gesprek: 1 }, stappen: [['45 min.', 'Bekijk de platformen en bel over één dossier'], ['1,5 uur', 'Voeg vijftien bedrijven toe en scoor ze'], ['1,5 uur', 'Bereid drie contacten voor en leg ze'], ['1,25 uur', 'Voer een gesprek en volg oude contacten op']] },
  t10: { naam: '10 uur of meer', doel: { gevonden: 30, aangesproken: 6, gesprek: 2 }, stappen: [['1 uur', 'Bekijk de platformen en bel overnamekantoren'], ['3 uur', 'Voeg dertig bedrijven toe en scoor ze'], ['3 uur', 'Bereid zes contacten voor en leg ze'], ['3 uur', 'Voer twee gesprekken en volg oude contacten op']] },
};
export const TELLERS = {
  gevonden: { naam: 'Gevonden', hulp: 'Nieuwe bedrijven op je longlist' },
  aangesproken: { naam: 'Aangesproken', hulp: 'Brieven, telefoons en bezoeken' },
  gesprek: { naam: 'Gesprekken', hulp: 'Met een eigenaar of zijn adviseur' },
  shortlist: { naam: 'Op je shortlist', hulp: 'Bedrijven die je verder onderzoekt' },
};
export const leeg = () => ({ gevonden: 0, aangesproken: 0, gesprek: 0, shortlist: 0 });
export function maandag(iso, weken = 0) { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + weken * 7); return d.toISOString().slice(0, 10); }
export const totaal = (weken, van = '') => Object.entries(weken).filter(([w]) => w >= van).reduce((a, [, x]) => { for (const k in a) a[k] += x[k]; return a; }, leeg());

// Waar loopt de zoektocht vast? Gekeken over de laatste acht weken. De grenzen zijn richtwaarden.
export function advies(weken, vandaag, heeftBedrijf) {
  const t = totaal(weken, maandag(vandaag, -7)), recent = totaal(weken, maandag(vandaag, -1)), alles = totaal(weken);
  const niets = (x) => Object.values(x).every((v) => !v);
  if (niets(alles)) return ['open', 'Begin met je eerste week', 'Zet vijf bedrijven op je longlist. Vul daarna hieronder je aantallen in.'];
  if (niets(recent)) return ['rood', 'Je zoektocht staat stil', 'Je noteerde twee weken niets. Plan vandaag een vast moment in je agenda, ook al is het maar een uur.'];
  if (alles.shortlist > 0 && !heeftBedrijf) return ['plan', 'Tijd om dieper te kijken', 'Je hebt een bedrijf op je shortlist. Voeg het toe onder een code en bereken de targetscore.'];
  if (t.gesprek >= 5 && !t.shortlist) return ['plan', 'Je praat veel, maar er past niets', 'Kijk je zoekprofiel na. Vaak is één eis te streng, of zoek je in de verkeerde sector.'];
  if (t.aangesproken >= 10 && t.gesprek < t.aangesproken * 0.1) return ['rood', 'Je krijgt te weinig gesprekken', 'Bel na een week altijd terug. Laat je ook voorstellen door een kennis: dat werkt beter dan een brief.'];
  if (t.gevonden >= 20 && t.aangesproken < t.gevonden * 0.1) return ['rood', 'Je kijkt veel, maar spreekt weinig eigenaars', 'Neem je drie beste namen en leg deze week contact. Achter een scherm vind je geen bedrijf.'];
  if (t.gevonden < 10) return ['plan', 'Je longlist is nog kort', 'Zoek breder: neem een tweede NACE-code of een buurgemeente erbij.'];
  return ['vrij', 'Je zoektocht loopt goed', 'Hou je vaste moment aan en volg elk contact na een week op.'];
}
const klein = (x) => (/^(IT|B2)/.test(x) ? x : x.toLowerCase());
const en = (l) => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} of ${l[l.length - 1]}`);
export function pitch(p) {
  const sec = (p.sector || []).filter((x) => x !== 'Andere sector').map(klein), reg = p.regio || [];
  return `Ik zoek een gezond bedrijf in ${sec.length ? en(sec) : '[sector]'}, in ${reg.length ? en(reg) : '[regio]'}, met ${p.team ? klein(p.team) : '[aantal]'} medewerkers. Ik wil het zelf leiden en verder uitbouwen. Kent u een eigenaar die nadenkt over de toekomst van zijn zaak?`;
}
// Zoekopdrachten voor Google: per sector een paar, met de eerste regio.
export function opdrachten(p) {
  const r = (p.regio || [])[0] || '';
  return (p.sector || []).filter((x) => SECTOREN[x]).flatMap((x) => { const w = SECTOREN[x].woorden; return [`${w[0]} ${r} familiebedrijf "sinds 1985"`, `${w[1]} ${r} zaakvoerder "tweede generatie"`, `${w[2] || w[0]} ${r} "over te nemen"`]; }).map((x) => x.replace(/\s+/g, ' '));
}
