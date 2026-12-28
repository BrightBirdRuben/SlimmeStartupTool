'use client';
import { useEffect, useRef, useState } from 'react';
import { PROFIEL } from '@/lib/lijsten';
import { stuur } from '@/lib/stuur';
import { euro } from '@/lib/toon';
const SLEUTEL = 'sso-inbreng';
export function Zoekbereik() {
  const [t, zetT] = useState('');
  useEffect(() => { try { zetT(localStorage.getItem(SLEUTEL) || ''); } catch {} }, []);
  const n = Number(t);
  function wijzig(v) { const s = v.replace(/\D/g, '').slice(0, 9); zetT(s); try { s ? localStorage.setItem(SLEUTEL, s) : localStorage.removeItem(SLEUTEL); } catch {} }
  return (<div className="bereik">
    <label className="veld">Eigen inbreng in euro<input type="text" inputMode="numeric" autoComplete="off" placeholder="Bijvoorbeeld 75000" value={t ? euro(n).slice(1) : ''} onChange={(e) => wijzig(e.target.value)} /></label>
    <div aria-live="polite">{!n ? <p>Vul je eigen inbreng in en je ziet welke dealwaarde erbij past.</p> : n < 50000 ? <p>Het zoekbereik start vanaf €50.000 eigen inbreng. Bouw eerst je inbreng op, of zoek een partner die mee instapt.</p> :
      <><output>{euro(n / 0.25)} tot {euro(n / 0.1)}</output><p>De ondergrens rekent met 25% eigen inbreng, de bovengrens met 10% en een creatieve deal pie. Toets de bovengrens altijd bij een bank.</p></>}</div>
    <p className="klein" style={{ gridColumn: '1/-1' }}>Dit bedrag blijft in deze browser. Het gaat niet naar onze database.</p>
  </div>);
}
export function ProfielVragen({ start }) {
  const [p, zetP] = useState(start); const [m, zetM] = useState({ t: '' });
  const rij = useRef(Promise.resolve()), nu = useRef(start), bewaard = useRef(start), nr = useRef(0);
  function kies(v, o, aan) {
    const oud = nu.current[v.id];
    const nieuw = { ...nu.current, [v.id]: v.max ? (aan ? [...(oud || []), o] : (oud || []).filter((x) => x !== o)) : o }, mijn = ++nr.current;
    nu.current = nieuw; zetP(nieuw); zetM({ t: 'Bewaren…' });
    rij.current = rij.current.then(async () => { const a = await stuur('profiel', nieuw); if (a.ok) bewaard.current = nieuw; if (mijn !== nr.current) return; if (a.ok) zetM({ t: 'Bewaard' }); else { nu.current = bewaard.current; zetP(bewaard.current); zetM({ t: a.fout, mis: true }); } });
  }
  return (<div className="profiel">{PROFIEL.map((v) => <fieldset key={v.id}><legend>{v.vraag}</legend>{v.hulp && <p className="klein">{v.hulp}</p>}
    <div className="opties">{v.opties.map((o) => { const aan = v.max ? (p[v.id] || []).includes(o) : p[v.id] === o; return <label key={o}><input type={v.max ? 'checkbox' : 'radio'} name={v.id} checked={aan} disabled={Boolean(v.max && !aan && (p[v.id] || []).length >= v.max)} onChange={(e) => kies(v, o, e.target.checked)} />{o}</label>; })}</div></fieldset>)}
    <p className={m.mis ? 'fout' : 'klein'} role="status">{m.t}</p></div>);
}
export function AccountWeg() {
  const [open, zetOpen] = useState(false); const [fout, zetFout] = useState('');
  if (!open) return <button className="knop weg" onClick={() => zetOpen(true)}>Account verwijderen</button>;
  return <form style={{ maxWidth: 420, display: 'grid', gap: 14 }} onSubmit={async (e) => { e.preventDefault(); const r = await stuur('account', { email: new FormData(e.currentTarget).get('email') }); if (r.ok) { try { Object.keys(localStorage).filter((k) => k.startsWith('sso-')).forEach((k) => localStorage.removeItem(k)); } catch {} window.location.href = '/login'; } else zetFout(r.fout); }}>
    <p>Je account en al je gegevens verdwijnen meteen. Dit kun je niet ongedaan maken.</p>
    <label className="veld">Typ je e-mailadres om te bevestigen<input name="email" type="email" autoComplete="off" required /></label>{fout && <p className="fout" role="alert">{fout}</p>}
    <div className="rij"><button className="knop weg">Ja, verwijder mijn account</button><button type="button" className="knop stil" onClick={() => zetOpen(false)}>Behouden</button></div></form>;
}
