import Link from 'next/link';
import { notFound } from 'next/navigation';
import Kop from '@/components/Kop';
import Halte from '@/components/Haltes';
import Targetscore from '@/components/Targetscore';
import { BedrijfStatus, BedrijfWeg } from '@/components/BedrijfActies';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijf, leesVoortgang } from '@/lib/lees';
import { TVLAGGEN, oordeel } from '@/lib/vlaggen';
import { FASES, bereken, vanFase } from '@/lib/inhoud';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) { return { title: (await params).code }; }
export default async function Pagina({ params }) {
  const u = await eisGebruiker();
  const b = await leesBedrijf(u.id, (await params).code);
  if (!b) notFound();
  const r = await leesVoortgang(u.id, b.id);
  const o = oordeel(TVLAGGEN, b.vlaggen);
  return (<><Kop /><main className="vol">
    <p><Link href="/bedrijven">Alle bedrijven</Link></p>
    <div className="rij uiteen" style={{ marginTop: 8 }}><h1>Bedrijf {b.code}</h1><BedrijfStatus code={b.code} status={b.status} /></div>
    <p className="intro">Schrijf de naam in je codelijst en kopieer op je computer de map T001_SJABLOON naar {b.code}.</p>
    <section className="route" style={{ gridTemplateColumns: '1fr' }} aria-label="Voortgang per fase"><ol className="stam vijf" style={{ gridTemplateColumns: 'repeat(5,minmax(0,1fr))' }}>
      {[4, 5, 6, 7, 8].map((n) => <Halte key={n} nr={n} naam={FASES[n].kort} href={`/fase/${n}?bedrijf=${b.code}`} s={bereken(vanFase(n), r)} />)}</ol></section>
    <div className="rij" style={{ marginTop: 20 }}><Link className={`knop ${o.zonder.length || o.stop.length ? 'weg' : 'stil'}`} href={`/rode-vlaggen?bedrijf=${b.code}`}>{o.rood.length ? `Rode vlaggen: ${o.rood.length} gevonden` : 'Rode vlaggen nakijken'}</Link><Link className="knop stil" href={`/due-diligence?bedrijf=${b.code}`}>Due diligence</Link><Link className="knop stil" href={`/deal-pie?bedrijf=${b.code}`}>Waarde en deal pie</Link><Link className="knop stil" href={`/90-dagen?bedrijf=${b.code}`}>90-dagenplan</Link></div>
    <Targetscore bedrijf={b.code} start={b.punten} />
    <section className="deel"><h2>Dossier wissen</h2><BedrijfWeg code={b.code} /></section>
  </main></>);
}
