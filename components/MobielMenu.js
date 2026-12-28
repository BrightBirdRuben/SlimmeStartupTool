'use client';
import { useState } from 'react';
import Link from 'next/link';
import { MENU } from '@/lib/site';
export default function MobielMenu() {
  const [open, zet] = useState(false);
  return <div className="mobiel"><button className="knop stil" aria-expanded={open} aria-controls="mmenu" onClick={() => zet(!open)}>{open ? 'Sluit' : 'Menu'}</button>
    {open && <nav id="mmenu" aria-label="Menu">{[...MENU, ['/contact', 'Contact']].map(([h, t]) => <Link key={h} href={h} prefetch={false} onClick={() => zet(false)}>{t}</Link>)}<a href="/mijn-ruimte">Mijn ruimte</a></nav>}</div>;
}
