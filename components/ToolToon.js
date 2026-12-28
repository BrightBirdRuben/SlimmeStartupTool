'use client';
import { useEffect, useRef, useState } from 'react';
import { TOON } from '@/lib/start14';
export default function ToolToon() {
  const [nu, zet] = useState(2), knoppen = useRef([]), vak = useRef(null);
  // Een link met #tool-deal-pie opent meteen de juiste tool.
  useEffect(() => { const kijk = () => { const i = TOON.findIndex((x) => `#tool-${x.id}` === location.hash); if (i >= 0) { zet(i); vak.current?.scrollIntoView(); } }; kijk(); window.addEventListener('hashchange', kijk); return () => window.removeEventListener('hashchange', kijk); }, []);
  function toets(e) { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const n = (nu + d + TOON.length) % TOON.length; zet(n); knoppen.current[n]?.focus(); }
  const t = TOON[nu];
  return (<div className="tooltoon" ref={vak}><div role="tablist" aria-label="Voorbeelden van de tools" onKeyDown={toets}>{TOON.map((x, i) => <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={i === nu} aria-controls="toolbeeld" tabIndex={i === nu ? 0 : -1} ref={(el) => { knoppen.current[i] = el; }} onClick={() => zet(i)}>{x.naam}</button>)}</div>
    <div role="tabpanel" id="toolbeeld" aria-labelledby={`tab-${t.id}`}><div className="uitlegtool"><h3>{t.kop}</h3><p>{t.tekst}</p><ul className="vinkjes">{t.punten.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <figure className="venster"><picture key={t.id}><source media="(max-width:640px)" srcSet={`/tools/${t.id}-gsm.webp`} width="780" height="1040" /><img src={`/tools/${t.id}.webp`} alt={t.alt} width="1680" height="1020" loading="lazy" /></picture><figcaption>Echt scherm uit de tool, met verzonnen gegevens</figcaption></figure></div></div>);
}
