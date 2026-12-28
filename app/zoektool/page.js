import Link from 'next/link';
import Kop from '@/components/Kop';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import ToolBalk from '@/components/ToolBalk';
import Weekteller, { Brieven, Kopieer } from '@/components/Zoektool';
import { eisGebruiker } from '@/lib/auth';
import { leesBedrijven, leesProfiel, leesZoek } from '@/lib/lees';
import { PLEKKEN, POSTCODES, SECTOREN, opdrachten, pitch } from '@/lib/zoek';
export const metadata = { title: 'Zoektool' };
export const dynamic = 'force-dynamic';
export default async function Pagina() {
  const u = await eisGebruiker();
  const [p, z, bedrijven] = await Promise.all([leesProfiel(u.id), leesZoek(u.id), leesBedrijven(u.id)]);
  const sectoren = (p.sector || []).filter((x) => SECTOREN[x]), regio = p.regio || [], zoek = opdrachten(p), vandaag = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Brussels' }).format(new Date());
  const feit = [['Sector', (p.sector || []).join(', ')], ['Regio', regio.join(', ')], ['Omzet', p.omzet], ['Medewerkers', p.team], ['Klanten', p.klanten]];
  return (<><Kop /><main className="vol"><ToolBalk nu="/zoektool" />
    <h1>Zoektool</h1><p className="intro">Van een breed idee naar een korte lijst van bedrijven die bij je passen. Hier vind je waar en hoe je zoekt. De namen hou je in Excel bij, op je eigen computer.</p>
    {!u.toegang && <p className="let" style={{ marginTop: 24 }}>Je toegang is afgelopen. Je kunt alles nog bekijken, maar niet meer wijzigen of downloaden.</p>}

    <section className="deel"><div className="rij uiteen"><h2>1. Wat je zoekt</h2><Link href="/profiel">Pas je profiel aan</Link></div>
      <dl className="feiten">{feit.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || <span className="telaat">Nog kiezen</span>}</dd></div>)}</dl>
      {(!sectoren.length || !regio.length) && <p className="let">Kies in je profiel minstens één sector en één regio. Dan krijg je hier je eigen codes en zoekopdrachten.</p>}
      <div className="pitch"><h3>Je pitch</h3><p>{pitch(p)}</p><Kopieer tekst={pitch(p)} label="Kopieer je pitch" /></div></section>

    <section className="deel"><h2>2. Waar je zoekt</h2><div className="plekken">{PLEKKEN.map((g) => <div key={g.naam}><h3>{g.naam}</h3><p className="klein">{g.uitleg}</p><ul>{g.links.map(([n, l, t]) => <li key={n}><a href={l} target="_blank" rel="noopener noreferrer">{n}<span className="weg-visueel"> (opent in een nieuw venster)</span></a><span>{t}</span></li>)}</ul></div>)}</div>
      {sectoren.length > 0 && <><h3 className="tussen">Codes voor de KBO</h3><p className="intro">Klik in de KBO op het zoeken van een Nacebelcode en tik een van deze codes in. Kies daarna een gemeente met haar buurgemeenten.</p>
        <div className="nace">{sectoren.map((x) => <div key={x}><h4>{x}</h4><ul>{SECTOREN[x].codes.map(([c, t]) => <li key={c}><b>{c}</b>{t}</li>)}</ul><p className="klein">Praat ook met {SECTOREN[x].wie}.</p></div>)}</div>
        {regio.some((r) => POSTCODES[r]) && <p className="klein" style={{ marginTop: 14 }}>Postcodes: {regio.filter((r) => POSTCODES[r]).map((r) => `${r} ${POSTCODES[r]}`).join('; ')}.</p>}
        <p className="let" style={{ marginTop: 14 }}>Bekijk bedrijven in de KBO één voor één. Je mag er geen lijsten automatisch uit kopiëren. Heb je een grote lijst nodig, gebruik dan het gratis bestand KBO Open Data of een betaalde databank.</p>
        <h3 className="tussen">Zoekopdrachten voor Google</h3><p className="intro">Zoek niet op “bedrijf te koop”. Zoek op tekens dat een eigenaar aan de volgende stap denkt. Verander het jaartal, de gemeente en het woord.</p>
        <ul className="opdrachten">{zoek.map((q) => <li key={q}><code>{q}</code><span className="rij"><a href={`https://www.google.be/search?q=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer">Zoek<span className="weg-visueel"> in Google naar {q}</span></a><Kopieer tekst={q} /></span></li>)}</ul></>}</section>

    {u.toegang && <section className="deel ddstappen"><h2>3. Je longlist en je brieven</h2><ol>
      <li><h3>Zet alles op je longlist</h3><p>Een Excel-bestand voor 300 bedrijven. Je vult je filters in, scoort snel en ziet meteen je tien beste kandidaten.</p><a className="knop" href="/api/download?bestand=longlist">Download longlist (Excel)</a></li>
      <li><h3>Spreek eigenaars aan</h3><p>Drie brieven, een belscript, berichten voor je netwerk en vragen voor de eerste koffie. Je zoekprofiel is al ingevuld.</p><Brieven profiel={{ sector: p.sector, regio: p.regio, team: p.team }} /></li>
      <li><h3>Onderzoek je beste kandidaten</h3><p>Komt een bedrijf op je shortlist? Voeg het hier toe onder een code. Je hebt nu {bedrijven.length} {bedrijven.length === 1 ? 'bedrijf' : 'bedrijven'} in de tool.</p><NieuwBedrijf /></li></ol></section>}

    <section className="deel"><h2>4. Volg je zoektocht op</h2><p className="intro" style={{ marginBottom: 14 }}>Vul elke week vier aantallen in. Dan zie je waar je zoektocht vastloopt.</p>
      <Weekteller weken0={z.weken} tempo0={z.tempo} vandaag={vandaag} heeftBedrijf={bedrijven.length > 0} vast={!u.toegang} /></section>
    <section className="deel"><h2>Kom je niet verder?</h2><p className="intro">Master M&amp;A kan met je meezoeken en eigenaars discreet aanspreken. Je koperprofiel is dan al ingevuld.</p><p style={{ marginTop: 14 }}><a className="knop stil" href="/expert">Zoek samen met een expert</a></p></section>
    <p className="klein" style={{ marginTop: 32, maxWidth: '75ch' }}>De tool zoekt zelf geen bedrijven en bewaart geen namen, alleen je aantallen per week. De methode staat in etappe 8 en 11 van je boek (blz. 65 tot 69 en 91 tot 98). Codes volgens NACE-BEL 2025.</p>
  </main></>);
}
