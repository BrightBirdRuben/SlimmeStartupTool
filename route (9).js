import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { perId, STATUS } from '@/lib/inhoud';
import { leesBedrijf } from '@/lib/lees';

const geldigeDatum = (x) => /^20\d\d-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x)) && new Date(x).toISOString().slice(0, 10) === x;

export const POST = route('gebruiker', async (d, u) => {
  const w = Object.hasOwn(perId, d.werkpunt) ? perId[d.werkpunt] : null;
  if (!w) return fout('Dit werkpunt bestaat niet.');
  const score = d.score ?? null, status = d.status ?? 'te_doen', deadline = d.deadline || null;
  if (![null, '0', '1', '2', 'nvt'].includes(score) || !Object.hasOwn(STATUS, status)) return fout('Deze waarde kan niet.');
  if (deadline && !geldigeDatum(deadline)) return fout('Deze datum kan niet.');
  if (w.niveau === 'K') {
    await sql(`insert into voortgang (gebruiker_id, werkpunt, score, status, deadline) values ($1,$2,$3,$4,$5)
      on conflict (gebruiker_id, werkpunt) where bedrijf_id is null do update set score=$3, status=$4, deadline=$5, bijgewerkt=now()`, [u.id, w.id, score, status, deadline]);
  } else {
    const b = await leesBedrijf(u.id, String(d.bedrijf));
    if (!b) return fout('Dit bedrijf bestaat niet.', 404);
    await sql(`insert into voortgang (gebruiker_id, bedrijf_id, werkpunt, score, status, deadline) values ($1,$6,$2,$3,$4,$5)
      on conflict (bedrijf_id, werkpunt) where bedrijf_id is not null do update set score=$3, status=$4, deadline=$5, bijgewerkt=now()`, [u.id, w.id, score, status, deadline, b.id]);
  }
  return ok();
});
