'use client';
import { useRef, useState } from 'react';
import { stuur } from '@/lib/stuur';
import { STATUS } from '@/lib/lijsten';

const LEEG = { score: null, status: 'te_doen', deadline: null };

function Werkpunt({ w, start, bedrijf, gemeld }) {
  const [r, zetR] = useState({ ...LEEG, ...start });
  const [open, zetOpen] = useState(false);
  const [melding, zetMelding] = useState(null);
  const rij = useRef(Promise.resolve()), bewaard = useRef({ ...LEEG, ...start }), nu = useRef({ ...LEEG, ...start }), nr = useRef(0);

  // Wijzigingen gaan één voor één naar de server, zodat de laatste keuze altijd wint.
  function wijzig(deel) {
    const nieuw = { ...nu.current, ...deel }, mijn = ++nr.current;
    nu.current = nieuw; zetR(nieuw); gemeld(w.id, nieuw); zetMelding({ t: 'Bewaren…' });
    rij.current = rij.current.then(async () => {
      const a = await stuur('voortgang', { werkpunt: w.id, bedrijf: w.niveau === 'T' ? bedrijf : undefined, ...nieuw });
      if (a.ok) bewaard.current = nieuw;
      if (mijn !== nr.current) return;
      if (a.ok) zetMelding({ t: 'Bewaard' });
      else { nu.current = bewaard.current; zetR(bewaard.current); gemeld(w.id, bewaard.current); zetMelding({ t: a.fout, mis: true }); }
    });
  }
  const nvt = r.score === 'nvt';
  return (
    <li className="wp" id={`wp-${w.id}`}>
      <span className="id">{w.id}</span>
      <div className="inhoud">
        <h3>{w.titel}{w.geldt !== 'Alle' && <span className="merkje">{w.geldt}</span>}</h3>
        <fieldset><legend className="vraag">{w.vraag}</legend>
          <div className="keuzes">
            {[...w.opties.map((t, i) => [String(i), t]), ['nvt', 'n.v.t.']].map(([v, t]) => (
              <label key={v}><input type="radio" name={`s-${w.id}`} checked={r.score === v} onChange={() => wijzig({ score: v })} />{v !== 'nvt' && <b>{v}</b>}{t}</label>))}
          </div>
        </fieldset>
        <div className="volg">
          <label>Status<select value={nvt ? 'nvt' : r.status} disabled={nvt} onChange={(e) => wijzig({ status: e.target.value })}>
            {nvt && <option value="nvt">N.v.t.</option>}{Object.entries(STATUS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
          <label>Deadline<input type="date" min="2020-01-01" max="2099-12-31" disabled={nvt} defaultValue={r.deadline || ''} key={r.deadline || 'leeg'}
            onBlur={(e) => { const v = e.target.value || null; if (e.target.validity.valid && v !== nu.current.deadline) wijzig({ deadline: v }); }} /></label>
          <button type="button" className="knoptekst" aria-expanded={open} onClick={() => zetOpen(!open)}>{open ? 'Verberg uitleg' : 'Toon uitleg'}</button>
          {r.score !== null && <button type="button" className="knoptekst" onClick={() => wijzig({ score: null })}>Wis score</button>}
          <span className={`melding${melding?.mis ? ' mis' : ''}`} role="status">{melding?.t}</span>
        </div>
        {open && <div className="meer"><dl>
          <dt>Van 0 naar 1</dt><dd>{w.stappen[0]}</dd>
          <dt>Van 1 naar 2</dt><dd>{w.stappen[1]}</dd>
          <dt>Klaar als</dt><dd>{w.klaar}</dd>
          <dt>Bewijsstuk</dt><dd>{w.bewijs}</dd>
          <dt>Valkuil</dt><dd>{w.valkuil}</dd>
          {w.adviseur && <><dt>Hulp</dt><dd>Schakel hiervoor een adviseur in.</dd></>}
          {w.hangtAf && <><dt>Eerst doen</dt><dd>{w.hangtAf}</dd></>}
          <dt>In het boek</dt><dd>Blz. {w.blz}</dd>
        </dl></div>}
      </div>
    </li>
  );
}

export default function Werkpunten({ groepen, records, bedrijf }) {
  const [rec, zetRec] = useState(records);
  const [filter, zetFilter] = useState('alle');
  const [vast, zetVast] = useState(null);
  const alles = groepen.flatMap((g) => g.items);
  const af = (w) => rec[w.id]?.status === 'klaar' || rec[w.id]?.score === 'nvt';
  const mee = alles.filter((w) => rec[w.id]?.score !== 'nvt');
  const gescoord = mee.filter((w) => rec[w.id]?.score != null);
  const punten = gescoord.reduce((a, w) => a + Number(rec[w.id].score), 0);
  // De lijst blijft staan terwijl je werkt; pas bij een nieuwe filterkeuze wordt ze herberekend.
  const kies = (f) => { zetFilter(f); zetVast(f === 'open' ? new Set(alles.filter((w) => !af(w)).map((w) => w.id)) : null); };
  return (<>
    <div className="rij uiteen" style={{ marginTop: 28 }}>
      <p><strong className="score getal">{punten} van {mee.length * 2} punten</strong><br /><span className="klein">{alles.filter(af).length} van {alles.length} werkpunten klaar, {alles.length - gescoord.length - (alles.length - mee.length)} nog zonder score</span></p>
      <label className="rij klein">Toon<select value={filter} onChange={(e) => kies(e.target.value)}><option value="alle">Alle werkpunten</option><option value="open">Alleen open werkpunten</option></select></label>
    </div>
    {groepen.map((g) => { const items = g.items.filter((w) => !vast || vast.has(w.id)); return items.length > 0 && (
      <section key={g.titel || 'x'} style={{ marginTop: 28 }}>{g.titel && <><h2>{g.titel}</h2><p className="klein" style={{ marginBottom: 14 }}>{g.uitleg}</p></>}
        <ul style={{ listStyle: 'none' }}>{items.map((w) => <Werkpunt key={w.id} w={w} start={rec[w.id]} bedrijf={bedrijf} gemeld={(id, r) => zetRec((o) => ({ ...o, [id]: r }))} />)}</ul>
      </section>); })}
    {vast && !vast.size && <p className="intro">Alle werkpunten in deze fase zijn klaar.</p>}
  </>);
}
