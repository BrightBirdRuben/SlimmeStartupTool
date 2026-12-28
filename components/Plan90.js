'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KLEUR, MAXPRIO, MIJLPALEN, PERIODES, POLS, PSTATUS, TERMIJN, VRAGEN, WIE, af, dagNu, datumVan, klaarmaken, periodeVan } from '@/lib/plan90';
import { stuur } from '@/lib/stuur';
import { datum } from '@/lib/toon';

export function Start({ bedrijf, plan, vast, sluit }) {
  const [start, zetStart] = useState(plan?.start || ''), [inst, zetInst] = useState(plan?.inst || {}), [fout, zetFout] = useState(''), [bezig, zetBezig] = useState(false), router = useRouter();
  return <form className="planstart" onSubmit={async (e) => { e.preventDefault(); if (!start) return zetFout('Kies een startdatum.'); if (VRAGEN.some((v) => !inst[v.id])) return zetFout('Beantwoord alle vier de vragen.'); zetBezig(true); const r = await stuur('plan90', { actie: 'start', bedrijf, start, inst }); zetBezig(false); if (!r.ok) return zetFout(r.fout); router.refresh(); sluit?.(); }}>
    <fieldset disabled={vast || bezig}><legend className="weg-visueel">Je plan instellen</legend>
      <label className="veld" style={{ maxWidth: 260 }}>Wanneer is dag 1?<input type="date" min="2020-01-01" max="2049-12-31" value={start} onChange={(e) => { zetStart(e.target.value); zetFout(''); }} /></label>
      <p className="klein" style={{ marginTop: 6 }}>Meestal is dat de dag na de closing. Je boek start pas na de overdrachtsperiode. Weet je het nog niet, kies dan een voorlopige datum. Je kunt ze later aanpassen.</p>
      {VRAGEN.map((v) => <fieldset className="keuze" key={v.id}><legend>{v.vraag}</legend><div className="opties">{Object.entries(v.opties).map(([k, t]) => <label key={k}><input type="radio" name={v.id} checked={inst[v.id] === k} onChange={() => { zetInst({ ...inst, [v.id]: k }); zetFout(''); }} />{t}</label>)}</div></fieldset>)}
      {fout && <p className="fout" role="alert" style={{ marginTop: 16 }}>{fout}</p>}
      <div className="rij" style={{ marginTop: 20 }}><button className="knop">{plan ? 'Plan aanpassen' : 'Maak mijn plan'}</button>{sluit && <button type="button" className="knop stil" onClick={sluit}>Annuleren</button>}</div></fieldset></form>;
}

