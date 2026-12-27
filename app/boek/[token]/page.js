import Site from '@/components/Site';
import { BoekDownload } from '@/components/Formulieren';
export const metadata = { title: 'Download het boek' };
export default async function Pagina({ params }) { return <Site><section className="kopstuk hoog"><div className="vol"><h1>Je boek staat klaar</h1><p className="lood">Klik op de knop om je e-mailadres te bevestigen. De download start meteen.</p><BoekDownload token={(await params).token} /></div></section></Site>; }
