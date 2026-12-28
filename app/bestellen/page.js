import Site from '@/components/Site';
import { BestelFormulier } from '@/components/Formulieren';
import { mollieKlaar } from '@/lib/bestelling';
import { PRIJS, bedrag, exclBtw } from '@/lib/bedrijf';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Koop toegang', robots: { index: false } };
export default function Pagina() { return (<Site><section className="kopstuk hoog"><div className="vol bestel"><div><h1>Koop volledige toegang</h1><BestelFormulier mollie={mollieKlaar()} prijs={bedrag(PRIJS.cent)} excl={bedrag(exclBtw(PRIJS.cent))} /></div>
  <aside><h2>Je krijgt</h2><ul className="vinkjes"><li>Werkboek van 175 bladzijden, in Word en pdf</li><li>Persoonlijke ruimte met alle 140 werkpunten</li><li>Startplan voor je eerste 14 dagen</li><li>Zoektool met longlist en brieven</li><li>Targetscore en rode vlaggen per bedrijf</li><li>Simulator voor waarde en deal pie</li><li>Mappenstructuur en targetwerkboek</li><li>Due-diligencelijst, documentenlijst (IRL) en dataroommappen</li><li>90-dagenplan met kasprognose</li><li>Het boek van 212 bladzijden</li></ul><p className="totaal"><span>Totaal</span><strong>{bedrag(PRIJS.cent)}</strong></p><p className="klein">Incl. {PRIJS.btw}% btw. Eenmalig, {PRIJS.maanden} maanden toegang, geen automatische verlenging.</p><p className="klein" style={{ marginTop: 10 }}>Bestellen kan vanuit België. Woon je elders, <a href="/contact">neem dan contact op</a>.</p></aside></div></section></Site>); }
