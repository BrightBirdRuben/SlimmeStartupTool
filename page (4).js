import Link from 'next/link';
import { notFound } from 'next/navigation';
import Kop from '@/components/Kop';
import Werkpunten from '@/components/Werkpunten';
import KiesBedrijf from '@/components/KiesBedrijf';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven, leesVoortgang } from '@/lib/lees';
import { FASES, vanFase } from '@/lib/inhoud';
export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) { return { title: FASES[Number((await params).nr)]?.naam }; }

export default async function Pagina({ params, searchParams }) {
  const u = await eisGebruiker();
  const { nr } = await params; const n = Number(nr);
  if (!/^[1-8]$/.test(nr)) notFound();
  const gevraagd = (await searchParams).bedrijf;
  const alle = await leesBedrijven(u.id);
  const b = gevraagd ? alle.find((x) => x.code === gevraagd) : n > 3 ? alle.find((x) => x.status === 'actief') || alle[0] : null;
  if (gevraagd && !b) notFound();
  const f = FASES[n], items = vanFase(n), K = items.filter((w) => w.niveau === 'K'), T = items.filter((w) => w.niveau === 'T');
  const records = await leesVoortgang(u.id, b?.id ?? null);
  const q = b ? `?bedrijf=${b.code}` : '';
  const groepen = n < 4 ? [{ items }] : [
    ...(b ? [{ titel: `Voor ${b.code}`, uitleg: 'Deze werkpunten vul je per bedrijf in.', items: T }] : []),
    ...(K.length ? [{ titel: 'Voor jou als koper', uitleg: 'Deze werkpunten vul je één keer in. Ze tellen mee bij elk bedrijf.', items: K }] : [])];
  const map = n > 3 ? `03_Targets/${b?.code || 'T001'}/${f.map}` : f.map;
  return (<><Kop /><main className="vol">
    <nav className="fasebalk" aria-label="Fasen">{FASES.slice(1).map((x, i) => <Link key={x.naam} href={`/fase/${i + 1}${q}`} prefetch={false} aria-current={i + 1 === n ? 'page' : undefined}>{i + 1}. {x.kort}</Link>)}</nav>
    <div className="fasekop"><span className="nr" aria-hidden="true">{n}</span><div><h1>{f.naam}</h1>
      <p className="intro">Je bewijsstukken bewaar je op je eigen computer, in de map {map}.</p></div></div>
    <p className="poort"><strong>Ga pas verder als je ja kunt antwoorden:</strong><br />{f.poort}</p>
    {n > 3 && b && <div style={{ marginTop: 24 }}><KiesBedrijf codes={alle.map((x) => x.code)} nu={b.code} fase={n} /></div>}
    {n > 3 && !b && <div className="let" style={{ marginTop: 24 }}><p style={{ marginBottom: 12 }}>De {T.length} werkpunten in deze fase vul je per bedrijf in. Voeg eerst een bedrijf toe.</p><NieuwBedrijf /></div>}
    {groepen.length > 0 && <Werkpunten key={n + (b?.code || '')} groepen={groepen} records={records} bedrijf={b?.code} />}
  </main></>);
}