export default function Plan90({ bedrijf, plan, start0, pols0, acties, vandaag, vast }) {
  const { start, inst } = plan, taken = klaarmaken(inst), dag = dagNu(start, vandaag), nuP = periodeVan(dag);
  const [rec, zetRec] = useState(start0), [pols, zetPols] = useState(pols0), [m, zetM] = useState({ t: '' }), [pas, zetPas] = useState(false), [open, zetOpen] = useState(() => new Set([dag > 90 ? 'slot' : nuP.id]));
  const nu = useRef({ rec: start0, pols: pols0 }), goed = useRef({ rec: start0, pols: pols0 }), rij = useRef(Promise.resolve()), nr = useRef(0);
  const r = (x) => ({ status: 'te_doen', wie: x.wie || 'ik', prio: false, tegen: null, ...rec[x.id] }), dagVan = (x) => r(x).tegen || x.dag || 60;
  const alles = [...taken, ...acties], prio = alles.filter((x) => r(x).prio).sort((a, b) => dagVan(a) - dagVan(b));
  const klaar = alles.filter((x) => af(r(x))).length, laat = alles.filter((x) => !af(r(x)) && dagVan(x) < dag);
  function bewaar(deel, sleutel, waarde, body) {
    const mijn = ++nr.current; nu.current = { ...nu.current, [deel]: { ...nu.current[deel], [sleutel]: waarde } }; zetRec(nu.current.rec); zetPols(nu.current.pols); zetM({ t: 'Bewaren…' });
    rij.current = rij.current.then(async () => { const a = await stuur('plan90', { bedrijf, ...body }); if (a.ok) goed.current = { ...goed.current, [deel]: { ...goed.current[deel], [sleutel]: waarde } }; if (mijn !== nr.current) { if (!a.ok) zetM({ t: a.fout, mis: true }); return; } if (a.ok) zetM({ t: 'Bewaard' }); else { nu.current = goed.current; zetRec(goed.current.rec); zetPols(goed.current.pols); zetM({ t: a.fout, mis: true }); } });
  }
  function wijzig(x, w) { const n = { ...r(x), ...w }; if (w.prio && prio.length >= MAXPRIO) return zetM({ t: `Je hebt al ${MAXPRIO} prioriteiten. Haal er eerst een weg.`, mis: true }); bewaar('rec', x.id, n, { actie: 'taak', taak: x.id, ...n }); }
  async function maak(soort) {
    zetM({ t: 'Je bestand wordt gemaakt…' });
    try { const L = await import('@/lib/plan90word'), g = { code: bedrijf, start, taken, acties, rec }; const blob = soort === 'word' ? await L.maakPlan(g) : new Blob([L.maakAgenda(g)], { type: 'text/calendar' });
      const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = soort === 'word' ? `90-dagenplan ${bedrijf}.docx` : `90-dagenplan ${bedrijf}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); zetM({ t: soort === 'word' ? 'Je plan staat bij je downloads.' : 'Je agendabestand staat bij je downloads. Open het om de datums toe te voegen.' }); } catch { zetM({ t: 'Het bestand maken lukte niet. Probeer het opnieuw.', mis: true }); }
  }
  const taak = (x, metDag = true) => { const s = r(x), over = !af(s) && dagVan(x) < dag; return <li key={x.id} className={`taak ${s.status}`} id={x.id}>
    <button type="button" className="ster" aria-pressed={s.prio} aria-label={`${x.titel}: prioriteit`} title={s.prio ? 'Haal weg uit je prioriteiten' : 'Maak hier een prioriteit van'} onClick={() => wijzig(x, { prio: !s.prio })}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z" /></svg></button>
    <div className="wat"><strong>{x.titel}</strong>{x.hoe && <p>{x.hoe}</p>}<span className="klein">{metDag && <span className={over ? 'telaat' : ''}>{over ? 'Te laat, was voor ' : 'Tegen '}{datum(datumVan(start, dagVan(x)))}</span>}{x.wp ? <> <Link href={`/werkpunt/${x.wp}?bedrijf=${bedrijf}`} prefetch={false}>Werkpunt {x.wp}</Link></> : <> {x.bron} {x.id}</>}</span></div>
    <div className="doen">{!x.wp && <label>Tegen<select value={s.tegen || 60} onChange={(e) => wijzig(x, { tegen: Number(e.target.value) })}>{TERMIJN.map((n) => <option key={n} value={n}>Dag {n}</option>)}</select></label>}<label>Wie<select value={s.wie} onChange={(e) => wijzig(x, { wie: e.target.value })}>{Object.entries(WIE).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label><label>Status<select value={s.status} onChange={(e) => wijzig(x, { status: e.target.value })}>{Object.entries(PSTATUS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label></div></li>; };
  const week = Math.min(13, Math.max(1, Math.ceil(dag / 7))), zorgen = Object.keys(POLS).filter((k) => pols[`${week}-${k}`] === 'fout' || (pols[`${week}-${k}`] === undefined && pols[`${week - 1}-${k}`] === 'fout'));
  const sterren = taken.filter((x) => x.ster && !r(x).prio && !af(r(x)));

  return (<><fieldset disabled={vast} className="plan"><legend className="weg-visueel">90-dagenplan</legend>
    <section className="planhoofd"><div><strong className="grootdag">{dag < 1 ? `Nog ${1 - dag} ${dag === 0 ? 'dag' : 'dagen'} tot dag 1` : dag > 90 ? 'Je 90 dagen zijn voorbij' : `Dag ${dag} van 90`}</strong>
      <p>{dag > 90 ? 'Werk je evaluatie af en kies je doelen voor het jaar.' : nuP.doel}</p><p className="klein">Dag 1 is {datum(start)}. {!vast && <button type="button" className="knoptekst" onClick={() => zetPas(!pas)}>Datum of situatie aanpassen</button>}</p></div>
      <div><strong className="getal">{klaar} van {alles.length} acties klaar</strong><div className="spoor" aria-hidden="true"><i className="turkoois" style={{ width: `${klaar / alles.length * 100}%` }} /></div>{laat.length > 0 && <p className="telaat">{laat.length} {laat.length === 1 ? 'actie is' : 'acties zijn'} te laat</p>}</div></section>
    {pas && <Start bedrijf={bedrijf} plan={plan} vast={vast} sluit={() => zetPas(false)} />}
    <div className="tijdlijn" role="img" aria-label={`Tijdlijn: ${dag < 1 ? 'nog niet gestart' : `dag ${Math.min(dag, 90)} van 90`}`}><div className="lijnbaan"><i style={{ width: `${Math.min(100, Math.max(0, dag / 90 * 100))}%` }} />{MIJLPALEN.map(([d]) => <b key={d} className={dag >= d ? 'voorbij' : ''} style={{ left: `${d / 90 * 100}%` }} />)}</div>
      <ol>{MIJLPALEN.map(([d, x]) => <li key={d}><strong>Dag {d}, {datum(datumVan(start, d))}</strong>{x}</li>)}</ol></div>
    <p className={`melding${m.mis ? ' mis' : ''}`} role="status" style={{ minHeight: 24 }}>{m.t}</p>

    <section className="deel"><h2>Je prioriteiten</h2><p className="intro">Hoogstens tien tegelijk. Klik op de ster bij een actie om ze hier te zetten.</p>
      {prio.length ? <ul className="taken">{prio.map((x) => taak(x))}</ul> : <p className="let" style={{ marginTop: 14 }}>Je hebt nog geen prioriteiten gekozen.</p>}
      {prio.length < MAXPRIO && sterren.length > 0 && <div className="tips"><h3>Hier zou ik mee beginnen</h3><div className="rij">{sterren.slice(0, 4).map((x) => <button type="button" className="knop stil" key={x.id} onClick={() => wijzig(x, { prio: true })}>{x.titel}</button>)}</div></div>}</section>

    <section className="deel"><h2>Je weekpols</h2><p className="intro">Geef elke week vier kleuren. Zo zie je op tijd waar het misloopt.</p>
      <div className="polsnu"><h3>Week {week}</h3>{Object.entries(POLS).map(([k, x]) => <fieldset className="keuze" key={k}><legend>{x.naam}</legend><div className="opties">{Object.entries(KLEUR).map(([c, t]) => <label key={c} className={`k-${c}`}><input type="radio" name={`pols-${k}`} checked={pols[`${week}-${k}`] === c} onChange={() => bewaar('pols', `${week}-${k}`, c, { actie: 'pols', week, thema: k, kleur: c })} />{t}</label>)}</div></fieldset>)}</div>
      {zorgen.map((k) => <p className="signaal" key={k}><strong>{POLS[k].naam}{pols[`${week - 1}-${k}`] === 'fout' && pols[`${week}-${k}`] === 'fout' ? ', al twee weken een probleem' : ''}.</strong> {POLS[k].tip}</p>)}
      <div className="schuif"><table className="polstabel"><thead><tr><th><span className="weg-visueel">Onderwerp</span></th>{Array.from({ length: 13 }, (_, i) => <th key={i} scope="col" className={i + 1 === week ? 'nu' : ''}><span className="weg-visueel">Week </span>{i + 1}</th>)}</tr></thead><tbody>{Object.entries(POLS).map(([k, x]) => <tr key={k}><th scope="row">{x.naam}</th>{Array.from({ length: 13 }, (_, i) => { const c = pols[`${i + 1}-${k}`]; return <td key={i}><i className={c ? `k-${c}` : ''} title={c ? `Week ${i + 1}: ${KLEUR[c]}` : ''}>{c === 'let' ? '!' : c === 'fout' ? '×' : ''}</i><span className="weg-visueel">{c ? KLEUR[c] : 'Nog niet ingevuld'}</span></td>; })}</tr>)}</tbody></table></div></section>

    <section className="deel"><h2>Uit je due diligence en rode vlaggen</h2>{acties.length ? <><p className="intro">Deze problemen wilde je na de overname oplossen. Kies tegen wanneer.</p><ul className="taken">{acties.map((x) => taak(x))}</ul></> : <p className="intro">Hier komen de problemen die je in de due diligence op <strong>Actie na overname</strong> zet. Ook rode vlaggen die je nog moet oplossen of bewust aanvaardt, verschijnen hier.</p>}</section>

    <section className="deel"><div className="rij uiteen"><h2>Je plan, stap voor stap</h2><button type="button" className="knoptekst" onClick={() => zetOpen(open.size === PERIODES.length ? new Set() : new Set(PERIODES.map((p) => p.id)))}>{open.size === PERIODES.length ? 'Alles sluiten' : 'Alles openen'}</button></div>
      <div className="periodes">{PERIODES.map((per) => { const t = taken.filter((x) => x.periode === per.id); if (!t.length) return null; const k = t.filter((x) => af(r(x))).length, o = open.has(per.id), l = t.filter((x) => laat.includes(x)).length; return <section key={per.id} className={per.id === nuP.id && dag <= 90 ? 'nu' : ''}><h3><button type="button" aria-expanded={o} onClick={() => { const s = new Set(open); o ? s.delete(per.id) : s.add(per.id); zetOpen(s); }}><span>{per.naam}{per.id === nuP.id && dag <= 90 && <em>Nu</em>}</span><span className="getal">{l > 0 && <span className="telaat">{l} te laat, </span>}{k} van {t.length} klaar</span></button></h3>{o && <><p className="klein">{per.doel} {datum(datumVan(start, per.van))}{per.tot !== per.van && ` tot ${datum(datumVan(start, per.tot))}`}.</p><ul className="taken">{t.map((x) => taak(x))}</ul></>}</section>; })}</div></section></fieldset>

    {!vast && <section className="deel ddstappen"><h2>Neem je plan mee</h2><ol>
      <li><h3>Je persoonlijke plan in Word</h3><p>Met jouw acties en datums, en met werkbladen voor teamgesprekken, klantenbezoeken, weekoverleg en evaluatie. Namen en notities schrijf je alleen hier.</p><button type="button" className="knop" onClick={() => maak('word')}>Maak mijn plan (Word)</button></li>
      <li><h3>Kasprognose voor 13 weken</h3><p>Vul in wat er binnenkomt en buitengaat. Je ziet meteen in welke week het krap wordt, ook als klanten later betalen.</p><a className="knop" href="/api/download?bestand=kasprognose">Download kasprognose (Excel)</a></li>
      <li><h3>Zet het in je agenda</h3><p>Je prioriteiten, je weekoverleg en dag 30, 60 en 90, voor Outlook, Google of Apple. Je bedrijf staat er alleen met zijn code in.</p><button type="button" className="knop stil" onClick={() => maak('agenda')}>Maak agendabestand</button></li></ol></section>}
  </>);
}
