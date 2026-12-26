import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { klopt, kloptBeheer, startSessie, teVeelPogingen } from '@/lib/auth';

export const POST = route(null, async (d) => {
  const beheer = d.beheer === true;
  const email = beheer ? 'beheer' : String(d.email || '').trim().toLowerCase().slice(0, 200);
  const p = await teVeelPogingen(email);
  if (p.geblokkeerd) return fout('Te veel pogingen. Wacht een kwartier en probeer opnieuw.', 429);
  const w = String(d.wachtwoord || '').slice(0, 200);
  if (beheer) {
    if (!kloptBeheer(w)) { await p.mislukt(); return fout('Dit wachtwoord klopt niet.', 401); }
    await startSessie(null, true);
    return ok();
  }
  const [u] = await sql('select id, wachtwoord, actief, toegang_tot >= current_date as geldig from gebruikers where email=$1', [email]);
  if (!(await klopt(w, u?.wachtwoord))) { await p.mislukt(); return fout('E-mailadres of wachtwoord klopt niet.', 401); }
  if (!u.actief || !u.geldig) return fout('Je toegang is afgelopen. Neem contact op met Master M&A.', 403);
  await sql('update gebruikers set laatst_aangemeld=now() where id=$1', [u.id]);
  await startSessie(u.id);
  return ok();
});
