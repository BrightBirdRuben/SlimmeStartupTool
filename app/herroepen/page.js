import Site from '@/components/Site';
import { HerroepFormulier } from '@/components/Formulieren';
export const metadata = { title: 'Overeenkomst herroepen', alternates: { canonical: '/herroepen' } };
export default function Pagina() { return (<Site><section className="kopstuk hoog"><div className="vol bestel"><div><h1>Hier de overeenkomst herroepen</h1><p className="lood">Kocht je als particulier, dan kun je tot 14 dagen na je bestelling herroepen. Je hoeft geen reden te geven.</p><HerroepFormulier /></div><aside><h2>Wat gebeurt er dan?</h2><p>Je krijgt meteen een bevestiging per mail. We betalen het volledige bedrag terug binnen 14 dagen, op dezelfde manier als je betaalde. Je toegang stopt.</p></aside></div></section></Site>); }
