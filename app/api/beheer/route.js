import { headers } from 'next/headers';
import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { hash, nieuwToken } from '@/lib/auth';

async function link(id) {
  const t = nieuwToken();
  await sql('delete from uitnodigingen where gebruiker_id=$1 or verloopt < now()', [id]);
  await sql("insert into uitnodigingen (token_hash, gebruiker_id, verloopt) values ($1,$2, now() + interval '7 days')", [hash(t), id]);
  return `${(await headers()).get('origin')}/uitnodiging/${t}`;
}
export const POST = route('beheer', async (d) => {
  if (d.actie === 'nieuw') {
    const email = String(d.email || '').trim().toLowerCase();
    const m = Number(d.maanden);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return fout('Dit is geen geldig e-mailadres.');
    if (!Number.isInteger(m) || m < 1 || m > 36) return fout('Kies 1 tot 36 maanden.');
    const [g] = await sql("insert into gebruikers (email, toegang_tot) values ($1, (current_date + make_interval(months => $2))::date) on conflict (email) do nothing returning id", [email, m]);
    return g ? ok({ link: await link(g.id) }) : fout('Dit e-mailadres heeft al een account.');
  }
  const id = String(d.id || '');
  if (!/^[0-9a-f-]{36}$/.test(id) || !(await sql('select 1 from gebruikers where id=$1', [id])).length) return fout('Deze klant bestaat niet.', 404);
  if (d.actie === 'link') return ok({ link: await link(id) });
  if (d.actie === 'actief') { await sql('update gebruikers set actief = not actief where id=$1', [id]); return ok(); }
  if (d.actie === 'verleng') { await sql("update gebruikers set toegang_tot = (greatest(toegang_tot, current_date) + interval '12 months')::date where id=$1", [id]); return ok(); }
  if (d.actie === 'verwijder') { await sql('delete from gebruikers where id=$1', [id]); return ok(); }
  return fout('Deze actie bestaat niet.');
});
