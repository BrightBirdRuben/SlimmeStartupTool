// Het voorstel aan de verkoper, als Word-bestand gemaakt in de browser.
// Hier komt nooit in: maximumprijs, waardeberekening, bank, PMV, winwinlening of eigen middelen van de koper.
import { BASIS, geld, komma, verkoper, lening, bullet } from './deal';
export function inhoud(b) {
  const d = b.d, v = verkoper(b), aand = d.vorm === 'aandelen', jr = (n) => `${n} jaar`;
  const betaling = [['Bij de closing', geld(v.closing), 'Volledig betaald bij de overdracht']];
  if (v.vendor) betaling.push(['Verkoperslening', geld(v.vendor), `Terugbetaald over ${jr(d.vJaren)}, met ${komma(d.vRente, 2)}% rente per jaar`]);
  if (v.earn) betaling.push(['Earn-out', `tot ${geld(v.earn)}`, `In ${d.schijven === 1 ? 'één schijf' : `${d.schijven} jaarlijkse schijven`}, afhankelijk van: ${BASIS[d.basis].naam.toLowerCase().replace('ebitda', 'EBITDA').replace('ebit', 'EBIT')}`]);
  const l = v.vendor ? (d.vAfl === 'gelijk' ? lening(v.vendor, d.vRente, d.vJaren) : bullet(v.vendor, d.vRente, d.vJaren)) : [];
  const kalender = [['Closing', geld(v.closing), v.earn ? geld(0) : null]];
  for (let j = 0; j < v.laatste; j++) kalender.push([`Na jaar ${j + 1}`, geld(l[j] ? l[j][0] + l[j][1] : 0), v.earn ? (j < d.schijven ? `tot ${geld(v.earn / d.schijven)}` : geld(0)) : null]);
  const delen = [];
  if (v.vendor) delen.push(['De verkoperslening', [
    `U laat ${geld(v.vendor)} van de prijs als lening staan, dat is ${komma(d.vendor)}% van de prijs.`,
    d.vAfl === 'gelijk' ? 'Ik betaal rente en kapitaal terug in gelijke maandelijkse bedragen.' : `Ik betaal elk jaar rente. Het volledige kapitaal volgt op het einde van jaar ${d.vJaren}.`,
    `Over de hele looptijd ontvangt u ongeveer ${geld(v.rente)} rente.`,
    'De lening komt na de bank. De bank kan vragen dat de terugbetaling later start.',
    'Te bespreken: uw zekerheden, inzage in de cijfers en wat er gebeurt als ik het bedrijf doorverkoop.']]);
  if (v.earn) delen.push(['De earn-out', [
    `Een deel van de prijs, tot ${geld(v.earn)}, hangt af van het resultaat. Dat is ${komma(d.earnPct)}% van de totale prijs.`,
    `Maatstaf: ${BASIS[d.basis].naam}. ${BASIS[d.basis].trap ? 'Doel per jaar: [bedrag of percentage].' : 'Voorwaarde per jaar: [omschrijf precies wat blijven betekent].'}`,
    BASIS[d.basis].trap ? 'Vanaf 80% van het doel ontvangt u de helft van de schijf, vanaf 100% de volledige schijf.' : 'Is de voorwaarde op het einde van het jaar vervuld, dan ontvangt u de volledige schijf.',
    `Uitbetaling: ${d.schijven === 1 ? 'één keer, na het eerste jaar' : `${d.schijven} keer, telkens na afloop van een jaar`}, ten laatste [aantal] dagen na de goedkeuring van de cijfers.`,
    'U krijgt inzage in de cijfers waarop de berekening steunt.']]);
  delen.push(['De overgang', [d.blijft === 0 ? 'U hoeft na de closing niet actief te blijven. We spreken wel een korte overdracht af van [aantal] weken.' : `U blijft nog ${d.blijft === 1 ? 'één jaar' : 'twee jaar'} aan boord om klanten, kennis en contacten over te dragen. Uw rol, tijd en vergoeding leggen we apart vast.`, 'We maken samen een plan voor het gesprek met personeel, klanten en leveranciers.']]);
  delen.push(['Voorwaarden', ['Een onderzoek van de cijfers, contracten en vergunningen (due diligence) zonder belangrijke verrassingen.', 'Het verkrijgen van de financiering.', aand ? 'De overdracht van [100]% van de aandelen, met de gebruikelijke garanties.' : 'De overdracht van het handelsfonds, met de nodige fiscale en sociale attesten.', 'Een overeenkomst die beide partijen laten nakijken door hun adviseur.']]);
  return { titel: 'Voorstel voor de overname', prijs: geld(b.prijs), zeker: v.earn ? `Daarvan ligt ${geld(v.zeker)} vast. Tot ${geld(v.earn)} hangt af van het resultaat na de overname.` : '', vorm: aand ? 'de aandelen van [naam vennootschap]' : 'het handelsfonds van [naam onderneming]',
    prijsuitleg: aand ? 'Dit is de prijs voor de aandelen. De financiële schulden en de cash blijven in de vennootschap en zijn in deze prijs verrekend.' : 'Dit is de prijs voor het handelsfonds. De schulden en de cash blijven bij u, tenzij we iets anders afspreken.',
    betaling, kalender, delen, slot: 'Dit voorstel is een basis voor gesprek. Het is niet bindend: we zijn pas gebonden als we allebei een overeenkomst ondertekenen. Het voorstel geldt tot [datum].' };
}
export async function maakWord(b) {
  const D = await import('docx'), t = inhoud(b), { Paragraph: P, TextRun: T, Table, TableRow, TableCell } = D;
  const p = (x, o = {}) => new P({ spacing: { after: 140, line: 288 }, ...o, children: x.split(/(\[[^\]]+\])/).filter(Boolean).map((s) => new T({ text: s, highlight: s[0] === '[' ? 'yellow' : undefined, bold: o.vet, size: o.maat })) });
  const h = (x) => new P({ heading: D.HeadingLevel.HEADING_1, children: [new T(x)] });
  const rand = { style: D.BorderStyle.SINGLE, size: 4, color: 'C4DEDC' }, geen = { style: D.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const tabel = (kop, rijen, br) => new Table({ width: { size: 9070, type: D.WidthType.DXA }, columnWidths: br, rows: [kop, ...rijen].map((r, i) => new TableRow({ tableHeader: i === 0, cantSplit: true, children: r.map((c, k) => new TableCell({ width: { size: br[k], type: D.WidthType.DXA }, margins: { top: 90, bottom: 90, left: 120, right: 120 }, borders: { top: rand, bottom: rand, left: geen, right: geen }, shading: i ? undefined : { type: D.ShadingType.CLEAR, fill: '123C3E', color: 'auto' }, children: [new P({ keepNext: i < rijen.length, alignment: /^(tot )?€/.test(c) ? D.AlignmentType.RIGHT : undefined, children: [new T({ text: c, bold: !i || k === 0, color: i ? undefined : 'FFFFFF' })] })] })) })) });
  const kids = [new P({ heading: D.HeadingLevel.TITLE, children: [new T(t.titel)] }), p('Aan [naam verkoper], van [jouw naam], op [datum]'),
    p(`Bedankt voor het open gesprek over uw bedrijf. Ik wil het graag overnemen en voortzetten. Hieronder leest u hoe ik dat zie, zodat we het samen kunnen bespreken.`),
    h('De prijs'), p(`Ik stel een prijs ${t.zeker ? 'tot' : 'van'} ${t.prijs} voor, voor ${t.vorm}.`, { vet: true }), ...(t.zeker ? [p(t.zeker)] : []), p(t.prijsuitleg), p('Hoe ik tot dit bedrag kom: [licht je berekening kort toe, met de documenten waarop je steunt].'),
    h('Hoe u betaald wordt'), tabel(['Deel', 'Bedrag', 'Wanneer'], t.betaling, [2300, 1970, 4800])];
  if (t.kalender.length > 1) { const eo = t.kalender[0][2] !== null; kids.push(h('Wat u wanneer ontvangt'), tabel(['Moment', 'Vast deel', ...(eo ? ['Earn-out'] : [])], t.kalender.map((r) => r.filter((x) => x !== null)), eo ? [3070, 3000, 3000] : [4570, 4500]), p('Het vaste deel is de betaling bij de closing en daarna de verkoperslening, met rente. Bedragen vóór belasting.', { spacing: { before: 100, after: 140 } })); }
  for (const [k, r] of t.delen) kids.push(h(k), ...r.map((x) => p(x, { numbering: { reference: 'punt', level: 0 }, spacing: { after: 80, line: 276 } })));
  kids.push(h('Tot slot'), p(t.slot), p('Ik hoor graag wat u hiervan vindt.'), p('[jouw naam]'), p('[telefoon en e-mail]'));
  const F = 'Calibri', kop = (size, before, after, color) => ({ run: { font: F, size, bold: true, color }, paragraph: { spacing: { before, after }, keepNext: true } });
  const doc = new D.Document({ creator: '', title: t.titel, styles: { default: { document: { run: { font: F, size: 22, color: '123C3E' } }, title: kop(44, 0, 160, '123C3E'), heading1: kop(28, 320, 120, '17807A') } },
    numbering: { config: [{ reference: 'punt', levels: [{ level: 0, format: D.LevelFormat.BULLET, text: '•', alignment: D.AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 280 } } } }] }] },
    sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1300, bottom: 1200, left: 1418, right: 1418 } } }, footers: { default: new D.Footer({ children: [new P({ alignment: D.AlignmentType.CENTER, children: [new T({ children: ['Vertrouwelijk en niet bindend, bladzijde ', D.PageNumber.CURRENT], size: 17 })] })] }) }, children: kids }] });
  return D.Packer.toBlob(doc);
}
