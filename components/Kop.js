'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { stuur } from '@/lib/stuur';
export default function Kop() {
  const p = usePathname();
  const items = [['/mijn-ruimte', 'Mijn ruimte', p === '/mijn-ruimte' || p.startsWith('/fase')], ['/bedrijven', 'Bedrijven', p.startsWith('/bedrijven')], ['/mijn-ruimte#tools', 'Tools', ['/zoektool', '/rode-vlaggen', '/due-diligence', '/deal-pie', '/90-dagen'].includes(p)], ['/expert', 'Expert', false, true], ['/master', 'Master', false, true], ['/profiel', 'Profiel', p === '/profiel']];
  return (
    <header className="kop"><div className="vol">
      <Link href="/mijn-ruimte" className="merk"><img src="/logo.png" alt="" /><div>Slimme Startup door Overname<span>door Master M&amp;A</span></div></Link>
      <nav aria-label="Hoofdmenu">
        {items.map(([h, t, a, open]) => open ? <a key={h} href={h}>{t}</a> : <Link key={h} href={h} aria-current={a ? 'page' : undefined}>{t}</Link>)}
        <button onClick={async () => { await stuur('logout'); window.location.href = '/login'; }}>Afmelden</button>
      </nav>
    </div></header>
  );
}
