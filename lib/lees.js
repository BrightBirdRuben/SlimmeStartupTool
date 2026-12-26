import { sql } from './db';
import { code } from './inhoud';

export async function leesVoortgang(uid, bedrijfId = null) {
  const r = await sql(`select werkpunt, score, status, deadline::text as deadline, bedrijf_id from voortgang
    where gebruiker_id=$1 and (bedrijf_id is null or bedrijf_id=$2)`, [uid, bedrijfId]);
  return Object.fromEntries(r.map(({ werkpunt, score, status, deadline }) => [werkpunt, { score, status, deadline }]));
}
export async function leesBedrijven(uid) {
  const b = await sql(`select b.id, b.nr, b.status, b.aangemaakt::date::text as sinds,
      coalesce((select jsonb_object_agg(criterium, punten) from punten p where p.bedrijf_id=b.id), '{}') as punten,
      (select count(*)::int from voortgang v where v.bedrijf_id=b.id and (v.status='klaar' or v.score='nvt')) as klaar
    from bedrijven b where gebruiker_id=$1 order by nr`, [uid]);
  return b.map((x) => ({ ...x, code: code(x.nr) }));
}
export async function leesBedrijf(uid, c) {
  if (!/^T\d{3,}$/.test(c)) return null;
  return (await leesBedrijven(uid)).find((b) => b.code === c) || null;
}
export async function leesDeadlines(uid) {
  return sql(`select v.werkpunt, v.deadline::text as deadline, v.status, b.nr, (v.deadline - current_date)::int as dagen from voortgang v
    left join bedrijven b on b.id = v.bedrijf_id
    where v.gebruiker_id=$1 and v.deadline is not null and v.status <> 'klaar' and coalesce(v.score,'') <> 'nvt'
      and (b.id is null or b.status in ('actief','gekocht')) order by v.deadline limit 8`, [uid]);
}
export async function leesProfiel(uid) {
  return (await sql('select gegevens from profielen where gebruiker_id=$1', [uid]))[0]?.gegevens || {};
}
