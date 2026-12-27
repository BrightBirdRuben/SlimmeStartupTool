import Site from '@/components/Site';
import { ContactFormulier } from '@/components/Formulieren';
import { VERKOPER } from '@/lib/bedrijf';
export const metadata = { title: 'Contact', alternates: { canonical: '/contact' } };
export default function Pagina() { return (<Site><section className="kopstuk hoog"><div className="vol bestel"><div><h1>Stel je vraag</h1><ContactFormulier /></div><aside><h2>Liever rechtstreeks?</h2><p><a href={`mailto:${VERKOPER.email}`}>{VERKOPER.email}</a><br /><a href={`tel:${VERKOPER.telefoonLink}`}>{VERKOPER.telefoon}</a></p><p style={{ marginTop: 16 }}>{VERKOPER.naam} ({VERKOPER.merk})<br />{VERKOPER.adres}<br />{VERKOPER.nummer}</p></aside></div></section></Site>); }
