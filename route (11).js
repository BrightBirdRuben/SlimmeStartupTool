import { after } from 'next/server';
import { route, ok, fout, site } from '@/lib/api';
import { sql } from '@/lib/db';
import { kloptBeheer, maakLink, startSessie, teVeelPogingen } from '@/lib/auth';
import { mailAanmelden, mailKlaar } from '@/lib/mail';

export const POST = route(null, async (d) => {
  const beheer = d.beheer === true;
  const email = beheer ? 'beheer' : String(d.email || '').trim().toLowerCase().slice(0, 200);
  const p = await teVeelPogingen(email);
  if (p.geblokkeerd) return fout('Te veel pogingen. Wacht een kwartier en probeer opnieuw.', 429);
  if (beheer) {
    if (!kloptBeheer(String(d.wachtwoord || '').slice(0, 200))) { await p.tel(); return fout('Dit wachtwoord klopt niet.', 401); }
    await startSessie(null, true);
    return ok();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fout('Vul een geldig e-mailadres in.');
  if (!mailKlaar()) return fout('Aanmelden per e-mail werkt nog niet. Neem contact op met Master M&A.', 503);
  await p.tel();
  const s = await site();
  // Het antwoord is voor elk adres hetzelfde en even snel, zodat niemand kan nagaan wie klant is.
  after(async () => {
    const [u] = await sql('select id from gebruikers where email=$1 and actief', [email]);
    if (u) await mailAanmelden(email, await maakLink(u.id, 30, s), s);
  });
  return ok();
});
