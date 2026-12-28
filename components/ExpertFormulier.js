'use client';
import { useState } from 'react';
import { LIJSTEN, VELDEN } from '@/lib/expert';
import { stuur } from '@/lib/stuur';
import { tel } from '@/lib/meet';
export default function ExpertFormulier({ start = {}, bekend }) {
  const [a, zetA] = useState({ sector: [], regio: [], ...start }), [s, zet] = useState({});
  const kies = (k, v) => { zetA((o) => ({ ...o, [k]: v })); zet({}); };
  const wissel = (k, v) => zetA((o) => { const l = o[k].includes(v) ? o[k].filter((x) => x !== v) : [...o[k], v]; return l.length > LIJSTEN[k].max ? o : { ...o, [k]: l }; });
  if (s.klaar) return <div className="gelukt" role="status"><h3>Je aanvraag is verstuurd</h3><p>Je krijgt een bevestiging per mail. Ruben neemt contact met je op voor een eerste gesprek.</p></div>;
  const keuze = (k) => <fieldset className="keuze" key={k}><legend>{VELDEN[k].vraag}</legend><div className="opties">{VELDEN[k].opties.map((o) => <label key={o}><input type="radio" name={k} checked={a[k] === o} onChange={() => kies(k, o)} />{o}</label>)}</div></fieldset>;
  const lijst = (k) => <fieldset className="keuze" key={k}><legend>{LIJSTEN[k].vraag}{LIJSTEN[k].max < 5 && <small> Hoogstens {LIJSTEN[k].max}.</small>}</legend><div className="opties">{LIJSTEN[k].opties.map((o) => <label key={o}><input type="checkbox" checked={a[k].includes(o)} onChange={() => wissel(k, o)} />{o}</label>)}</div></fieldset>;
  return <form className="form expertform" onSubmit={async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); zet({ bezig: true }); const r = await stuur('expert', { ...a, naam: f.naam, email: f.email, telefoon: f.telefoon, bericht: f.bericht, website: f.website }); if (r.ok) tel('expert_aangevraagd'); zet(r.ok ? { klaar: true } : { fout: r.fout }); }}>
    {bekend && <p className="let">We vulden je koperprofiel al in. Pas aan wat niet klopt. Er vertrekt pas iets als jij op de knop klikt.</p>}
    {keuze('hulp')}{keuze('fase')}{keuze('termijn')}{keuze('inbreng')}
    {a.inbreng === 'Minder dan €50.000' && <p className="let">Met dit budget is een zoektraject meestal te vroeg. Doe eerst de <a href="/koperscan">koperscan</a>, of leg hieronder uit wie er mee investeert.</p>}
    {lijst('sector')}{lijst('regio')}
    <div className="twee"><label className="veld">Naam<input name="naam" type="text" autoComplete="name" required /></label><label className="veld">E-mailadres<input name="email" type="email" autoComplete="email" defaultValue={bekend || ''} required /></label></div>
    <label className="veld">Telefoon, als je liever gebeld wordt<input name="telefoon" type="tel" autoComplete="tel" /></label>
    <label className="veld">Wil je nog iets kwijt?<textarea name="bericht" rows={4} maxLength={1500} /></label><p className="klein onder">Vermeld geen naam of cijfers van een bedrijf dat je onderzoekt.</p>
    <div className="val" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    {s.fout && <p className="fout" role="alert">{s.fout}</p>}
    <div><button className="knop groot" disabled={s.bezig}>Vraag een gratis gesprek aan</button></div>
    <p className="klein">Je aanvraag gaat per mail naar Master M&amp;A en komt niet in onze database. Lees meer in onze <a href="/privacy">privacyverklaring</a>.</p></form>;
}
