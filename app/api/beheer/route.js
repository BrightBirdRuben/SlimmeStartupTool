import { route, ok, fout, site } from '@/lib/api';
import { sql } from '@/lib/db';
import { maakLink } from '@/lib/auth';
import { geefToegang, vervallen } from '@/lib/bestelling';
import { mailWelkom } from '@/lib/mail';
import { datum } from '@/lib/toon';

async function nodigUit(g) {
  const s = await site();
  const gemaild = await mailWelkom(g.email, await maakLink(g.id, 7 * 24 * 60, s), s, datum(g.tot));
  // De beheerder krijgt een eigen link, zodat de link in de mail ongebruikt blijft.
  return ok({ gemaild, link: await maakLink(g.id, 7 * 24 * 60, s) });
}
const UUID = /^[0-9a-f-]{36}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const POST = route('beheer', async (d) => {
  const email = String(d.email || '').trim().toLowerCase(), naam = String(d.naam || '').replace(/\s+/g, ' ').trim().slice(0, 140) || null;
  if (d.actie === 'nieuw') {
    const m = Number(d.maanden);
    if (!EMAIL.test(email) || email.length > 200) return fout('Dit is geen geldig e-mailadres.');
    if (!Number.isInteger(m) || m < 1 || m > 36) return fout('Kies 1 tot 36 maanden.');
    const [g] = await sql("insert into gebruikers (email, naam, toegang_tot) values ($1, $3, (current_date + make_interval(months => $2))::date) on conflict (email) do nothing returning id, email, toegang_tot::text as tot", [email, m, naam]);
    return g ? nodigUit(g) : fout('Dit e-mailadres heeft al een account.');
  }
  if (['factuur', 'terugbetaald', 'afgewezen'].includes(d.actie)) {
    if (!UUID.test(String(d.id))) return fout('Deze bestelling bestaat niet.', 404);
    if (d.actie === 'factuur') { await sql("update bestellingen set factuur_op=case when factuur_op is null then now() end where id=$1 and status='betaald'", [d.id]); return ok(); }
    if (d.actie === 'afgewezen') {
      const [b] = await sql('select * from bestellingen where id=$1 and herroepen_op is not null and terugbetaald_op is null', [d.id]);
      if (!b || !vervallen(b)) return fout('Het herroepingsrecht geldt hier nog. Betaal het bedrag terug.');
      await sql('update bestellingen set afgewezen_op=now() where id=$1', [d.id]);
      return ok();
    }
    // Terugbetaald na herroeping: de toegang van die klant stopt in dezelfde stap.
    const r = await sql(`with b as (update bestellingen set terugbetaald_op=now() where id=$1 and status='betaald' and herroepen_op is not null and terugbetaald_op is null returning email),
      g as (update gebruikers set actief=false where email in (select email from b) returning id), s as (delete from sessies where gebruiker_id in (select id from g))
      select 1 from b`, [d.id]);
    return r.length ? ok() : fout('Deze bestelling is niet herroepen of al terugbetaald.');
  }
  if (d.actie === 'wistest') { if (UUID.test(String(d.id))) await sql("delete from bestellingen where id=$1 and nr like 'TEST-%'", [d.id]); return ok(); }
  if (d.actie === 'betaald' || d.actie === 'annuleer') {
    if (!UUID.test(String(d.id))) return fout('Deze bestelling bestaat niet.', 404);
    if (d.actie === 'annuleer') { await sql("update bestellingen set status='geannuleerd' where id=$1 and status='open'", [d.id]); return ok(); }
    const s = await site(), r = await geefToegang(d.id, s);
    if (!r) return fout('Deze bestelling is al betaald.');
    return ok({ gemaild: r.gemaild, email: r.b.email, link: await maakLink(r.b.klant_id, 7 * 24 * 60, s) });
  }
  const id = String(d.id || '');
  const [g] = UUID.test(id) ? await sql('select id, email, actief, toegang_tot::text as tot from gebruikers where id=$1', [id]) : [];
  if (!g) return fout('Deze klant bestaat niet.', 404);
  if (d.actie === 'link') return g.actief ? nodigUit(g) : fout('Deze klant is geblokkeerd. Deblokkeer eerst.');
  if (d.actie === 'email') {
    if (!EMAIL.test(email) || email.length > 200) return fout('Dit is geen geldig e-mailadres.');
    if ((await sql('select 1 from gebruikers where email=$1 and id<>$2', [email, id])).length) return fout('Dit e-mailadres heeft al een account.');
    if (email === g.email) { await sql('update gebruikers set naam=$2 where id=$1', [id, naam]); return ok(); }
    // Oude links en sessies vervallen, zodat alleen het nieuwe adres nog toegang geeft.
    await sql('delete from uitnodigingen where gebruiker_id=$1', [id]);
    await sql('delete from sessies where gebruiker_id=$1', [id]);
    await sql('update gebruikers set email=$2, naam=$3 where id=$1', [id, email, naam]);
    return ok();
  }
  if (d.actie === 'actief') { await sql('update gebruikers set actief = not actief where id=$1', [id]); return ok(); }
  if (d.actie === 'verleng') { await sql("update gebruikers set toegang_tot = (greatest(toegang_tot, current_date) + interval '12 months')::date where id=$1", [id]); return ok(); }
  if (d.actie === 'verwijder') { await sql('delete from gebruikers where id=$1', [id]); return ok(); }
  return fout('Deze actie bestaat niet.');
});
