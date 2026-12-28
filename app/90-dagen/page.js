import { notFound } from 'next/navigation';
import Kop from '@/components/Kop';
import KiesBedrijf from '@/components/KiesBedrijf';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import ToolBalk from '@/components/ToolBalk';
import Plan90, { Start } from '@/components/Plan90';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven, leesControles, leesPlan90 } from '@/lib/lees';
import { eigenActies } from '@/lib/plan90';
export const metadata = { title: '90-dagenplan' };
export const dynamic = 'force-dynamic';
export default async function Pagina({ searchParams }) {
  const u = await eisGebruiker();
  const gevraagd = (await searchParams).bedrijf, alle = await leesBedrijven(u.id);
  const b = gevraagd ? alle.find((x) => x.code === gevraagd) : alle.find((x) => x.status === 'gekocht') || alle.find((x) => x.status === 'actief') || alle[0];
  if (gevraagd && !b) notFound();
  const p = b && await leesPlan90(b.id), vandaag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Brussels' }).format(new Date());
  return (<><Kop /><main className="vol"><ToolBalk nu="/90-dagen" code={b?.code} />
    <div className="rij uiteen"><h1>90-dagenplan{b ? ` van ${b.code}` : ''}</h1>{b && <KiesBedrijf codes={alle.map((x) => x.code)} nu={b.code} pad="/90-dagen" />}</div>
    <p className="intro">De eerste 90 dagen bepalen of je team, je klanten en je cash je volgen. Dit plan zegt wat je wanneer doet. Online vink je af. Namen en notities schrijf je in je eigen Word-document.</p>
    {!u.toegang && <p className="let" style={{ marginTop: 24 }}>Je toegang is afgelopen. Je kunt je plan nog bekijken, maar niet meer wijzigen of downloaden.</p>}
    {!b ? <div className="let" style={{ marginTop: 24 }}><p style={{ marginBottom: 12 }}>Een plan maak je per bedrijf. Voeg eerst een bedrijf toe onder een code.</p><NieuwBedrijf /></div>
      : !p.plan ? <section className="deel"><h2>Maak je plan op maat</h2><p className="intro">Begin ermee voor je tekent. Dan staat alles klaar op dag 1.</p><Start key={b.code} bedrijf={b.code} vast={!u.toegang} /></section>
      : <Plan90 key={b.code} bedrijf={b.code} plan={p.plan} start0={p.rec} pols0={p.pols} acties={eigenActies(await leesControles(b.id), b.vlaggen)} vandaag={vandaag} vast={!u.toegang} />}
    <p className="klein" style={{ marginTop: 32, maxWidth: '75ch' }}>Dit plan volgt etappe 25 van je boek (blz. 197 tot 201). Vraag je jurist, boekhouder of sociaal secretariaat raad over personeel, contracten en belastingen.</p>
  </main></>);
}
