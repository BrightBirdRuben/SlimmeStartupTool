import { notFound } from 'next/navigation';
import Kop from '@/components/Kop';
import ToolBalk from '@/components/ToolBalk';
import KiesBedrijf from '@/components/KiesBedrijf';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import Controlelijst from '@/components/Controlelijst';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven, leesControles } from '@/lib/lees';
export const metadata = { title: 'Due diligence' };
export const dynamic = 'force-dynamic';
const dl = (b) => `/api/download?bestand=${b}`;
export default async function Pagina({ searchParams }) {
  const u = await eisGebruiker();
  const gevraagd = (await searchParams).bedrijf, alle = await leesBedrijven(u.id);
  const b = gevraagd ? alle.find((x) => x.code === gevraagd) : alle.find((x) => x.status === 'actief') || alle[0];
  if (gevraagd && !b) notFound();
  return (<><Kop /><main className="vol">
    <ToolBalk nu="/due-diligence" code={b?.code} />
    <h1>Due diligence</h1><p className="intro">Kijk het bedrijf na voor je een bod bindend maakt of tekent. Elk probleem vertaal je naar een lagere prijs, een garantie, een voorwaarde of een actie na de overname.</p>
    {u.toegang ? <section className="deel ddstappen"><h2>Download je bestanden</h2><ol>
      <li><h3>Vraag de documenten op</h3><p>De IRL is een lijst van 287 documenten die je aan de verkoper bezorgt, na een getekende NDA. Begin met de 137 met prioriteit Hoog.</p><a className="knop" href={dl('irl')}>Download IRL (Excel)</a></li>
      <li><h3>Bewaar ze in je dataroom</h3><p>De mappen hebben dezelfde nummers als de IRL. In de mappenstructuur voor je dossier zitten ze al in 06_Due_diligence.</p><a className="knop" href={dl('dataroom')}>Download mappen (zip)</a></li>
      <li><h3>Kijk de 127 punten na</h3><p>Schrijf in de Word-lijst wat je vaststelt. Hou hieronder de status bij. Bij elk punt zie je welk IRL-document je nodig hebt.</p><a className="knop" href={dl('controlelijst')}>Download lijst (Word)</a></li></ol></section> : <p className="let" style={{ marginTop: 24 }}>Je toegang is afgelopen. Je kunt de lijst nog bekijken, maar niet meer wijzigen of downloaden.</p>}
    <section className="deel"><div className="rij uiteen"><h2>Controlelijst{b ? ` van ${b.code}` : ''}</h2>{b && <KiesBedrijf codes={alle.map((x) => x.code)} nu={b.code} pad="/due-diligence" />}</div>
      {b ? <Controlelijst key={b.code} bedrijf={b.code} start={await leesControles(b.id)} magWijzigen={u.toegang} /> : <div className="let" style={{ marginTop: 14 }}><p style={{ marginBottom: 12 }}>De lijst vul je per bedrijf in. Voeg eerst een bedrijf toe onder een code.</p><NieuwBedrijf /></div>}</section>
    <p className="klein" style={{ marginTop: 28, maxWidth: '75ch' }}>De lijst is een hulpmiddel en geen volledig onderzoek. Laat cijfers, contracten en fiscaliteit nakijken door je adviseurs.</p>
  </main></>);
}
