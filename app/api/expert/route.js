import { route, ok, fout } from '@/lib/api';
import { teVeelPogingen } from '@/lib/auth';
import { mailExpert, mailKlaar } from '@/lib/mail';
import { VERKOPER } from '@/lib/bedrijf';
import { LIJSTEN, VELDEN } from '@/lib/expert';
// De aanvraag gaat alleen per mail naar Master M&A. Ze wordt niet in de database bewaard.
export const POST = route(null, async (d) => {
  if (d.website) return ok();
  const kort = (x, n) => String(x || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const a = { naam: kort(d.naam, 120), email: kort(d.email, 200), telefoon: kort(d.telefoon, 40), bericht: String(d.bericht || '').trim().slice(0, 1500) };
  if (!a.naam || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) return fout('Vul je naam en een geldig e-mailadres in.');
  if (a.telefoon && !/^[+\d][\d\s./()-]{7,}$/.test(a.telefoon)) return fout('Dit telefoonnummer klopt niet. Je mag het veld ook leeg laten.');
  for (const k in VELDEN) { if (!VELDEN[k].opties.includes(d[k])) return fout(`Kies een antwoord bij: ${VELDEN[k].vraag}`); a[k] = d[k]; }
  for (const k in LIJSTEN) { const l = Array.isArray(d[k]) ? [...new Set(d[k])] : []; if (l.length > LIJSTEN[k].max || !l.every((x) => LIJSTEN[k].opties.includes(x))) return fout('Deze keuze bestaat niet.'); a[k] = l; }
  const p = await teVeelPogingen('expert:' + a.email.toLowerCase());
  if (p.geblokkeerd) return fout('Je stuurde al een paar aanvragen. Wacht een kwartier en probeer opnieuw.', 429);
  await p.tel();
  return mailKlaar() && (await mailExpert(a)) ? ok() : fout(`Je aanvraag kon niet vertrekken. Mail naar ${VERKOPER.email} of bel ${VERKOPER.telefoon}.`, 503);
});
