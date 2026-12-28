import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { teVeelPogingen } from '@/lib/auth';
import { vervallen } from '@/lib/bestelling';
import { mailHerroeping } from '@/lib/mail';
import { VERKOPER } from '@/lib/bedrijf';
export const POST = route(null, async (d) => {
  const h = { naam: String(d.naam || '').replace(/\s+/g, ' ').trim().slice(0, 120), email: String(d.email || '').trim().toLowerCase().slice(0, 200), nr: String(d.nr || '').trim().toUpperCase().slice(0, 30) };
  if (!h.naam || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(h.email)) return fout('Vul je naam en het e-mailadres van je bestelling in.');
  const p = await teVeelPogingen('herroepen:' + h.email);
  if (p.geblokkeerd) return fout(`Te veel pogingen. Mail je herroeping naar ${VERKOPER.email}.`, 429);
  await p.tel();
  const [b] = await sql('update bestellingen set herroepen_op=coalesce(herroepen_op, now()) where nr=$1 and email=$2 returning *', [h.nr, h.email]);
  h.gevonden = Boolean(b);
  h.vervallen = b ? vervallen(b) : null;
  const moment = new Date().toLocaleString('nl-BE', { timeZone: 'Europe/Brussels', dateStyle: 'long', timeStyle: 'short' });
  return (await mailHerroeping(h, moment)) ? ok({ moment }) : fout(`De bevestiging kon niet vertrekken. Mail je herroeping naar ${VERKOPER.email}.`, 503);
});
