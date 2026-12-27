'use client';
import { useRef, useState } from 'react';
import { BLOKKEN, targetscore } from '@/lib/targetscore';
import { stuur } from '@/lib/stuur';
import { getal } from '@/lib/toon';
export default function Targetscore({ bedrijf, start }) {
  const [p, zetP] = useState(start); const [fout, zetFout] = useState('');
  const rij = useRef(Promise.resolve()), nr = useRef({}), bewaard = useRef({ ...start });
  const t = targetscore(p);
  function kies(c, v) {
    const mijn = (nr.current[c] = (nr.current[c] || 0) + 1);
    zetFout(''); zetP((o) => ({ ...o, [c]: v }));
    rij.current = rij.current.then(async () => {
      const a = await stuur('score', { bedrijf, criterium: c, punten: v });
      if (a.ok) bewaard.current[c] = v;
      else { zetFout(a.fout); if (nr.current[c] === mijn) zetP((o) => ({ ...o, [c]: bewaard.current[c] ?? null })); }
    });
  }
  return (<section className="deel" aria-label="Targetscore">
    <div className="scorekop"><span className="groot">{t.score == null ? '–' : getal(t.score)}</span>
      <p role="status"><strong>Targetscore op 100</strong><br />{t.nul ? 'Er staat een nul op een cheatcode of Gouden Regel. Daardoor is de hele score nul.' : t.volledig ? `Alle ${t.totaal} criteria zijn ingevuld.` : t.score == null ? 'Geef per criterium een cijfer van 0 tot 10.' : `Voorlopig: ${t.ingevuld} van ${t.totaal} criteria ingevuld. De rest telt nog niet mee.`}</p></div>
    {fout && <p className="fout" role="alert" style={{ marginTop: 12 }}>{fout}</p>}
    {BLOKKEN.map((b) => <div className="blok" key={b.id}>
      <div className="rij uiteen"><h2>{b.naam}</h2><span className="klein getal">Weegt {b.gewicht}%{t.blokken[b.id] != null && `, nu ${t.blokken[b.id]} op 100`}</span></div>
      {b.uitleg && <p className="klein" style={{ marginBottom: 10 }}>{b.uitleg}</p>}
      {b.criteria.map((c) => <div className="crit" key={c.id} role="radiogroup" aria-label={c.naam}><span>{c.naam}{p[c.id] != null && <button className="knoptekst klein" style={{ padding: '0 0 0 10px', minHeight: 0 }} onClick={() => kies(c.id, null)} aria-label={`Wis ${c.naam}`}>Wis</button>}</span>
        <div className="cijfers">{Array.from({ length: 11 }, (_, i) => <label key={i} className={i === 0 && (b.id === 'c' || b.id === 'g') ? 'nul' : ''}><input type="radio" name={c.id} aria-label={String(i)} checked={p[c.id] === i} onChange={() => kies(c.id, i)} />{i}</label>)}</div></div>)}
    </div>)}
  </section>);
}
