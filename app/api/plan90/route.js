import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { leesBedrijf } from '@/lib/lees';
import { KLEUR, MAXPRIO, POLS, PSTATUS, TERMIJN, VRAGEN, WIE, bestaat } from '@/lib/plan90';
const heeft = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
export const POST = route('gebruiker', async (d, u) => {
  const b = await leesBedrijf(u.id, String(d.bedrijf));
  if (!b) return fout('Dit bedrijf bestaat niet.', 404);
  if (d.actie === 'start') {
    const s = String(d.start), t = new Date(`${s}T12:00:00Z`);
    if (!/^20[2-4]\d-\d\d-\d\d$/.test(s) || Number.isNaN(t.getTime()) || t.toISOString().slice(0, 10) !== s) return fout('Kies een geldige datum.');
    const inst = {};
    for (const v of VRAGEN) { if (!heeft(v.opties, d.inst?.[v.id])) return fout('Beantwoord alle vragen.'); inst[v.id] = d.inst[v.id]; }
    await sql('insert into plannen90 (bedrijf_id, start, inst) values ($1,$2,$3) on conflict (bedrijf_id) do update set start=$2, inst=$3', [b.id, s, inst]);
    return ok();
  }
  if (d.actie === 'taak') {
    if (typeof d.taak !== 'string' || !bestaat(d.taak) || !heeft(PSTATUS, d.status) || !heeft(WIE, d.wie) || typeof d.prio !== 'boolean' || !(d.tegen === null || TERMIJN.includes(d.tegen))) return fout('Deze waarde kan niet.');
    if (d.prio) { const [r] = await sql('select count(*)::int as n from taken90 where bedrijf_id=$1 and prio and taak<>$2', [b.id, d.taak]); if (r.n >= MAXPRIO) return fout(`Je hebt al ${MAXPRIO} prioriteiten. Haal er eerst een weg.`); }
    await sql('insert into taken90 (bedrijf_id, taak, status, wie, prio, tegen) values ($1,$2,$3,$4,$5,$6) on conflict (bedrijf_id, taak) do update set status=$3, wie=$4, prio=$5, tegen=$6', [b.id, d.taak, d.status, d.wie, d.prio, d.tegen]);
    return ok();
  }
  if (d.actie === 'pols') {
    if (!Number.isInteger(d.week) || d.week < 1 || d.week > 13 || !heeft(POLS, d.thema) || !(d.kleur === null || heeft(KLEUR, d.kleur))) return fout('Deze waarde kan niet.');
    if (d.kleur === null) await sql('delete from pols90 where bedrijf_id=$1 and week=$2 and thema=$3', [b.id, d.week, d.thema]);
    else await sql('insert into pols90 (bedrijf_id, week, thema, kleur) values ($1,$2,$3,$4) on conflict (bedrijf_id, week, thema) do update set kleur=$4', [b.id, d.week, d.thema, d.kleur]);
    return ok();
  }
  return fout('Deze actie bestaat niet.');
});
