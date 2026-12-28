import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { TELLERS, TEMPO, maandag } from '@/lib/zoek';
export const POST = route('gebruiker', async (d, u) => {
  if (d.actie === 'tempo') {
    if (typeof d.tempo !== 'string' || !Object.hasOwn(TEMPO, d.tempo)) return fout('Deze keuze bestaat niet.');
    await sql('insert into zoekplannen (gebruiker_id, tempo) values ($1,$2) on conflict (gebruiker_id) do update set tempo=$2', [u.id, d.tempo]);
    return ok();
  }
  if (d.actie === 'week') {
    const w = String(d.week), nu = maandag(new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Brussels' }).format(new Date()));
    if (!/^\d{4}-\d\d-\d\d$/.test(w) || ![0, -1, -2, -3].some((n) => maandag(nu, n) === w)) return fout('Je kunt alleen de laatste vier weken aanpassen.');
    const x = Object.keys(TELLERS).map((k) => d.aantal?.[k]);
    if (!x.every((n) => Number.isInteger(n) && n >= 0 && n <= 999)) return fout('Vul een aantal in van 0 tot 999.');
    await sql('insert into zoekweken (gebruiker_id, week, gevonden, aangesproken, gesprek, shortlist) values ($1,$2,$3,$4,$5,$6) on conflict (gebruiker_id, week) do update set gevonden=$3, aangesproken=$4, gesprek=$5, shortlist=$6', [u.id, w, ...x]);
    return ok();
  }
  return fout('Deze actie bestaat niet.');
});
