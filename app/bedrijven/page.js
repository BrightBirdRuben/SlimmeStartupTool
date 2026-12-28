import Link from 'next/link';
import Kop from '@/components/Kop';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven } from '@/lib/lees';
import { BEDRIJFSTATUS, werkpunten } from '@/lib/inhoud';
import { TVLAGGEN, oordeel } from '@/lib/vlaggen';
import { targetscore } from '@/lib/targetscore';
import { datum, getal } from '@/lib/toon';
export const metadata = { title: 'Bedrijven' };
export const dynamic = 'force-dynamic';
const totaal = werkpunten.filter((w) => w.niveau === 'T').length;
export default async function Pagina() {
  const u = await eisGebruiker();
  const lijst = (await leesBedrijven(u.id)).map((b) => ({ ...b, t: targetscore(b.punten), o: oordeel(TVLAGGEN, b.vlaggen) })).sort((a, b) => (b.t.score ?? -1) - (a.t.score ?? -1) || a.nr - b.nr);
  return (<><Kop /><main className="vol">
    <div className="rij uiteen"><h1>Je bedrijven</h1><NieuwBedrijf /></div>
    <p className="intro">Elk bedrijf krijgt een code. Welke naam bij welke code hoort, schrijf je in de codelijst op je eigen computer. Zo staat hier niets vertrouwelijks.</p>
    {lijst.length ? <div className="schuif deel"><table className="tabel"><thead><tr><th>Code</th><th>Targetscore</th><th>Rode vlaggen</th><th>Status</th><th>Werkpunten</th><th className="smal-weg">Toegevoegd</th></tr></thead><tbody>
      {lijst.map((b) => <tr key={b.id}><td><Link href={`/bedrijven/${b.code}`}><strong>{b.code}</strong></Link></td>
        <td>{b.t.score == null ? <span className="klein">Nog geen score</span> : <><span className="score getal">{getal(b.t.score)}</span>{b.t.nul ? <div className="telaat klein">Nul op een vaste regel</div> : !b.t.volledig && <div className="klein">Voorlopig, {b.t.ingevuld} van {b.t.totaal}</div>}</>}</td>
        <td><Link href={`/rode-vlaggen?bedrijf=${b.code}`}>{b.o.rood.length ? <span className={b.o.zonder.length || b.o.stop.length ? 'telaat' : ''}>{b.o.rood.length} van 10</span> : b.o.open.length === 10 ? 'Nog invullen' : b.o.open.length ? `Geen, ${b.o.open.length} open` : 'Geen'}</Link></td>
        <td>{BEDRIJFSTATUS[b.status]}</td><td className="getal">{b.klaar} van {totaal} klaar</td><td className="smal-weg">{datum(b.sinds)}</td></tr>)}
    </tbody></table></div> : <p className="deel">Je hebt nog geen bedrijven. Voeg er een toe zodra je een kandidaat wilt beoordelen.</p>}
  </main></>);
}
