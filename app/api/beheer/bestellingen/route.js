import { isBeheer } from '@/lib/auth';
import { sql } from '@/lib/db';
import { exclBtw } from '@/lib/bedrijf';
// Bestellingen voor de boekhouder. Tekst van klanten krijgt een apostrof als Excel ze als formule zou lezen.
const cel = (x) => { const s = String(x ?? ''); return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`; };
const geld = (c) => (c / 100).toFixed(2).replace('.', ',');
export async function GET() {
  if (!(await isBeheer())) return new Response('Meld je eerst aan als beheerder.', { status: 401 });
  const D = (k) => `(${k} at time zone 'Europe/Brussels')::date::text as ${k}`;
  const r = await sql(`select *, ${['aangemaakt', 'betaald_op', 'factuur_op', 'herroepen_op', 'terugbetaald_op', 'eerste_download', 'afgewezen_op'].map(D).join(', ')} from bestellingen where nr not like 'TEST-%' order by bestellingen.aangemaakt, nr`);
  const uit = [['Bestelnummer', 'Besteld', 'Status', 'Betaald', 'Voornaam', 'Naam', 'E-mail', 'Onderneming', 'Btw-nummer', 'Straat', 'Postcode', 'Gemeente', 'Excl. btw', 'Btw', 'Incl. btw', 'Factuur gemaakt', 'Herroepen', 'Terugbetaald', 'Mollie', 'Eerste download', 'Herroeping afgewezen'],
    ...r.map((b) => [b.nr, b.aangemaakt, b.status, b.betaald_op, b.voornaam, b.naam, b.email, b.bedrijf, b.btw, b.straat, b.postcode, b.gemeente, geld(exclBtw(b.bedrag)), geld(b.bedrag - exclBtw(b.bedrag)), geld(b.bedrag), b.factuur_op, b.herroepen_op, b.terugbetaald_op, b.mollie_id, b.eerste_download, b.afgewezen_op])];
  return new Response('\ufeff' + uit.map((x) => x.map(cel).join(';')).join('\r\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="bestellingen.csv"', 'Cache-Control': 'no-store' } });
}
