import { notFound } from 'next/navigation';
import Kop from '@/components/Kop';
import ToolBalk from '@/components/ToolBalk';
import KiesBedrijf from '@/components/KiesBedrijf';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import { BedrijfVlaggen, KoperVlaggen } from '@/components/Vlaggen';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven, leesControles, leesVoortgang } from '@/lib/lees';
import { signalen, voorBedrijf } from '@/lib/signalen';
import { KVLAGGEN } from '@/lib/vlaggen';
export const metadata = { title: 'Rode vlaggen' };
export const dynamic = 'force-dynamic';
export default async function Pagina({ searchParams }) {
  const u = await eisGebruiker();
  const gevraagd = (await searchParams).bedrijf, alle = await leesBedrijven(u.id);
  const b = gevraagd ? alle.find((x) => x.code === gevraagd) : alle.find((x) => x.status === 'actief') || alle[0];
  if (gevraagd && !b) notFound();
  const voortgang = await leesVoortgang(u.id, b?.id ?? null);
  return (<><Kop /><main className="vol">
    <ToolBalk nu="/rode-vlaggen" code={b?.code} />
    <h1>Rode vlaggen</h1><p className="intro">Vijftien signalen die een overname kunnen doen mislukken. Een rode vlag hoeft de deal niet te stoppen, maar je beslist wel bewust wat je ermee doet.</p>
    {!u.toegang && <p className="let" style={{ marginTop: 24 }}>Je toegang is afgelopen. Je kunt je antwoorden nog bekijken, maar niet meer wijzigen.</p>}
    <section className="deel"><div className="rij uiteen"><h2>{b ? `Tien vlaggen bij ${b.code}` : 'Tien vlaggen per bedrijf'}</h2>{b && <KiesBedrijf codes={alle.map((x) => x.code)} nu={b.code} pad="/rode-vlaggen" />}</div>
      {b ? <BedrijfVlaggen key={b.code} bedrijf={b.code} start={b.vlaggen} signalen={voorBedrijf(voortgang, b.punten, await leesControles(b.id))} vast={!u.toegang} gestopt={b.status === 'gestopt'} /> : <div className="let" style={{ marginTop: 14 }}><p style={{ marginBottom: 12 }}>Deze vragen beantwoord je per bedrijf. Voeg eerst een bedrijf toe onder een code.</p><NieuwBedrijf /></div>}</section>
    <section className="deel"><h2>Vijf vlaggen bij jou als koper</h2><p className="intro" style={{ marginBottom: 14 }}>Deze antwoorden blijven in deze browser. Ze gaan niet naar onze database. Op een ander toestel vul je ze opnieuw in.</p>
      <KoperVlaggen signalen={signalen(KVLAGGEN, voortgang)} vast={!u.toegang} /></section>
  </main></>);
}
