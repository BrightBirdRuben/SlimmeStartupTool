import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { CRITERIA } from '@/lib/targetscore';
import { leesBedrijf } from '@/lib/lees';

export const POST = route('gebruiker', async (d, u) => {
  const b = await leesBedrijf(u.id, String(d.bedrijf));
  if (!b) return fout('Dit bedrijf bestaat niet.', 404);
  if (!CRITERIA.includes(d.criterium)) return fout('Dit criterium bestaat niet.');
  if (d.punten === null) { await sql('delete from punten where bedrijf_id=$1 and criterium=$2', [b.id, d.criterium]); return ok(); }
  if (!Number.isInteger(d.punten) || d.punten < 0 || d.punten > 10) return fout('Kies een cijfer van 0 tot 10.');
  await sql('insert into punten (bedrijf_id, criterium, punten) values ($1,$2,$3) on conflict (bedrijf_id, criterium) do update set punten=$3', [b.id, d.criterium, d.punten]);
  return ok();
});
