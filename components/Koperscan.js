'use client';
import { useEffect, useRef, useState } from 'react';
import { THEMAS, VLAGGEN, rapport } from '@/lib/scan';
import { BoekFormulier } from './Formulieren';
const STAPPEN = [...THEMAS.map((t) => t.naam), 'Vijf laatste vragen'];
export default function Koperscan() {
  const [n, zetN] = useState(0); const [scores, zetS] = useState({}); const [vlag, zetV] = useState({}); const [fout, zetF] = useState(false); const kop = useRef(null), eerste = useRef(true);
  useEffect(() => { if (eerste.current) { eerste.current = false; return; } kop.current?.focus(); kop.current?.scrollIntoView({ block: 'start' }); }, [n]);
  const T = THEMAS[n], laatste = n === THEMAS.length;
  const volledig = T ? T.vragen.every((v) => scores[v.id] != null) : VLAGGEN.every((k) => vlag[k.id]);
  if (n > THEMAS.length) { const r = rapport(scores, vlag); return (<div className="scanrapport">
    <h2 ref={kop} tabIndex={-1}>{r.oordeel}</h2>
    <div className="rapportkop"><div className="ring licht" style={{ '--p': r.totaal }} role="img" aria-label={`Score: ${r.totaal} op 100`}><span><b>{r.totaal}</b>op 100</span></div>
      <div className="balken licht">{r.themas.map((t) => <div className="balk" key={t.naam}><div><strong>{t.naam}</strong><span className="getal">{t.pct}%</span></div><div className="spoor"><i className={t.pct < 40 ? 'rood' : t.pct < 75 ? 'blauw' : 'turkoois'} style={{ width: `${Math.max(t.pct, 2)}%` }} /></div></div>)}</div></div>
    {r.rood.length > 0 && <div className="vlaggen"><h3>{r.rood.length === 1 ? 'Eén rode vlag' : `${r.rood.length} rode vlaggen`}</h3><ul>{r.rood.map((k) => <li key={k.id}><strong>{k.naam}.</strong> {k.waarom}. {k.dan}.</li>)}</ul></div>}
    {r.prioriteiten.length > 0 && <><h3 style={{ marginTop: 32 }}>Begin hiermee</h3><p style={{ marginTop: 6 }}><strong>{r.prioriteiten[0].titel}.</strong> {r.prioriteiten[0].stap}</p></>}
    <div className="scanmail"><div><h3>Ontvang je resultaat en het gratis boek</h3><p>In de mail staan je score per thema{r.prioriteiten.length > 1 ? `, je ${r.prioriteiten.length} eerste stappen` : ''} en de link naar het boek van 212 bladzijden. We bewaren je antwoorden niet.</p></div><BoekFormulier scan={{ scores, vlaggen: vlag }} knop="Stuur mijn resultaat en het boek" /></div>
    <p style={{ marginTop: 28 }}><button className="knoptekst" onClick={() => { zetS({}); zetV({}); zetN(0); }}>Doe de scan opnieuw</button></p></div>); }
  return (<div className="scan"><p className="klein" aria-live="polite">Deel {n + 1} van {STAPPEN.length}</p><div className="scanbalk" aria-hidden="true">{STAPPEN.map((s, i) => <i key={s} className={i <= n ? 'aan' : ''} />)}</div>
    <h2 ref={kop} tabIndex={-1}>{STAPPEN[n]}</h2>
    {T && T.vragen.map((v) => <fieldset key={v.id} className={fout && scores[v.id] == null ? 'mist' : ''}><legend>{v.vraag}</legend><div className="antwoorden">{v.opties.map((o, i) => <label key={i}><input type="radio" name={v.id} checked={scores[v.id] === i} onChange={() => zetS({ ...scores, [v.id]: i })} />{o}</label>)}</div></fieldset>)}
    {laatste && VLAGGEN.map((k) => <fieldset key={k.id} className={fout && !vlag[k.id] ? 'mist' : ''}><legend>{k.vraag}</legend><div className="antwoorden kort">{['Ja', 'Nee', ...(k.id === 'K2' || k.id === 'K5' ? ['nvt'] : [])].map((o) => <label key={o}><input type="radio" name={k.id} checked={vlag[k.id] === o} onChange={() => zetV({ ...vlag, [k.id]: o })} />{o === 'nvt' ? 'Niet van toepassing' : o}</label>)}</div></fieldset>)}
    {fout && !volledig && <p className="fout" role="alert">Beantwoord eerst alle vragen op deze bladzijde.</p>}
    <div className="rij" style={{ marginTop: 28 }}>{n > 0 && <button className="knop stil" onClick={() => { zetF(false); zetN(n - 1); }}>Vorige</button>}<button className="knop" onClick={() => { if (!volledig) return zetF(true); zetF(false); zetN(n + 1); }}>{laatste ? 'Toon mijn resultaat' : 'Volgende'}</button></div></div>);
}
