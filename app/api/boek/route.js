import { route, ok, fout, site } from '@/lib/api';
import { sql } from '@/lib/db';
import { hash, nieuwToken, teVeelPogingen } from '@/lib/auth';
import { mailBoek, mailKlaar } from '@/lib/mail';
import { VERKOPER } from '@/lib/bedrijf';
import { VLAGGEN, VRAGEN, rapport } from '@/lib/scan';

export const POST = route(null, async (d) => {
  if (d.website) return ok(); // onzichtbaar veld, alleen robots vullen het in
  const email = String(d.email || '').trim().toLowerCase(), voornaam = String(d.voornaam || '').trim();
  if (!/^[\p{L}\p{M} .'’-]{1,60}$/u.test(voornaam)) return fout('Vul je voornaam in.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return fout('Vul een geldig e-mailadres in.');
  if (!mailKlaar()) return fout(`De mail werkt nu niet. Stuur je vraag naar ${VERKOPER.email}.`, 503);
  const p = await teVeelPogingen('boek:' + email);
  if (p.geblokkeerd) return fout('Te veel aanvragen. Wacht een kwartier en probeer opnieuw.', 429);
  await p.tel();
  let r = null;
  if (d.scan) {
    const s = d.scan.scores || {}, v = d.scan.vlaggen || {};
    if (!VRAGEN.every((q) => [0, 1, 2].includes(s[q.id])) || !VLAGGEN.every((k) => ['Ja', 'Nee', 'nvt'].includes(v[k.id]))) return fout('Beantwoord eerst alle vragen van de scan.');
    r = rapport(s, v);
  }
  const t = nieuwToken(), nb = d.nieuwsbrief === true;
  await sql('delete from boekaanvragen where verloopt < now()');
  await sql("insert into boekaanvragen (token_hash, email, voornaam, nieuwsbrief, verloopt) values ($1,$2,$3,$4, now() + interval '30 days')", [hash(t), email, voornaam, nb]);
  if (!(await mailBoek(email, voornaam, `${await site()}/boek/${t}`, nb, r))) return fout(`De mail kon niet vertrekken. Probeer later opnieuw of mail ${VERKOPER.email}.`, 502);
  return ok();
});
