import Link from 'next/link';
import Site from '@/components/Site';
import Toolrij from '@/components/Toolrij';
import { FASES } from '@/lib/lijsten';
import { ROUTE } from '@/lib/site';
export const metadata = { title: 'Zo werkt het', description: 'De acht fasen van een eerste bedrijfsovername: van klaar zijn om te kopen tot de eerste 90 dagen als eigenaar.', alternates: { canonical: '/zo-werkt-het' } };
export default function Pagina() {
  return (<Site pad="/zo-werkt-het"><section className="kopstuk"><div className="vol"><h1>Acht fasen, 140 werkpunten, één poort per fase</h1><p className="lood">Je gaat pas naar de volgende fase als je op één vraag eerlijk ja kunt antwoorden. Zo verlies je geen maanden aan het verkeerde bedrijf.</p></div></section>
    <section className="blokje kort"><div className="vol"><ol className="fasen">{ROUTE.map((f, i) => <li key={f.naam}><span className="bolnr">{i + 1}</span><div><h2>{f.naam}</h2><p>{f.doel}</p></div><dl><dt>Resultaat</dt><dd>{f.resultaat}</dd><dt>De poort</dt><dd>{FASES[i + 1].poort}</dd><dt>Werkpunten</dt><dd>{f.n}</dd></dl></li>)}</ol></div></section>
    <section className="blokje vlak"><div className="vol"><h2>Deze tools helpen je onderweg</h2><p className="intro">Je hoeft niets zelf uit te vinden. Voor elke moeilijke stap ligt er een hulpmiddel klaar.</p><Toolrij /><div className="rij" style={{ marginTop: 34 }}><Link className="knop groot" href="/volledige-toegang">Bekijk volledige toegang</Link></div></div></section>
    <section className="blokje"><div className="vol kolommen"><h2>Zo ziet een werkpunt eruit</h2><div className="tekst"><p><strong>Zoekbereik in dealwaarde bepalen.</strong> Weet je tot welke dealwaarde je realistisch kunt zoeken?</p>
      <ul className="scores"><li><b>0</b>Nee</li><li><b>1</b>Een gevoel</li><li><b>2</b>Ja, berekend uit mijn eigen inbreng</li></ul><p>Bij elk werkpunt lees je hoe je van 0 naar 1 en van 1 naar 2 gaat, welk bewijsstuk je maakt, welke valkuil je vermijdt en waar het in het boek staat.</p></div></div></section>
    <section className="blokje vlak"><div className="vol kolommen"><h2>Je dossier blijft van jou</h2><div className="tekst"><p>Een overname is vertrouwelijk. Daarom bewaart de tool geen namen, cijfers of documenten van bedrijven. Elk bedrijf krijgt een code, zoals T001. De rest zet je in de mappenstructuur op je eigen computer.</p><div className="rij" style={{ marginTop: 24 }}><Link className="knop" href="/koperscan">Doe de koperscan</Link><Link className="knop stil" href="/volledige-toegang">Bekijk de volledige toegang</Link></div></div></div></section></Site>);
}
