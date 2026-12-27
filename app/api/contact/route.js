import { route, ok, fout } from '@/lib/api';
import { teVeelPogingen } from '@/lib/auth';
import { mailContact, mailKlaar } from '@/lib/mail';
import { VERKOPER } from '@/lib/bedrijf';
export const POST = route(null, async (d) => {
  if (d.website) return ok();
  const c = { naam: String(d.naam || '').replace(/\s+/g, ' ').trim().slice(0, 120), email: String(d.email || '').trim().slice(0, 200), bericht: String(d.bericht || '').trim().slice(0, 4000) };
  if (!c.naam || !c.bericht || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return fout('Vul je naam, een geldig e-mailadres en je vraag in.');
  const p = await teVeelPogingen('contact:' + c.email);
  if (p.geblokkeerd) return fout('Te veel berichten. Wacht een kwartier en probeer opnieuw.', 429);
  await p.tel();
  return mailKlaar() && (await mailContact(c)) ? ok() : fout(`Je bericht kon niet vertrekken. Mail naar ${VERKOPER.email}.`, 503);
});
