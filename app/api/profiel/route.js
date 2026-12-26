import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { PROFIEL } from '@/lib/lijsten';

export const POST = route('gebruiker', async (d, u) => {
  const schoon = {};
  for (const v of PROFIEL) {
    const x = d[v.id];
    if (x == null) continue;
    const lijst = Array.isArray(x) ? x : [x];
    if (lijst.length > (v.max || 1) || !lijst.every((o) => v.opties.includes(o))) return fout(`Kijk je antwoord na bij "${v.vraag}"`);
    schoon[v.id] = v.max ? [...new Set(lijst)] : lijst[0];
  }
  await sql('insert into profielen (gebruiker_id, gegevens) values ($1,$2) on conflict (gebruiker_id) do update set gegevens=$2', [u.id, JSON.stringify(schoon)]);
  return ok();
});
