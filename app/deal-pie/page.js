import { notFound } from 'next/navigation';
import Kop from '@/components/Kop';
import ToolBalk from '@/components/ToolBalk';
import KiesBedrijf from '@/components/KiesBedrijf';
import DealPie from '@/components/DealPie';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven } from '@/lib/lees';
export const metadata = { title: 'Waarde en deal pie' };
export const dynamic = 'force-dynamic';
export default async function Pagina({ searchParams }) {
  const u = await eisGebruiker();
  const gevraagd = (await searchParams).bedrijf, alle = await leesBedrijven(u.id);
  const b = gevraagd ? alle.find((x) => x.code === gevraagd) : alle.find((x) => x.status === 'actief') || alle[0];
  if (gevraagd && !b) notFound();
  return (<><Kop /><main className="vol">
    <ToolBalk nu="/deal-pie" code={b?.code} />
    <div className="rij uiteen"><h1>Waarde en deal pie{b ? ` van ${b.code}` : ''}</h1>{b && <KiesBedrijf codes={alle.map((x) => x.code)} nu={b.code} pad="/deal-pie" />}</div>
    <p className="intro">Bereken wat een bedrijf waard is, speel met de financiering en maak een voorstel voor de verkoper. Je bedragen blijven in deze browser. Ze gaan niet naar onze database. Bewaar je simulatie daarom ook als bestand in de map van het bedrijf.</p>
    {!b && <p className="klein" style={{ marginTop: 10 }}>Je hebt nog geen bedrijf toegevoegd. Je kunt hier al vrij oefenen.</p>}
    {!u.toegang && <p className="let" style={{ marginTop: 20 }}>Je toegang is afgelopen. Je kunt je simulatie nog bekijken, maar niet meer wijzigen.</p>}
    <div style={{ marginTop: 24 }}><DealPie key={b?.code || 'oefening'} code={b?.code || 'oefening'} vast={!u.toegang} /></div>
  </main></>);
}
