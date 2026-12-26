import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { BEDRIJFSTATUS, code } from '@/lib/inhoud';
import { leesBedrijf } from '@/lib/lees';

export const POST = route('gebruiker', async (d, u) => {
  if (d.actie === 'nieuw') {
    const [r] = await sql(`insert into bedrijven (gebruiker_id, nr)
      select $1, coalesce(max(nr),0)+1 from bedrijven where gebruiker_id=$1 having count(*) < 50 returning nr`, [u.id]);
    return r ? ok({ code: code(r.nr) }) : fout('Je hebt al 50 bedrijven. Verwijder er eerst een.');
  }
  const b = await leesBedrijf(u.id, String(d.code));
  if (!b) return fout('Dit bedrijf bestaat niet.', 404);
  if (d.actie === 'status' && Object.hasOwn(BEDRIJFSTATUS, d.status)) { await sql('update bedrijven set status=$2 where id=$1', [b.id, d.status]); return ok(); }
  if (d.actie === 'verwijder') { await sql('delete from bedrijven where id=$1', [b.id]); return ok(); }
  return fout('Deze actie bestaat niet.');
});
