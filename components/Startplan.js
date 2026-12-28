'use client';
import { useState } from 'react';
import Link from 'next/link';
import { START14 } from '@/lib/start14';
import { stuur } from '@/lib/stuur';
export default function Startplan({ start }) {
  const [klaar, zetKlaar] = useState(() => new Set(start)), [fout, zetFout] = useState(''), [net, zetNet] = useState(false);
  async function zet(stap, aan) {
    const pas = (s, a) => { const n = new Set(s); a ? n.add(stap) : n.delete(stap); return n; };
    zetKlaar((s) => pas(s, aan)); zetFout(''); if (stap) zetNet(aan);
    const r = await stuur('start14', { stap, klaar: aan }); if (!r.ok) { zetKlaar((s) => pas(s, !aan)); zetFout(r.fout); }
  }
  const n = START14.filter((_, i) => klaar.has(i + 1)).length, i = START14.findIndex((_, k) => !klaar.has(k + 1)), nu = START14[i];
  if (klaar.has(0)) return <p className="klein" style={{ marginTop: 28 }}>Je startplan is verborgen. <button type="button" className="knoptekst" onClick={() => zet(0, false)}>Toon het opnieuw</button></p>;
  return (<section className="startplan"><div className="rij uiteen"><h2>{nu ? 'Je eerste 14 dagen' : 'Je startplan is af'}</h2><button type="button" className="knoptekst" onClick={() => zet(0, true)}>Verberg</button></div>
    <ol className="stippen" aria-label={`${n} van 14 stappen klaar`}>{START14.map((s, k) => <li key={s.titel} className={klaar.has(k + 1) ? 'af' : k === i ? 'nu' : ''} aria-hidden="true">{k + 1}</li>)}</ol>
    {nu ? <div className="stapnu"><div><p className="klein" role="status">{net ? 'Goed bezig. Ga nu verder, of kom morgen terug voor deze stap.' : `Stap ${i + 1} van 14, ongeveer ${nu.min} minuten`}</p><h3>{nu.titel}</h3><p>{nu.uitleg}</p></div>
      <div className="rij"><Link className="knop" href={nu.link}>{nu.knop}</Link><button type="button" className="knop stil" onClick={() => zet(i + 1, true)}>Klaar</button></div></div>
      : <p className="intro">Je weet wat je zoekt, je hebt een longlist en je eerste bedrijf is onderzocht. Hou nu je vaste zoekmoment aan.</p>}
    {fout && <p className="fout" role="alert">{fout}</p>}
    <details><summary>Bekijk alle 14 stappen</summary><ul className="stappen14">{START14.map((s, k) => <li key={s.titel}><label><input type="checkbox" checked={klaar.has(k + 1)} onChange={(e) => zet(k + 1, e.target.checked)} /><span>{k + 1}. {s.titel}</span></label><span className="klein">{s.min} min.</span></li>)}</ul></details></section>);
}
