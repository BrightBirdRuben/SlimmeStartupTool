import Link from 'next/link';
import Site from '@/components/Site';
import Etappeprofiel from '@/components/Etappeprofiel';
import Aanbod from '@/components/Aanbod';
import { Zoekbereik } from '@/components/Profiel';
import { BoekFormulier } from '@/components/Formulieren';
import ToolToon from '@/components/ToolToon';
import { START14 } from '@/lib/start14';
import { CHEATCODES, VRAGEN } from '@/lib/site';
export const metadata = { alternates: { canonical: '/' } };
export default function Home() {
  return (<Site pad="/">
    <section className="opening"><div className="vol"><div><h1>Koop een bedrijf dat al draait, in plaats van te starten van nul</h1>
      <p className="lood">Slimme Startup brengt je in acht fasen van je eerste idee tot 90 dagen na de overname. Begin met het gratis boek, of test eerst of je er klaar voor bent.</p>
      <div className="rij"><Link className="knop groot" href="/gratis-boek">Vraag het gratis boek</Link><Link className="knop stil groot" href="/koperscan">Doe de koperscan</Link></div></div>
      <img src="/omslag.jpg" alt="Omslag van het boek Slimme Startup door Overname" width="560" height="893" /></div>
      <Etappeprofiel /></section>

    <section className="blokje"><div className="vol"><h2>Hoeveel bedrijf kun jij kopen?</h2><p className="intro">Een koper betaalt zelden alles zelf. Vul in wat je kunt inbrengen en je ziet in welke prijsklasse je realistisch kunt zoeken.</p><Zoekbereik /></div></section>

    <section className="blokje vlak"><div className="vol kolommen"><div><h2>Tien cheatcodes voor een goede eerste overname</h2><p className="intro">Het boek legt uit waarom elke cheatcode telt en hoe je ze toetst. Haalt een bedrijf er één niet, dan zoek je verder.</p><p style={{ marginTop: 20 }}><Link href="/zo-werkt-het">Bekijk de acht fasen</Link></p></div>
      <ol className="codes">{CHEATCODES.map((c) => <li key={c}>{c}</li>)}</ol></div></section>

    <section className="blokje"><div className="vol"><h2>Je eigen ruimte houdt de route bij</h2><p className="intro">Elk werkpunt krijgt een score, een status en een deadline. Je ziet meteen wat nu aan de beurt is en welk bedrijf het best scoort.</p>
      <figure className="venster"><img src="/voorbeeld-ruimte.jpg" alt="De persoonlijke ruimte met een voortgangsring van 26%, balken per onderdeel en de route in acht fasen" width="1280" height="790" loading="lazy" /><figcaption>Voorbeeld met testgegevens</figcaption></figure></div></section>

    <section className="blokje vlak" id="tools"><div className="vol"><h2>Vijf tools die met je meewerken</h2><p className="intro">Ze zitten allemaal in de volledige toegang. Kijk hoe ze werken.</p><ToolToon /></div></section>

    <section className="blokje"><div className="vol kolommen"><div><h2>Je eerste 14 dagen liggen klaar</h2><p className="intro">Elke dag één stap van 10 tot 30 minuten. Na twee weken heb je een zoekprofiel, een longlist en een eerste bedrijf onderzocht.</p><p style={{ marginTop: 20 }}><Link href="/volledige-toegang">Bekijk wat je krijgt</Link></p></div>
      <ol className="codes">{START14.map((s) => <li key={s.titel}>{s.titel}</li>)}</ol></div></section>

    <section className="blokje"><div className="vol"><h2>Begin gratis, ga dieper als je er klaar voor bent</h2><Aanbod /></div></section>

    <section className="blokje vlak"><div className="vol kolommen"><div><h2>Van iemand die zelf bedrijven kocht</h2></div><div className="tekst"><p>Ruben De Ruyck kocht zelf bedrijven, ook uit faillissement, en begeleidt al meer dan 15 jaar overdrachten bij kmo’s. Zijn motto uit het boek: “Je mist beter vijf goeie deals dan dat je één slecht bedrijf koopt.”</p><p><Link href="/master">Lees meer over Ruben en Master M&amp;A</Link></p></div></div></section>

    <section className="blokje"><div className="vol kolommen"><h2>Vragen die kopers stellen</h2><div className="vragen">{VRAGEN.map(([v, a]) => <details key={v}><summary>{v}</summary><p>{a}</p></details>)}</div></div></section>

    <section className="blokje donker" id="boek"><div className="vol kolommen"><div><h2>Lees vandaag nog de eerste etappe</h2><p className="intro">212 bladzijden, 25 etappes, zonder theorie die je niet kunt gebruiken. Je krijgt het boek als pdf in je mailbox.</p></div><div className="formvlak"><BoekFormulier /></div></div></section>
  </Site>);
}
