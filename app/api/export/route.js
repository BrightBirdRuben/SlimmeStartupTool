import { gebruiker } from '@/lib/auth';
import { leesBedrijven, leesVoortgang } from '@/lib/lees';
import { werkpunten, STATUS } from '@/lib/inhoud';
import { targetscore } from '@/lib/targetscore';

export async function GET() {
  const u = await gebruiker();
  if (!u) return new Response('Meld je eerst aan.', { status: 401 });
  const cel = (x) => `"${String(x ?? '').replace(/"/g, '""')}"`;
  const uit = [['Voor', 'Fase', 'Nr.', 'Werkpunt', 'Score', 'Status', 'Deadline']];
  const regels = (wie, items, r) => items.forEach((w) => uit.push([wie, w.fase, w.id + ' ', w.titel, r[w.id]?.score === 'nvt' ? 'n.v.t.' : r[w.id]?.score, STATUS[r[w.id]?.status || 'te_doen'], r[w.id]?.deadline]));
  regels('Koper', werkpunten.filter((w) => w.niveau === 'K'), await leesVoortgang(u.id));
  for (const b of await leesBedrijven(u.id)) {
    const t = targetscore(b.punten);
    uit.push([b.code, '', '', 'Targetscore op 100' + (t.volledig ? '' : ' (voorlopig)'), t.score == null ? '' : String(t.score).replace('.', ','), '', '']);
    regels(b.code, werkpunten.filter((w) => w.niveau === 'T'), await leesVoortgang(u.id, b.id));
  }
  return new Response('\ufeff' + uit.map((r) => r.map(cel).join(';')).join('\r\n'), {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="mijn-overname.csv"', 'Cache-Control': 'no-store' },
  });
}
