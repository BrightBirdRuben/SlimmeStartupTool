import Link from 'next/link';
import { MENU } from '@/lib/site';
import { VERKOPER } from '@/lib/bedrijf';
import Cookies, { CookieKnop } from './Cookies';
import { MERKEN } from '@/lib/master';
import MobielMenu from './MobielMenu';
// Zonder GA_ID in Vercel meet de site niets en komt er geen cookiemelding.
const GA = /^G-[A-Z0-9]{6,14}$/.test(process.env.GA_ID || '') ? process.env.GA_ID : null;
export default function Site({ children, pad }) {
  return (<div className="site">
    <a className="spring" href="#inhoud">Naar de inhoud</a>
    <header className="skop"><div className="vol">
      <Link href="/" className="smerk"><img src="/logo.png" alt="" width="34" height="39" /><span>Slimme Startup<small>door Master M&amp;A</small></span></Link>
      <nav className="breed" aria-label="Hoofdmenu">{MENU.map(([h, t]) => <Link key={h} href={h} aria-current={pad === h ? 'page' : undefined}>{t}</Link>)}</nav>
      <a className="knop stil breed" href="/mijn-ruimte">Mijn ruimte</a>
      <MobielMenu />
    </div></header>
    <main id="inhoud">{children}</main>
    <footer className="svoet"><div className="vol">
      <div><strong>Slimme Startup door Overname</strong><p>De methode van Ruben De Ruyck om je eerste bedrijf te kopen.</p><p>Wil je hulp bij je zoektocht? <Link href="/expert">Zoek samen met een expert</Link>.</p><ul>{MERKEN.map((m) => <li key={m.naam}><a href={m.link}>{m.naam}</a></li>)}</ul></div>
      <div><strong>Aan de slag</strong><ul>{MENU.map(([h, t]) => <li key={h}><Link href={h} prefetch={false}>{t}</Link></li>)}<li><a href="/mijn-ruimte">Mijn ruimte</a></li></ul></div>
      <div><strong>Contact</strong><ul><li><a href={`mailto:${VERKOPER.email}`}>{VERKOPER.email}</a></li><li><a href={`tel:${VERKOPER.telefoonLink}`}>{VERKOPER.telefoon}</a></li><li><Link href="/contact">Stel je vraag</Link></li></ul></div>
      <div><strong>Voorwaarden</strong><ul><li><Link href="/voorwaarden">Verkoopvoorwaarden</Link></li><li><Link href="/privacy">Privacy en cookies</Link></li>{GA && <li><CookieKnop /></li>}<li><Link href="/herroepen">Hier de overeenkomst herroepen</Link></li></ul></div>
      <p className="colofon">{VERKOPER.naam}, {VERKOPER.adres}, {VERKOPER.nummer}. Slimme Startup geeft informatie en hulpmiddelen, geen juridisch, fiscaal of financieel advies.</p>
    </div></footer>
    {GA && <Cookies id={GA} />}
  </div>);
}
