import { gebruiker } from '@/lib/auth';
import { PSTATUS, WIE, datumVan, eigenActies, klaarmaken } from '@/lib/plan90';
import { leesBedrijven, leesControles, leesPlan90, leesZoek, leesVoortgang } from '@/lib/lees';
import { werkpunten, STATUS } from '@/lib/inhoud';
import { AANPAK, ANTWOORD, TVLAGGEN } from '@/lib/vlaggen';
import { DD, DDSTATUS, GEVOLG } from '@/lib/dd';
import { targetscore } from '@/lib/targetscore';

export async function GET() {
  const u = await gebruiker();
  if (!u) return new Response('Meld je eerst aan.', { status: 401 });
  const cel = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`;
  const uit = [['Voor', 'Fase', 'Nr.', 'Werkpunt', 'Score', 'Status', 'Deadline']];
  const regels = (wie, items, r) => items.forEach((w) => uit.push([wie, w.fase, w.id + ' ', w.titel, r[w.id]?.score === 'nvt' ? 'n.v.t.' : r[w.id]?.score, STATUS[r[w.id]?.status || 'te_doen'], r[w.id]?.deadline]));
  regels('Koper', werkpunten.filter((w) => w.niveau === 'K'), await leesVoortgang(u.id));
  Object.entries((await leesZoek(u.id)).weken).forEach(([w, x]) => uit.push(['Koper', 'Zoektool', '', `Week van ${w}`, '', `Gevonden ${x.gevonden}, aangesproken ${x.aangesproken}, gesprekken ${x.gesprek}, shortlist ${x.shortlist}`, '']));
  for (const b of await leesBedrijven(u.id)) {
    const t = targetscore(b.punten);
    uit.push([b.code, '', '', 'Targetscore op 100' + (t.volledig ? '' : ' (voorlopig)'), t.score == null ? '' : String(t.score).replace('.', ','), '', '']);
    TVLAGGEN.forEach((f) => { const r = b.vlaggen[f.id]; uit.push([b.code, 'Rode vlaggen', f.id, f.vraag, '', r ? ANTWOORD[r.antwoord] + (r.antwoord === f.rood ? `, rode vlag${r.aanpak ? `: ${AANPAK[r.aanpak]}` : ' zonder aanpak'}` : '') : 'Niet ingevuld', '']); });
    const c = await leesControles(b.id), p = await leesPlan90(b.id);
    if (p.plan) [...klaarmaken(p.plan.inst), ...eigenActies(c, b.vlaggen)].forEach((x) => { const r = p.rec[x.id]; uit.push([b.code, '90-dagenplan', x.id, x.titel, r?.prio ? 'Prioriteit' : '', `${PSTATUS[r?.status || 'te_doen']}, ${WIE[r?.wie || x.wie || 'ik']}`, datumVan(p.plan.start, r?.tegen || x.dag || 60)]); });
    DD.forEach((p) => uit.push([b.code, 'Due diligence', p.id, p.punt, '', DDSTATUS[c[p.id]?.status || 'op_te_vragen'] + (c[p.id]?.gevolg ? `, ${GEVOLG[c[p.id].gevolg]}` : ''), '']));
    regels(b.code, werkpunten.filter((w) => w.niveau === 'T'), await leesVoortgang(u.id, b.id));
  }
  return new Response('\ufeff' + uit.map((r) => r.map(cel).join(';')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="mijn-overname.csv"', 'Cache-Control': 'no-store' },
  });
}
