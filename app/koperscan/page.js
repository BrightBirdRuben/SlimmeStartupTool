import Site from '@/components/Site';
import Koperscan from '@/components/Koperscan';
export const metadata = { title: 'Koperscan: ben jij klaar om een bedrijf te kopen?', description: 'Gratis test met 23 vragen. Je ziet meteen hoe klaar je bent en waar je best begint.', alternates: { canonical: '/koperscan' } };
export default function Pagina() { return (<Site pad="/koperscan"><section className="kopstuk"><div className="vol"><h1>Ben jij klaar om een bedrijf te kopen?</h1><p className="lood">23 vragen in zeven korte delen. Je resultaat verschijnt meteen op je scherm. Antwoord eerlijk: een nul is gewoon je volgende stap.</p></div></section><section className="blokje kort"><div className="vol"><Koperscan /></div></section></Site>); }
