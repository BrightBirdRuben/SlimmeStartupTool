import Link from 'next/link';
import Kop from '@/components/Kop';
import Halte from '@/components/Haltes';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven, leesDeadlines, leesProfiel, leesVoortgang } from '@/lib/lees';
import { FASES, PROFIEL, STATUS, bereken, code, perId, vanFase } from '@/lib/inhoud';
import { datum } from '@/lib/toon';
export const dynamic = 'force-dynamic';

const wanneer = (n) => n < -1 ? `${-n} dagen te laat` : n === -1 ? '1 dag te laat' : n === 0 ? 'Vandaag' : n === 1 ? 'Morgen' : `Over ${n} dagen`;

export default async function Pagina() {
  const u = await eisGebruiker();
  const [koper, alle, deadlines, profiel] = await Promise.all([leesVoortgang(u.id), leesBedrijven(u.id), leesDeadlines(u.id), leesProfiel(u.id)]);
  const lopend = alle.filter((b) => b.status === 'actief' || b.status === 'gekocht');
  const takken = await Promise.all(lopend.map(async (b) => ({ ...b, r: await leesVoortgang(u.id, b.id) })));
  const open = PROFIEL.filter((v) => !profiel[v.id]?.length).length;
  const volgende = [1, 2, 3].flatMap(vanFase).find((w) => koper[w.id]?.status !== 'klaar' && koper[w.id]?.score !== 'nvt');
  return (<><Kop /><main className="vol">
    <h1>Je route naar een eigen bedrijf</h1>
    <p className="intro">De eerste drie fasen gaan over jou. Daarna krijgt elk bedrijf dat je onderzoekt een eigen lijn.</p>
    <section className="route" aria-label="Voortgang per fase">
      <div><h2>Jij als koper</h2><ol className="stam">{[1, 2, 3].map((n) => <Halte key={n} nr={n} naam={FASES[n].naam} href={`/fase/${n}`} s={bereken(vanFase(n), koper)} />)}</ol></div>
      <div className="takken"><h2>Je bedrijven</h2>
        {takken.map((b) => <div className="tak" key={b.id}><Link href={`/bedrijven/${b.code}`}>{b.code}</Link>
          <ol>{[4, 5, 6, 7, 8].map((n) => <Halte key={n} nr={n} naam={FASES[n].kort} href={`/fase/${n}?bedrijf=${b.code}`} s={bereken(vanFase(n), b.r)} />)}</ol></div>)}
        {!takken.length && <div className="leeg"><p>Heb je een bedrijf op het oog? Voeg het toe onder een code. De naam hou je zelf bij, op je eigen computer.</p><NieuwBedrijf /></div>}
      </div>
    </section>
    <section className="deel"><h2>Eerstvolgende deadlines</h2>
      {deadlines.length ? <div className="schuif"><table className="tabel"><thead><tr><th>Deadline</th><th>Werkpunt</th><th>Voor</th><th className="smal-weg">Status</th></tr></thead><tbody>
        {deadlines.map((d) => { const w = perId[d.werkpunt]; if (!w) return null; const c = d.nr ? code(d.nr) : null; return (
          <tr key={d.werkpunt + d.nr}><td className={d.dagen < 0 ? 'telaat' : ''}>{wanneer(d.dagen)}<div className="klein">{datum(d.deadline)}</div></td>
            <td><Link href={`/fase/${w.fase}${c ? `?bedrijf=${c}` : ''}#wp-${w.id}`}>{w.id} {w.titel}</Link></td><td>{c || 'Jij'}</td><td className="smal-weg">{STATUS[d.status]}</td></tr>); })}
      </tbody></table></div> : <p className="intro">Je hebt nog geen deadlines. Zet een datum bij een werkpunt en het verschijnt hier.</p>}
    </section>
    {(open > 0 || volgende) && <section className="deel"><h2>Hier kun je verder</h2><div className="rij">
      {open > 0 && <Link className="knop" href="/profiel">{open === PROFIEL.length ? 'Vul je profiel in' : `Vul je profiel aan (${open} open)`}</Link>}
      {volgende && <Link className="knop stil" href={`/fase/${volgende.fase}#wp-${volgende.id}`}>{volgende.id} {volgende.titel}</Link>}
    </div></section>}
  </main></>);
}
