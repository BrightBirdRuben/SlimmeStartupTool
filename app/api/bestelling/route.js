import { randomBytes } from 'crypto';
import { route, ok, fout, site } from '@/lib/api';
import { sql } from '@/lib/db';
import { teVeelPogingen } from '@/lib/auth';
import { mailBestellingIntern, mailBestellingKlant, mailKlaar } from '@/lib/mail';
import { TEST, betaalwijze, startBetaling } from '@/lib/bestelling';
import { PRIJS, VERKOPER } from '@/lib/bedrijf';

const kort = (x, n) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
// Belgisch btw-nummer: tien cijfers, waarvan de laatste twee het controlegetal zijn.
function btwNummer(x) {
  const c = String(x ?? '').toUpperCase().replace(/[^0-9]/g, '').padStart(10, '0');
  return c.length === 10 && /^[01]/.test(c) && 97 - (Number(c.slice(0, 8)) % 97) === Number(c.slice(8)) ? `BE${c.slice(0, 4)}.${c.slice(4, 7)}.${c.slice(7)}` : null;
}
export const POST = route(null, async (d) => {
  if (d.website) return fout('Bestellen is niet gelukt.');
  const zakelijk = d.soort === 'onderneming';
  const b = { email: kort(d.email, 200).toLowerCase(), voornaam: kort(d.voornaam, 60), naam: kort(d.naam, 80), straat: kort(d.straat, 120), postcode: kort(d.postcode, 4), gemeente: kort(d.gemeente, 80), bedrijf: zakelijk ? kort(d.bedrijf, 120) : null, btw: zakelijk ? btwNummer(d.btw) : null };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) return fout('Vul een geldig e-mailadres in.');
  if (!b.voornaam || !b.naam || !b.straat || !b.gemeente) return fout('Vul je naam en adres volledig in.');
  if (!/^[1-9]\d{3}$/.test(b.postcode)) return fout('Vul een Belgische postcode in. Woon je in een ander land? Mail ons.');
  if (zakelijk && !b.bedrijf) return fout('Vul de naam van je onderneming in.');
  if (zakelijk && !b.btw) return fout('Dit is geen geldig Belgisch btw-nummer. Controleer de cijfers.');
  if (d.voorwaarden !== true || (!zakelijk && d.meteen !== true)) return fout('Vink de voorwaarden aan om te bestellen.');
  if (!mailKlaar()) return fout(`Bestellen lukt nu niet. Mail naar ${VERKOPER.email}.`, 503);
  const p = await teVeelPogingen('bestel:' + b.email);
  if (p.geblokkeerd) return fout('Te veel pogingen. Wacht een kwartier en probeer opnieuw.', 429);
  await p.tel();
  const via = await betaalwijze(), nr = `${via === 'test' ? TEST : 'SS-'}${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${randomBytes(3).toString('hex').toUpperCase()}`;
  const [r] = await sql('insert into bestellingen (nr,email,voornaam,naam,straat,postcode,gemeente,bedrijf,btw,bedrag,afstand_op) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, case when $11 then now() end) returning *', [nr, b.email, b.voornaam, b.naam, b.straat, b.postcode, b.gemeente, b.bedrijf, b.btw, PRIJS.cent, !zakelijk]);
  const s = await site();
  if (via) {
    try { return ok({ naar: await startBetaling(r, s) }); } catch (e) { console.error(e.message); return fout('De betaling kon niet starten. Probeer het over enkele minuten opnieuw.', 502); }
  }
  if (!(await mailBestellingIntern(r, s, false))) { await sql('delete from bestellingen where id=$1', [r.id]); return fout(`Je bestelling kon niet vertrekken. Mail naar ${VERKOPER.email}.`, 502); }
  await mailBestellingKlant(r, s);
  return ok({ naar: `/bestelling/${r.id}` });
});
