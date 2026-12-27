import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import Site from '@/components/Site';
import { sql } from '@/lib/db';
import { controleerBetaling, mollieKlaar } from '@/lib/bestelling';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Je bestelling' };
export default async function Pagina({ params }) {
  const { id } = await params;
  const [b] = /^[0-9a-f-]{36}$/.test(id) ? await sql('select * from bestellingen where id=$1', [id]) : [];
  if (!b) notFound();
  const h = await headers();
  let st = b.status;
  try { st = await controleerBetaling(b, `${h.get('x-forwarded-proto') || 'https'}://${h.get('x-forwarded-host') || h.get('host')}`); } catch (e) { console.error(e.message); }
  const online = b.mollie_id && mollieKlaar();
  const [t, u] = st === 'betaald' ? ['Je betaling is ontvangen', 'Je krijgt een mail met de link naar je persoonlijke ruimte. Kijk ook bij ongewenste mail.'] : st === 'geannuleerd' ? ['Deze bestelling is geannuleerd', 'Wil je toch toegang, plaats dan een nieuwe bestelling.'] : st === 'mislukt' ? ['Je betaling is niet gelukt', 'Er is niets betaald. Je kunt opnieuw bestellen, met dezelfde of een andere betaalwijze.'] : online ? ['We wachten op je betaling', 'Dit duurt meestal enkele seconden. Deze pagina vernieuwt vanzelf.'] : ['Bedankt voor je bestelling', 'Je krijgt binnen één werkdag de betaalgegevens per mail. Na je betaling ontvang je de link naar je persoonlijke ruimte.'];
  return (<Site>{st === 'open' && online && <meta httpEquiv="refresh" content="5" />}<section className="kopstuk hoog"><div className="vol"><h1>{t}</h1><p className="lood">{u}</p><p>Bestelnummer {b.nr}</p>{(st === 'mislukt' || st === 'geannuleerd') && <p style={{ marginTop: 24 }}><Link className="knop" href="/bestellen">Bestel opnieuw</Link></p>}{st === 'betaald' && <p style={{ marginTop: 24 }}><Link className="knop" href="/login">Naar aanmelden</Link></p>}</div></section></Site>);
}
