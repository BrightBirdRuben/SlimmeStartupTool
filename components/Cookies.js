'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { bekeken, bewaar, keuze, magMeten, start, stop } from '@/lib/meet';
export default function Cookies({ id }) {
  const pad = usePathname(), [vraag, zetVraag] = useState(false), [ja, zetJa] = useState(null);
  useEffect(() => { const k = keuze(); zetJa(k); zetVraag(k === null); const open = () => zetVraag(true); window.addEventListener('cookies-open', open); return () => window.removeEventListener('cookies-open', open); }, []);
  useEffect(() => { if (ja !== true) return; if (!magMeten(pad)) { window[`ga-disable-${id}`] = true; return; } start(id); const t = setTimeout(bekeken, 300); return () => clearTimeout(t); }, [ja, pad, id]);
  function kies(x) { bewaar(x); zetVraag(false); zetJa(x); if (!x) stop(id); }
  if (!vraag) return null;
  return <section className="cookies" aria-label="Cookies"><div><p><strong>Mogen we meten hoe je de site gebruikt?</strong> Met Google Analytics zien we welke pagina’s werken. Geen reclame, en niets uit je persoonlijke ruimte. Je kunt je keuze altijd wijzigen. <Link href="/privacy#cookies">Meer uitleg</Link></p><div className="rij"><button type="button" className="knop stil" onClick={() => kies(false)}>Weigeren</button><button type="button" className="knop stil" onClick={() => kies(true)}>Aanvaarden</button></div></div></section>;
}
export const CookieKnop = () => <button type="button" className="knoptekst" onClick={() => window.dispatchEvent(new Event('cookies-open'))}>Cookies aanpassen</button>;
