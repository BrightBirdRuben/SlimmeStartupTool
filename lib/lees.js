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
      coalesce((select jsonb_object_agg(vlag, jsonb_build_object('antwoord', antwoord, 'aanpak', aanpak)) from vlaggen f where f.bedrijf_id=b.id), '{}') as vlaggen,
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
export async function leesControles(bedrijfId) {
  const r = await sql('select punt, status, gevolg from controles where bedrijf_id=$1', [bedrijfId]);
  return Object.fromEntries(r.map(({ punt, status, gevolg }) => [punt, { status, gevolg }]));
}
export async function leesProfiel(uid) {
  return (await sql('select gegevens from profielen where gebruiker_id=$1', [uid]))[0]?.gegevens || {};
}
export async function leesPlan90(bedrijfId) {
  const [p, t, w] = await Promise.all([sql('select start::text as start, inst from plannen90 where bedrijf_id=$1', [bedrijfId]), sql('select taak, status, wie, prio, tegen from taken90 where bedrijf_id=$1', [bedrijfId]), sql('select week, thema, kleur from pols90 where bedrijf_id=$1', [bedrijfId])]);
  return { plan: p[0] || null, rec: Object.fromEntries(t.map(({ taak, ...r }) => [taak, r])), pols: Object.fromEntries(w.map((x) => [`${x.week}-${x.thema}`, x.kleur])) };
}
export async function leesZoek(uid) {
  const [t, w] = await Promise.all([sql('select tempo from zoekplannen where gebruiker_id=$1', [uid]), sql('select week::text as week, gevonden, aangesproken, gesprek, shortlist from zoekweken where gebruiker_id=$1 order by week', [uid])]);
  return { tempo: t[0]?.tempo || 't5', weken: Object.fromEntries(w.map(({ week, ...x }) => [week, x])) };
}
export async function leesStart14(uid) {
  return (await sql('select stap from startstappen where gebruiker_id=$1', [uid])).map((x) => x.stap);
}
