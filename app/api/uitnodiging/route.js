import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { hash, maakWachtwoord, startSessie } from '@/lib/auth';

export const POST = route(null, async (d) => {
  const w = String(d.wachtwoord || '');
  if (w.length < 10 || w.length > 200) return fout('Kies een wachtwoord van minstens 10 tekens.');
  const nieuw = await maakWachtwoord(w);
  // De link wordt in dezelfde stap verbruikt, zodat ze maar één keer werkt.
  const [u] = await sql(`with t as (delete from uitnodigingen where token_hash=$1 and verloopt > now() returning gebruiker_id)
    update gebruikers g set wachtwoord=$2, laatst_aangemeld=now() from t where g.id=t.gebruiker_id and g.actief and g.toegang_tot >= current_date returning g.id`, [hash(d.token), nieuw]);
  if (!u) return fout('Deze link is niet meer geldig. Vraag een nieuwe aan bij Master M&A.', 410);
  await sql('delete from sessies where gebruiker_id=$1', [u.id]);
  await startSessie(u.id);
  return ok();
});
