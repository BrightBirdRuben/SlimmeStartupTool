import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { START14 } from '@/lib/start14';
// stap 0 betekent: de klant verbergt het startplan.
export const POST = route('gebruiker', async (d, u) => {
  if (!Number.isInteger(d.stap) || d.stap < 0 || d.stap > START14.length || typeof d.klaar !== 'boolean') return fout('Deze stap bestaat niet.');
  if (d.klaar) await sql('insert into startstappen (gebruiker_id, stap) values ($1,$2) on conflict do nothing', [u.id, d.stap]);
  else await sql('delete from startstappen where gebruiker_id=$1 and stap=$2', [u.id, d.stap]);
  return ok();
});
