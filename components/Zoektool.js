'use client';
import { useRef, useState } from 'react';
import { TELLERS, TEMPO, advies, leeg, maandag, totaal } from '@/lib/zoek';
import { stuur } from '@/lib/stuur';
import { datum } from '@/lib/toon';
export function Kopieer({ tekst, label = 'Kopieer' }) {
  const [t, zet] = useState(label);
  return <button type="button" className="knoptekst" onClick={async () => { try { await navigator.clipboard.writeText(tekst); zet('Gekopieerd'); } catch { zet('Selecteer de tekst zelf'); } setTimeout(() => zet(label), 2500); }}><span aria-live="polite">{t}</span></button>;
}
export function Brieven({ profiel }) {
  const [m, zetM] = useState('');
  return <><button type="button" className="knop" onClick={async () => { zetM('Je brieven worden gemaakt…'); try { const { maakBrieven } = await import('@/lib/zoekword'); const u = URL.createObjectURL(await maakBrieven(profiel)), a = document.createElement('a'); a.href = u; a.download = 'Mijn brieven en belscript.docx'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); zetM('Je brieven staan bij je downloads.'); } catch { zetM('Het bestand maken lukte niet. Probeer het opnieuw.'); } }}>Maak mijn brieven (Word)</button><p className="klein" role="status">{m}</p></>;
}
export default function Weekteller({ weken0, tempo0, vandaag, heeftBedrijf, vast }) {
  const nuW = maandag(vandaag), keuzes = [0, -1, -2, -3].map((n) => maandag(vandaag, n));
  const [weken, zetWeken] = useState(weken0), [tempo, zetTempo] = useState(tempo0), [week, zetWeek] = useState(nuW), [m, zetM] = useState({ t: '' });
  const nu = useRef({ weken: weken0, tempo: tempo0 }), goed = useRef({ weken: weken0, tempo: tempo0 }), rij = useRef(Promise.resolve()), nr = useRef(0);
  const x = weken[week] || leeg(), doel = TEMPO[tempo].doel, [staat, titel, uitleg] = advies(weken, vandaag, heeftBedrijf), som = totaal(weken);
  function bewaar(nieuw, body) {
    const mijn = ++nr.current; nu.current = nieuw; zetWeken(nieuw.weken); zetTempo(nieuw.tempo); zetM({ t: 'Bewaren…' });
    rij.current = rij.current.then(async () => { const a = await stuur('zoektool', body); if (a.ok) goed.current = nieuw; if (mijn !== nr.current) return; if (a.ok) zetM({ t: 'Bewaard' }); else { nu.current = goed.current; zetWeken(goed.current.weken); zetTempo(goed.current.tempo); zetM({ t: a.fout, mis: true }); } });
  }
  const tel = (k, n) => { const w = { ...(nu.current.weken[week] || leeg()), [k]: Math.min(999, Math.max(0, n)) }; bewaar({ ...nu.current, weken: { ...nu.current.weken, [week]: w } }, { actie: 'week', week, aantal: w }); };
  const rijen = Array.from({ length: 8 }, (_, i) => maandag(vandaag, -i)).filter((w) => weken[w]), top = Math.max(1, som.gevonden, som.aangesproken, som.gesprek, som.shortlist);
  return (<fieldset disabled={vast} className="plan"><legend className="weg-visueel">Je zoektocht opvolgen</legend>
    <div className="oordeel" data-staat={staat} role="status"><strong>{titel}</strong><span>{uitleg}</span></div>
    <fieldset className="keuze"><legend>Hoeveel tijd maak je vrij?</legend><div className="opties">{Object.entries(TEMPO).map(([k, t]) => <label key={k}><input type="radio" name="tempo" checked={tempo === k} onChange={() => bewaar({ ...nu.current, tempo: k }, { actie: 'tempo', tempo: k })} />{t.naam}</label>)}</div></fieldset>
    <ol className="zoekweek">{TEMPO[tempo].stappen.map(([t, s]) => <li key={s}><strong>{t}</strong>{s}</li>)}</ol>
    <div className="rij uiteen" style={{ marginTop: 30 }}><h3>Wat deed je deze week?</h3><label className="rij klein">Week van<select value={week} onChange={(e) => zetWeek(e.target.value)}>{keuzes.map((w, i) => <option key={w} value={w}>{datum(w)}{i === 0 ? ' (nu)' : ''}</option>)}</select></label></div>
    <div className="tellers">{Object.entries(TELLERS).map(([k, t]) => <div key={k} className={doel[k] && x[k] >= doel[k] ? 'gehaald' : ''}><label htmlFor={`t-${k}`}>{t.naam}</label><div className="tel"><button type="button" aria-label={`${t.naam}: één minder`} disabled={!x[k]} onClick={() => tel(k, x[k] - 1)}>-</button><input id={`t-${k}`} type="text" inputMode="numeric" value={x[k]} onFocus={(e) => e.target.select()} onChange={(e) => tel(k, Number(e.target.value.replace(/\D/g, '').slice(0, 3)))} /><button type="button" aria-label={`${t.naam}: één meer`} onClick={() => tel(k, x[k] + 1)}>+</button></div><p className="klein">{doel[k] ? `Richtwaarde: ${doel[k]}. ` : ''}{t.hulp}</p></div>)}</div>
    <p className={`melding${m.mis ? ' mis' : ''}`} role="status" style={{ minHeight: 24 }}>{m.t}</p>
    <h3>Je trechter tot nu</h3><div className="trechter">{Object.entries(TELLERS).map(([k, t]) => <div key={k}><span>{t.naam}</span><i style={{ width: `${som[k] ? Math.max(2, som[k] / top * 100) : 0}%` }} /><b>{som[k]}</b></div>)}</div>
    {rijen.length > 1 && <div className="schuif"><table className="tabel jaren" style={{ minWidth: 460 }}><thead><tr><th>Week van</th>{Object.values(TELLERS).map((t) => <th key={t.naam}>{t.naam}</th>)}</tr></thead><tbody>{rijen.map((w) => <tr key={w}><td>{datum(w)}</td>{Object.keys(TELLERS).map((k) => <td key={k}>{weken[w][k]}</td>)}</tr>)}</tbody></table></div>}
  </fieldset>);
}
