import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { DD, DDSTATUS, GEVOLG } from '@/lib/dd';
import { leesBedrijf } from '@/lib/lees';
const IDS = new Set(DD.map((d) => d.id));
export const POST = route('gebruiker', async (d, u) => {
  const b = await leesBedrijf(u.id, String(d.bedrijf));
  if (!b) return fout('Dit bedrijf bestaat niet.', 404);
  const punten = Array.isArray(d.punten) ? [...new Set(d.punten)] : [];
  if (!punten.length || !punten.every((p) => IDS.has(p))) return fout('Dit controlepunt bestaat niet.');
  const gevolg = d.gevolg ?? null;
  if (!Object.hasOwn(DDSTATUS, d.status) || (gevolg !== null && (d.status !== 'probleem' || !Object.hasOwn(GEVOLG, gevolg)))) return fout('Deze waarde kan niet.');
  await sql('insert into controles (bedrijf_id, punt, status, gevolg) select $1, unnest($2::text[]), $3, $4 on conflict (bedrijf_id, punt) do update set status=$3, gevolg=$4', [b.id, punten, d.status, gevolg]);
  return ok();
});
