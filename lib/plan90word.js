// Het persoonlijke 90-dagenplan in Word, gemaakt in de browser. Hierin komen namen en notities, die niet online staan.
import { MIJLPALEN, PERIODES, POLS, WIE, af, datumVan } from './plan90';
import { datum } from './toon';
export async function maakPlan({ code, start, taken, acties, rec }) {
  const D = await import('docx'), F = 'Calibri', B = 9640, { Paragraph: P, TextRun: T, Table, TableRow, TableCell } = D;
  const rand = { style: D.BorderStyle.SINGLE, size: 4, color: 'B5D8D5' }, randen = { top: rand, bottom: rand, left: rand, right: rand };
  const p = (t, o = {}) => new P({ spacing: { after: 130, line: 276 }, ...o, children: [new T({ text: t, bold: o.vet })] });
  const h1 = (t, nieuw) => new P({ heading: D.HeadingLevel.HEADING_1, pageBreakBefore: nieuw, children: [new T(t)] }), h2 = (t) => new P({ heading: D.HeadingLevel.HEADING_2, children: [new T(t)] });
  const tabel = (br, kop, rijen, hoogte, eersteVet = true) => { const som = br.reduce((a, x) => a + x, 0), w = br.map((x) => Math.round(x / som * B)); w[w.length - 1] += B - w.reduce((a, x) => a + x, 0);
    return new Table({ width: { size: B, type: D.WidthType.DXA }, columnWidths: w, rows: [...(kop ? [kop] : []), ...rijen].map((r, i) => { const k = kop && i === 0; return new TableRow({ tableHeader: Boolean(k), cantSplit: true, height: k || !hoogte ? undefined : { value: hoogte, rule: D.HeightRule.ATLEAST }, children: r.map((c, j) => new TableCell({ width: { size: w[j], type: D.WidthType.DXA }, borders: randen, verticalAlign: D.VerticalAlign.CENTER, margins: { top: 60, bottom: 60, left: 90, right: 90 }, shading: k ? { type: D.ShadingType.CLEAR, fill: '123C3E', color: 'auto' } : j === 0 && eersteVet ? { type: D.ShadingType.CLEAR, fill: 'E4F8F6', color: 'auto' } : undefined, children: [new P({ children: [new T({ text: c, size: 20, bold: k || (j === 0 && eersteVet), color: k ? 'FFFFFF' : undefined })] })] })) }); }) }); };
  const leeg = (n, k, eerst = () => '') => Array.from({ length: n }, (_, i) => [eerst(i), ...Array(k - 1).fill('')]);
  const vak = (id) => (rec[id]?.status === 'klaar' ? '☒' : '☐'), nvt = (x) => rec[x.id]?.status === 'nvt';
  const wie = (x) => WIE[rec[x.id]?.wie || x.wie || 'ik'], dagVan = (x) => rec[x.id]?.tegen || x.dag || 60;
  const alles = [...taken, ...acties].filter((x) => !nvt(x)), prio = alles.filter((x) => rec[x.id]?.prio).sort((a, b) => dagVan(a) - dagVan(b));
  const kids = [new P({ heading: D.HeadingLevel.TITLE, children: [new T('Mijn 90-dagenplan')] }),
    p('Dit is je werkdocument. Schrijf hier namen, afspraken en notities. In de online tool hou je bij wat klaar is. Bewaar dit document in de map 04_Eerste_90_dagen.'),
    tabel([2.4, 5], null, [['Bedrijf', `${code}, naam: `], ['Dag 1', datum(start)], ...MIJLPALEN.map(([d, x]) => [`Dag ${d}, ${datum(datumVan(start, d))}`, x])], 440),
    h2('Mijn prioriteiten'), p('Tien is genoeg. Werk ze af voor je nieuwe toevoegt.'),
    tabel([.5, 5, 1.6, 1.7, .8], ['Nr.', 'Prioriteit', 'Wie', 'Tegen', 'Klaar'], [...prio.map((x, i) => [`${i + 1}`, x.titel, wie(x), datum(datumVan(start, dagVan(x))), vak(x.id)]), ...leeg(Math.max(0, 10 - prio.length), 5, (i) => `${prio.length + i + 1}`)], 420),
    h1('Mijn plan, stap voor stap', true)];
  for (const per of PERIODES) { const r = taken.filter((x) => x.periode === per.id && !nvt(x)); if (!r.length) continue;
    kids.push(h2(per.naam), p(per.doel, { keepNext: true }), tabel([4.2, 1.4, 1.5, 2.6, .7], ['Actie', 'Wie', 'Tegen', 'Naam of notitie', 'Klaar'], r.map((x) => [x.titel, wie(x), datum(datumVan(start, x.dag)), '', vak(x.id)]), 480, false)); }
  kids.push(h2('Uit je due diligence en rode vlaggen'), p('Problemen die je na de overname wilde oplossen. Vul aan met wat je zelf nog ontdekt.', { keepNext: true }),
    tabel([.8, 4.2, 1.4, 1.5, 1.9, .7], ['Nr.', 'Actie', 'Wie', 'Tegen', 'Notitie', 'Klaar'], [...acties.filter((x) => !nvt(x)).map((x) => [x.id, x.titel, wie(x), datum(datumVan(start, dagVan(x))), '', vak(x.id)]), ...leeg(4, 6)], 480));
  kids.push(h1('Doelen per afdeling', true), p('Eén doel per vak is genoeg, als je het kunt meten. Bespreek het met de verantwoordelijke.'),
    tabel([1.8, 2, 2, 2, 2], ['Afdeling', 'Verantwoordelijke', 'Na 30 dagen', 'Na 60 dagen', 'Na 90 dagen'], ['Verkoop', 'Uitvoering of productie', 'Inkoop en voorraad', 'Administratie en cijfers', 'Personeel', 'Andere:'].map((x) => [x, '', '', '', '']), 1000));
  if (taken.some((x) => x.id === 'P14')) kids.push(h1('Gesprekken met het team', true), p('Plan eerst iedereen in. Vul daarna per persoon een fiche in.'),
    tabel([2.6, 2, 1.6, 2.2, 1.2], ['Naam', 'Functie', 'Datum', 'Mijn actie na het gesprek', 'Gedaan'], leeg(9, 5), 430),
    h1('Gespreksfiche', true), p('Kopieer deze bladzijde per medewerker. Schrijf alleen op wat je nodig hebt voor het werk, niets over gezondheid of privéleven. Bewaar de fiches afgeschermd.'),
    tabel([3.2, 6], null, [['Naam en functie', ''], ['Hoelang werk je hier, en wat doe je precies?', ''], ['Wat loopt hier goed en moet zeker blijven?', ''], ['Wat kost je onnodig tijd?', ''], ['Wat zou jij als eerste aanpakken?', ''], ['Met welke klanten of leveranciers heb je contact?', ''], ['Wat weet of kun jij dat niemand anders kan?', ''], ['Wat heb je van mij nodig?', ''], ['Wat spreken we af?', '']], 1080));
  kids.push(h1('Klanten en leveranciers bezoeken', true), p('Ga bij de grootste klanten de eerste keer samen met de vorige eigenaar.'),
    tabel([2.4, 1.2, 2.1, 2.1, 1.9], ['Klant of leverancier', 'Datum', 'Wat is goed?', 'Wat kan beter?', 'Afspraak'], leeg(12, 5), 860));
  kids.push(h1('Weekoverleg', true), p('Kopieer deze bladzijde per week. Hoogstens een uur, altijd op hetzelfde moment. Zet daarna de kleuren in de online tool.'),
    tabel([2.2, 1.6, 5.6], ['Onderwerp', 'Goed, let op of probleem', 'Wat is er en wat doen we?'], Object.values(POLS).map((x) => [x.naam, '', '']), 900), h2('Acties voor deze week'), tabel([5.4, 2, 1.2, .8], ['Actie', 'Wie', 'Tegen', 'Klaar'], leeg(7, 4), 470, false));
  kids.push(h1('Evaluatie na 90 dagen', true), tabel([1.9, 2, 2, 3.4], ['Doel', 'Afgesproken', 'Bereikt', 'Wat leerde ik?'], ['Omzet', 'Marge', 'Cash', 'Team', 'Prioriteiten'].map((x) => [x, '', '', '']), 760),
    h2('Mijn doelen voor de komende twaalf maanden'), tabel([.5, 5, 2.2, 1.7], ['Nr.', 'Doel', 'Cijfer', 'Tegen'], leeg(4, 4, (i) => `${i + 1}`), 520), h2('Waar wil ik over drie jaar staan?'), tabel([1], null, [['']], 1700, false));
  const kop = (size, before, after, color) => ({ run: { font: F, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true } });
  const doc = new D.Document({ creator: 'Slimme Startup, Master M&A', title: 'Mijn 90-dagenplan', styles: { default: { document: { run: { font: F, size: 22, color: '123C3E' } }, title: kop(48, 0, 160, '123C3E'), heading1: kop(34, 0, 140, '17807A'), heading2: kop(26, 280, 110, '123C3E') } },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1050, bottom: 1000, left: 1133, right: 1133 } } }, footers: { default: new D.Footer({ children: [new P({ children: [new T({ children: ['Slimme Startup door Overname, 90-dagenplan. Vertrouwelijk na invullen. Blad ', D.PageNumber.CURRENT], size: 17 })] })] }) }, children: kids }] });
  return D.Packer.toBlob(doc);
}
const tekst = (s) => s.replace(/([\\;,])/g, '\\$1');
export function maakAgenda({ code, start, taken, acties, rec }) {
  const nu = new Date().toISOString().replace(/[-:]|\.\d+/g, ''), dag = (iso) => iso.replace(/-/g, '');
  const ev = (id, iso, titel, extra = []) => ['BEGIN:VEVENT', `UID:${code}-${id}-90dagen@slimmestartup.be`, `DTSTAMP:${nu}`, `DTSTART;VALUE=DATE:${dag(iso)}`, `SUMMARY:${tekst(titel)}`, ...extra, 'TRANSP:TRANSPARENT', 'END:VEVENT'];
  const prio = [...taken, ...acties].filter((x) => rec[x.id]?.prio && !af(rec[x.id]));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Slimme Startup//90 dagen//NL', ...prio.flatMap((x) => ev(x.id, datumVan(start, rec[x.id]?.tegen || x.dag || 60), `${code}: ${x.titel}`)),
    ...MIJLPALEN.flatMap(([d, x]) => ev(`M${d}`, datumVan(start, d), `${code}: dag ${d}, ${x}`)), ...ev('week', datumVan(start, 7), `${code}: weekoverleg en weekpols`, ['RRULE:FREQ=WEEKLY;COUNT=13']), 'END:VCALENDAR'].map((r) => { let s = r, uit = ''; while (new TextEncoder().encode(s).length > 73) { uit += `${s.slice(0, 60)}\r\n `; s = s.slice(60); } return uit + s; }).join('\r\n') + '\r\n';
}
