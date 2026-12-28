'use client';
import { useRef, useState } from 'react';
import { DD, DDSTATUS, GEVOLG, nagekeken } from '@/lib/dd';
import { stuur } from '@/lib/stuur';
const BLOKKEN = [...new Set(DD.map((d) => d.blok))].map((naam) => ({ naam, items: DD.filter((d) => d.blok === naam) }));

export default function Controlelijst({ bedrijf, start, magWijzigen }) {
  const [rec, zetRec] = useState(start); const [filter, zetFilter] = useState('alle'); const [vast, zetVast] = useState(null); const [open, zetOpen] = useState(() => new Set([BLOKKEN[0].naam])); const [m, zetM] = useState({ t: '' });
  const nu = useRef(start), bewaard = useRef(start), rij = useRef(Promise.resolve()), nr = useRef(0);
  function wijzig(punten, status, gevolg = null) {
    const deel = Object.fromEntries(punten.map((p) => [p, { status, gevolg }])), mijn = ++nr.current;
    nu.current = { ...nu.current, ...deel }; zetRec(nu.current); zetM({ t: 'Bewaren…' });
    rij.current = rij.current.then(async () => {
      const a = await stuur('controle', { bedrijf, punten, status, gevolg });
      if (a.ok) bewaard.current = { ...bewaard.current, ...deel };
      if (mijn !== nr.current) return;
      if (a.ok) zetM({ t: 'Bewaard' }); else { nu.current = bewaard.current; zetRec(bewaard.current); zetM({ t: a.fout, mis: true }); }
    });
  }
  const PAST = { alle: () => true, open: (d) => !nagekeken(rec[d.id]), probleem: (d) => rec[d.id]?.status === 'probleem' };
  // De lijst blijft staan terwijl je werkt; pas bij een nieuwe keuze wordt ze herberekend.
  const kies = (f) => { zetFilter(f); zetVast(f === 'alle' ? null : new Set(DD.filter(PAST[f]).map((d) => d.id))); };
  const klaar = DD.filter((d) => nagekeken(rec[d.id])).length, problemen = DD.filter((d) => rec[d.id]?.status === 'probleem'), zonder = problemen.filter((d) => !rec[d.id].gevolg).length;
  return (<>
    <div className="ddkop"><div><strong className="score getal">{klaar} van {DD.length} nagekeken</strong><div className="spoor" aria-hidden="true"><i className="turkoois" style={{ width: `${(klaar / DD.length) * 100}%` }} /></div></div>
      <div>{problemen.length === 0 ? <p>Nog geen problemen gevonden.</p> : <><strong>{problemen.length} {problemen.length === 1 ? 'probleem' : 'problemen'}</strong><ul>{Object.entries(GEVOLG).map(([k, t]) => { const n = problemen.filter((d) => rec[d.id].gevolg === k).length; return n > 0 && <li key={k} className={k === 'dealbreaker' ? 'telaat' : ''}>{n} {t.toLowerCase()}</li>; })}{zonder > 0 && <li>{zonder} nog zonder gevolg</li>}</ul></>}</div></div>
    <div className="rij uiteen" style={{ marginTop: 20 }}><label className="rij klein">Toon<select value={filter} onChange={(e) => kies(e.target.value)}><option value="alle">Alle punten</option><option value="open">Nog na te kijken</option><option value="probleem">Alleen problemen</option></select></label>
      <span className={`melding${m.mis ? ' mis' : ''}`} style={{ margin: 0 }} role="status">{m.t}</span>
      <button className="knoptekst" onClick={() => zetOpen(open.size === BLOKKEN.length ? new Set() : new Set(BLOKKEN.map((b) => b.naam)))}>{open.size === BLOKKEN.length ? 'Sluit alle blokken' : 'Open alle blokken'}</button></div>
    {vast && !vast.size && <p className="intro">{filter === 'open' ? 'Je hebt alle punten nagekeken.' : 'Er zijn geen problemen.'}</p>}
    <div className="ddblokken">{BLOKKEN.map((b) => { const items = b.items.filter((d) => !vast || vast.has(d.id)); if (!items.length) return null; const uit = Boolean(vast) || open.has(b.naam), n = b.items.filter((d) => nagekeken(rec[d.id])).length; return (
      <section key={b.naam}><h2><button aria-expanded={uit} disabled={Boolean(vast)} onClick={() => { const o = new Set(open); o.has(b.naam) ? o.delete(b.naam) : o.add(b.naam); zetOpen(o); }}><span>{b.naam}{b.items[0].geldt !== 'Alle' && <small>{b.items[0].geldt}</small>}</span><span className="getal">{n} van {b.items.length}</span></button></h2>
        {uit && <div className="ddlijst"><div className="rij uiteen"><p className="klein">In het boek: blz. {b.items[0].blz}</p>{magWijzigen && !vast && <button className="knoptekst klein" onClick={() => wijzig(b.items.filter((d) => !['in_orde', 'probleem'].includes(rec[d.id]?.status)).map((d) => d.id), 'nvt')} disabled={b.items.every((d) => nagekeken(rec[d.id]))}>Zet de open punten op n.v.t.</button>}</div>
          <ul>{items.map((d) => { const r = rec[d.id]; return <li key={d.id} className={`dd-${r?.status || 'op_te_vragen'}`}><b>{d.id}</b><div><p>{d.punt}</p><p className="klein">{d.soort}. IRL {d.irl.join(', ')}</p></div>
            <div className="ddkeuze"><select aria-label={`Status van ${d.id}`} disabled={!magWijzigen} value={r?.status || 'op_te_vragen'} onChange={(e) => wijzig([d.id], e.target.value)}>{Object.entries(DDSTATUS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>
              {r?.status === 'probleem' && <select aria-label={`Gevolg van ${d.id}`} disabled={!magWijzigen} value={r.gevolg || ''} onChange={(e) => wijzig([d.id], 'probleem', e.target.value || null)}><option value="">Kies het gevolg</option>{Object.entries(GEVOLG).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>}</div></li>; })}</ul></div>}
      </section>); })}</div>
  </>);
}
