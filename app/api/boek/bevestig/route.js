import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { hash } from '@/lib/auth';
import { bewaarContact } from '@/lib/mail';
export const POST = route(null, async (d) => {
  const [a] = await sql('select email, voornaam, nieuwsbrief, bevestigd from boekaanvragen where token_hash=$1 and verloopt > now()', [hash(d.token)]);
  if (!a) return fout('Deze link is niet meer geldig. Vraag het boek opnieuw aan.', 410);
  if (!a.bevestigd) {
    await bewaarContact(a.email, a.voornaam, ['BREVO_BOOK_LIST_ID', ...(a.nieuwsbrief ? ['BREVO_NEWSLETTER_LIST_ID'] : [])]);
    await sql('update boekaanvragen set bevestigd=true where token_hash=$1', [hash(d.token)]);
  }
  return ok();
});
