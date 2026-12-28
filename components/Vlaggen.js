'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AANPAK, ANTWOORD, KAANPAK, KVLAGGEN, TVLAGGEN, oordeel } from '@/lib/vlaggen';
import { stuur } from '@/lib/stuur';
const SLEUTEL = 'sso-vlaggen';
const n = (x, een, meer) => `${x} ${x === 1 ? een : meer}`;

function Vlag({ f, r, signaal, aanpakken, wijzig, vast, bedrijf }) {
  const rood = r?.antwoord === f.rood;
  return (<li className={`vlag${rood ? ' rood' : r?.antwoord && r.antwoord !== 'onbekend' ? ' vrij' : ''}`} id={f.id}>
    <fieldset disabled={vast}><legend><b>{f.id}</b> {f.vraag}</legend>
      <div className="opties">{['Ja', 'Nee', 'onbekend', ...(f.nvt ? ['nvt'] : [])].map((a) => <label key={a}><input type="radio" name={f.id} checked={r?.antwoord === a} onChange={() => wijzig(f.id, { antwoord: a, aanpak: null })} />{ANTWOORD[a]}</label>)}</div></fieldset>
    {!rood && <p className="klein check"><strong>Zo weet je het:</strong> {f.check} Boek blz. {f.blz}.</p>}
    {!rood && signaal?.length > 0 && <p className="signaal"><strong>Kijk dit na.</strong> {signaal.join(' ')} Dat wijst op deze rode vlag.</p>}
    {rood && <div className="roodvak"><h3>{f.naam}</h3><p>{f.waarom} <strong>{f.dan}</strong></p>
      <div className="rij"><label className="rij">Wat doe je ermee?<select disabled={vast} value={r.aanpak || ''} onChange={(e) => wijzig(f.id, { antwoord: r.antwoord, aanpak: e.target.value || null })}><option value="">Kies een aanpak</option>{Object.entries(aanpakken).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <span className="klein">Werkpunten: {f.wp.map((w, i) => <span key={w}>{i > 0 && ', '}<Link href={`/werkpunt/${w}${bedrijf ? `?bedrijf=${bedrijf}` : ''}`} prefetch={false}>{w}</Link></span>)}</span></div>
      {r.aanpak === 'aanvaard' && <p className="klein">Schrijf in je werkboek waarom je dit risico neemt en wat je doet als het fout loopt.</p>}</div>}
  </li>);
}

export function KoperVlaggen({ signalen, vast }) {
  const [rec, zet] = useState({}); const [klaar, zetKlaar] = useState(false);
  useEffect(() => { try { const x = JSON.parse(localStorage.getItem(SLEUTEL) || '{}'); if (x && typeof x === 'object') zet(x); } catch {} zetKlaar(true); }, []);
  const o = oordeel(KVLAGGEN, rec);
  function wijzig(id, r) { const x = { ...rec, [id]: r }; zet(x); try { localStorage.setItem(SLEUTEL, JSON.stringify(x)); } catch {} }
  return (<><p className="oordeel" data-staat={klaar ? o.staat : 'open'} role="status"><strong>{!klaar ? 'Laden…' : o.stop.length ? 'Stel je zoektocht uit' : o.zonder.length ? `${n(o.zonder.length, 'rode vlag', 'rode vlaggen')} zonder aanpak` : o.open.length ? `Nog ${n(o.open.length, 'vraag', 'vragen')} te beantwoorden` : o.rood.length ? 'Je kunt verder, met een plan' : 'Geen rode vlaggen bij jou'}</strong><span>{o.stop.length ? 'Los dit eerst op. Je dossier wordt er sterker door.' : o.zonder.length ? 'Kies wat je ermee doet voor je een bod uitbrengt.' : 'Beantwoord deze vragen één keer. Ze gelden voor elk bedrijf.'}</span></p>
    <ul className="vlaglijst">{KVLAGGEN.map((f) => <Vlag key={f.id} f={f} r={rec[f.id]} signaal={signalen[f.id]} aanpakken={KAANPAK} wijzig={wijzig} vast={vast} />)}</ul></>);
}

export function BedrijfVlaggen({ bedrijf, start, signalen, vast, gestopt }) {
  const [rec, zet] = useState(start); const [m, zetM] = useState({ t: '' }); const [weg, zetWeg] = useState(gestopt); const router = useRouter();
  const nu = useRef(start), bewaard = useRef(start), rij = useRef(Promise.resolve()), nr = useRef(0);
  const o = oordeel(TVLAGGEN, rec);
  function wijzig(id, r) {
    const mijn = ++nr.current; nu.current = { ...nu.current, [id]: r }; zet(nu.current); zetM({ t: 'Bewaren…' });
    rij.current = rij.current.then(async () => { const a = await stuur('vlag', { bedrijf, vlag: id, ...r }); if (a.ok) bewaard.current = { ...bewaard.current, [id]: r }; if (mijn !== nr.current) return; if (a.ok) zetM({ t: 'Bewaard' }); else { nu.current = bewaard.current; zet(bewaard.current); zetM({ t: a.fout, mis: true }); } });
  }
  const [t, uitleg] = {
    stop: [`Stop met ${bedrijf}`, `Je koos om te stoppen bij ${o.stop.map((f) => f.id).join(' en ')}. Een slechte deal laten schieten is ook winst.`],
    rood: [`${n(o.zonder.length, 'rode vlag', 'rode vlaggen')} zonder aanpak`, 'Kies per vlag wat je ermee doet. Doe geen bod zolang er een vlag openstaat.'],
    open: [`Nog ${n(o.open.length, 'vraag', 'vragen')} te beantwoorden`, o.rood.length ? 'Voor de gevonden vlaggen heb je een aanpak. Zoek de rest nog uit.' : 'Wat je nog niet weet, vraag je aan de eigenaar of in de due diligence.'],
    plan: ['Je kunt verder, met een plan', `${n(o.rood.length, 'rode vlag', 'rode vlaggen')}, telkens met een aanpak. Neem ze mee in je bod.`],
    vrij: ['Geen rode vlaggen gevonden', 'Kijk dit opnieuw na na elk bezoek en na de due diligence.'],
  }[o.staat];
  return (<><div className="oordeel" data-staat={o.staat} role="status"><strong>{t}</strong><span>{uitleg}</span>
      {o.staat === 'stop' && !vast && (weg ? <span>De status van {bedrijf} staat op Gestopt.</span> : <button className="knop stil" onClick={async () => { const a = await stuur('bedrijven', { actie: 'status', code: bedrijf, status: 'gestopt' }); if (a.ok) { zetWeg(true); router.refresh(); } else zetM({ t: a.fout, mis: true }); }}>Zet {bedrijf} op Gestopt</button>)}</div>
    <p className={`melding${m.mis ? ' mis' : ''}`} style={{ margin: '8px 0 0', minHeight: 22 }} role="status">{m.t}</p>
    <ul className="vlaglijst">{TVLAGGEN.map((f) => <Vlag key={f.id} f={f} r={rec[f.id]} signaal={signalen[f.id]} aanpakken={AANPAK} wijzig={wijzig} vast={vast} bedrijf={bedrijf} />)}</ul></>);
}
