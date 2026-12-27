import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { hash, startSessie } from '@/lib/auth';

export const POST = route(null, async (d) => {
  // De link wordt in dezelfde stap verbruikt, zodat ze maar één keer werkt.
  const [u] = await sql(`with t as (delete from uitnodigingen where token_hash=$1 and verloopt > now() returning gebruiker_id)
    update gebruikers g set laatst_aangemeld=now() from t where g.id=t.gebruiker_id and g.actief returning g.id`, [hash(d.token)]);
  if (!u) return fout('Deze link is al gebruikt of niet meer geldig.', 410);
  await startSessie(u.id);
  return ok();
});
