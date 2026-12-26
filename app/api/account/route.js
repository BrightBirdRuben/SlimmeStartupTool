import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { klopt, stopSessie, teVeelPogingen } from '@/lib/auth';

export const POST = route('gebruiker', async (d, u) => {
  const p = await teVeelPogingen(u.email);
  if (p.geblokkeerd) return fout('Te veel pogingen. Wacht een kwartier en probeer opnieuw.', 429);
  const [g] = await sql('select wachtwoord from gebruikers where id=$1', [u.id]);
  if (!(await klopt(String(d.wachtwoord || ''), g?.wachtwoord))) { await p.mislukt(); return fout('Dit wachtwoord klopt niet.', 401); }
  await stopSessie();
  await sql('delete from gebruikers where id=$1', [u.id]);
  return ok();
});
