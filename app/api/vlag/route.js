import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { AANPAK, TVLAGGEN } from '@/lib/vlaggen';
import { leesBedrijf } from '@/lib/lees';
export const POST = route('gebruiker', async (d, u) => {
  // Alleen vlaggen over een bedrijf. Antwoorden over de koper zelf komen nooit op de server.
  const f = TVLAGGEN.find((x) => x.id === d.vlag);
  if (!f) return fout('Deze rode vlag bestaat niet.');
  const b = await leesBedrijf(u.id, String(d.bedrijf));
  if (!b) return fout('Dit bedrijf bestaat niet.', 404);
  const aanpak = d.aanpak ?? null;
  if (!['Ja', 'Nee', 'onbekend'].includes(d.antwoord) || (aanpak !== null && (d.antwoord !== f.rood || !Object.hasOwn(AANPAK, aanpak)))) return fout('Deze waarde kan niet.');
  await sql('insert into vlaggen (bedrijf_id, vlag, antwoord, aanpak) values ($1,$2,$3,$4) on conflict (bedrijf_id, vlag) do update set antwoord=$3, aanpak=$4', [b.id, f.id, d.antwoord, aanpak]);
  return ok();
});
