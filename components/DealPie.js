'use client';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { BANK, BASIS, MIXEN, NAGEKEKEN, PMV, START, VENDOR, VOORBEELD, WINWIN, bouw, geld, komma, plan, schoon, toets, verkoper } from '@/lib/deal';
const LETTERS = ['A', 'B', 'C'];
const KLEUR = { bank: '#123c3e', pmv: '#e0b23c', vendor: '#42c5f1', familie: '#5bd9d1', vrienden: '#a9f0e4', partner: '#7a9c9a', eigen: '#17807a' };
const NAAM = { bank: 'Bank', pmv: 'PMV', vendor: 'Vendor loan', familie: 'Winwinlening familie', vrienden: 'Winwinlening vrienden', partner: 'Partner of investeerder', eigen: 'Eigen geld' };
const stukken = (b) => Object.keys(KLEUR).map((k) => [k, k === 'eigen' || k === 'partner' ? b.d[k] : b[k]]).filter(([, x]) => x > 0);

function Bedrag({ label, w, zet, hulp, min }) {
  const id = useId(), [t, zetT] = useState(null);
  const tekst = w ? (w < 0 ? '-' : '') + geld(Math.abs(w)).slice(1) : '';
  return <div className="bedrag"><label htmlFor={id}>{label}</label><div><span aria-hidden="true">€</span><input id={id} type="text" inputMode={min ? 'text' : 'numeric'} autoComplete="off" placeholder="0" aria-describedby={hulp ? `${id}h` : undefined} value={t ?? tekst}
    onChange={(e) => { const s = e.target.value, n = Number(s.replace(/\D/g, '').slice(0, 8)) * (min && s.trim().startsWith('-') ? -1 : 1); zetT(s === '-' && min ? '-' : null); zet(n); }} onBlur={() => zetT(null)} /></div>{hulp && <small id={`${id}h`}>{hulp}</small>}</div>;
}
function Schuif({ label, w, zet, min, max, stap, toon, hulp, kleur, uit }) {
  const id = useId();
  return <div className={`schuif2${uit ? ' uit' : ''}`}><div><label htmlFor={id}>{kleur && <i style={{ background: kleur }} />}{label}</label><output htmlFor={id}>{toon(w)}</output></div>
    <input id={id} type="range" min={min} max={Math.max(min, max)} step={stap} value={w} disabled={uit} aria-valuetext={toon(w)} aria-describedby={hulp ? `${id}h` : undefined} onChange={(e) => zet(Number(e.target.value))} />{hulp && <small id={`${id}h`}>{hulp}</small>}</div>;
}
function Keuze({ label, w, zet, opties, hulp }) {
  const naam = useId();
  return <fieldset className="keuze"><legend>{label}</legend><div className="opties">{opties.map(([v, t]) => <label key={String(v)}><input type="radio" name={naam} checked={w === v} onChange={() => zet(v)} />{t}</label>)}</div>{hulp && <small>{hulp}</small>}</fieldset>;
}
function Taart({ b, klein }) {
  const s = stukken(b), tot = s.reduce((a, [, x]) => a + x, 0) || 1, o = 2 * Math.PI * 74; let p = 0;
  return <><svg className="taart" viewBox="0 0 200 200" role="img" aria-label={`Deal pie: ${s.map(([k, x]) => `${NAAM[k]} ${geld(x)}`).join(', ')}`}>
    {s.map(([k, x]) => { const l = x / tot * o, v = p; p += l; return <circle key={k} cx="100" cy="100" r="74" fill="none" stroke={KLEUR[k]} strokeWidth="40" strokeDasharray={`${Math.max(0.5, l - (s.length > 1 ? 2 : 0))} ${o}`} strokeDashoffset={-v} transform="rotate(-90 100 100)" />; })}
    <text x="100" y="96" textAnchor="middle" fontSize="13">Nodig</text><text x="100" y="116" textAnchor="middle" fontSize="17" fontWeight="650">{geld(b.nodig)}</text></svg>
    {!klein && <ul className="legende">{s.map(([k, x]) => <li key={k}><i style={{ background: KLEUR[k] }} />{NAAM[k]}<b>{geld(x)}</b><span>{Math.round(x / tot * 100)}%</span></li>)}</ul>}</>;
}
function Vork({ b, d }) {
  const { laag, hoog } = b.w, punten = [['Jouw prijs', b.prijs, 'nu'], ...(d.vraag ? [['Vraagprijs', d.vraag, 'vraag']] : []), ...(d.max ? [['Jouw maximum', d.max, 'max']] : [])];
  const a = Math.min(laag || Infinity, ...punten.map((x) => x[1])) * 0.85, z = Math.max(hoog, ...punten.map((x) => x[1])) * 1.08, x = (v) => `${(v - a) / (z - a) * 100}%`;
  return <div className="vork"><div className="as" aria-hidden="true">{hoog > 0 && <i style={{ left: x(laag), width: `calc(${x(hoog)} - ${x(laag)} + 2px)` }} />}{punten.map(([n, v, k]) => <b key={k} className={k} style={{ left: x(v) }} />)}</div>
    <dl><div><dt><i className="w" />Waarde</dt><dd>{hoog > 0 ? `${geld(laag)} tot ${geld(hoog)}` : 'Nog geen waarde'}</dd></div>{punten.map(([n, v, k]) => <div key={k}><dt><i className={k} />{n}</dt><dd>{geld(v)}</dd></div>)}</dl></div>;
}

export default function DealPie({ code, vast }) {
  const SLEUTEL = `sso-deal-${code}`;
  const [d, zetD] = useState(START), [scen, zetScen] = useState({}), [klaar, zetKlaar] = useState(false), [m, zetM] = useState({ t: '' }), bestand = useRef(null);
  const laad = (x) => { zetD(schoon(x?.d)); zetScen(Object.fromEntries(LETTERS.filter((l) => x?.scen?.[l]).map((l) => [l, schoon(x.scen[l])]))); };
  useEffect(() => { try { const x = JSON.parse(localStorage.getItem(SLEUTEL)); if (x) laad(x); } catch {} zetKlaar(true); }, [SLEUTEL]);
  useEffect(() => { if (!klaar || vast) return; try { localStorage.setItem(SLEUTEL, JSON.stringify({ d, scen })); } catch { zetM({ t: 'Je browser kan dit niet bewaren. Bewaar je simulatie als bestand.', mis: true }); } }, [d, scen, klaar, vast, SLEUTEL]);
  const zet = (k) => (v) => zetD((o) => ({ ...o, [k]: v }));
  const { b, p, dal, lijst } = useMemo(() => { const b = bouw(d); if (b.leeg) return { b }; const p = plan(b), dal = plan(b, 0.1); return { b, p, dal, lijst: toets(b, p, dal) }; }, [d]);
  const aand = d.vorm === 'aandelen', leeg = b.leeg, ergste = lijst?.some((x) => x[0] === 'fout') ? 'fout' : lijst?.some((x) => x[0] === 'let') ? 'let' : 'ok';
  const kolommen = LETTERS.filter((l) => scen[l]).map((l) => { const x = bouw(scen[l]); return x.leeg ? null : { l, b: x, v: verkoper(x), p: plan(x), dal: plan(x, 0.1) }; }).filter(Boolean);

  function download(blob, naam) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = naam; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  async function word(k) { zetM({ t: 'Je voorstel wordt gemaakt…' }); try { const { maakWord } = await import('@/lib/voorstel'); download(await maakWord(k.b), `Voorstel ${code} scenario ${k.l}.docx`); zetM({ t: `Voorstel ${k.l} staat bij je downloads. Vul de gele velden in.` }); } catch { zetM({ t: 'Het Word-bestand maken lukte niet. Probeer het opnieuw.', mis: true }); } }
  async function open(e) { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { if (f.size > 100000) throw 0; const x = JSON.parse(await f.text()); if (x.soort !== 'deal-pie') throw 0; laad(x); zetM({ t: 'Je simulatie is geopend.' }); } catch { zetM({ t: 'Dit is geen simulatie van deze tool. Kies het bestand dat je hier eerder bewaarde.', mis: true }); } }
  if (!klaar) return <p className="intro">Laden…</p>;

  return (<fieldset className="deal" disabled={vast}><legend className="weg-visueel">Waarde en deal pie</legend>
    <div className="rij" style={{ marginBottom: 8 }}><button type="button" className="knop stil" onClick={() => { zetD(VOORBEELD); zetM({ t: 'Het voorbeeld uit het boek is ingevuld. Je scenario’s bleven staan.' }); }}>Vul een voorbeeld in</button>
      <button type="button" className="knop stil" onClick={() => download(new Blob([JSON.stringify({ soort: 'deal-pie', d, scen })], { type: 'application/json' }), `Deal pie ${code}.json`)}>Bewaar als bestand</button>
      <button type="button" className="knop stil" onClick={() => bestand.current.click()}>Open een bestand</button><input ref={bestand} type="file" accept=".json,application/json" hidden onChange={open} />
      <button type="button" className="knop stil" onClick={() => { zetD(START); zetM({ t: 'De invoer is leeg. Je scenario’s bleven staan.' }); }}>Begin opnieuw</button></div>
    <p className={m.mis ? 'fout' : 'klein'} role="status" style={{ minHeight: 22 }}>{m.t}</p>

    <section className="stap"><h2>1. Wat is het bedrijf waard?</h2>
      <Keuze label="Wat koop je?" w={d.vorm} zet={zet('vorm')} opties={[['aandelen', 'De aandelen'], ['handelsfonds', 'Het handelsfonds']]} hulp={aand ? 'Je koopt de vennootschap met alles erin, ook haar schulden en haar verleden.' : 'Je koopt activa, klanten en activiteit. Schulden en cash blijven normaal bij de verkoper. Je hebt dus zelf werkkapitaal nodig.'} />
      <div className="raster">
        <Bedrag label="EBITDA drie jaar geleden" w={d.e1} zet={zet('e1')} min hulp="Weegt 1 keer mee" /><Bedrag label="EBITDA twee jaar geleden" w={d.e2} zet={zet('e2')} min hulp="Weegt 2 keer mee" /><Bedrag label="EBITDA vorig jaar" w={d.e3} zet={zet('e3')} min hulp="Weegt 3 keer mee" />
        <Bedrag label="Correctie per jaar (+ of -)" w={d.corr} zet={zet('corr')} min hulp="Haal eenmalige posten eruit en reken met een marktconform loon voor jou." />
        {aand && <><Bedrag label="Financiële schulden" w={d.schuld} zet={zet('schuld')} hulp="Gaan van de waarde af" /><Bedrag label="Cash" w={d.cash} zet={zet('cash')} hulp="Komt bij de waarde" /></>}
        <Bedrag label={aand ? 'Gecorrigeerd eigen vermogen' : 'Waarde van de activa'} w={d.intr} zet={zet('intr')} hulp="Mag leeg blijven. Dan telt alleen de EBITDA." />
        <Bedrag label="Vraagprijs van de verkoper" w={d.vraag} zet={zet('vraag')} hulp="Mag leeg blijven" />
      </div>
      <div className="raster breed"><Schuif label="Laagste multiple" w={d.laag} zet={zet('laag')} min={1} max={8} stap={0.5} toon={(x) => `${komma(x)} keer`} hulp="In je boek: 2 tot 4 keer de EBITDA" /><Schuif label="Hoogste multiple" w={d.hoog} zet={zet('hoog')} min={1} max={8} stap={0.5} toon={(x) => `${komma(x)} keer`} hulp={Math.max(d.hoog, d.laag) > 4 ? 'Boven 4 keer is moeilijk te financieren.' : 'Boven 4 keer wordt financieren moeilijk.'} />
        {d.intr > 0 && <Schuif label={aand ? 'Gewicht van het eigen vermogen' : 'Gewicht van de activa'} w={d.gewicht} zet={zet('gewicht')} min={0} max={50} stap={5} toon={(x) => `${x}%`} hulp="De rest van de waarde komt van de EBITDA." />}</div>
      {!leeg && <><Vork b={b} d={d} />{b.w.ebitda > 0 && <p className="klein">Genormaliseerde EBITDA: <strong>{geld(b.w.ebitda)}</strong>. Je prijs is {komma((b.prijs - b.w.brug) / b.w.ebitda)} keer de EBITDA{aand ? ', schulden en cash meegerekend' : ''}.</p>}</>}
      <div className="maximum"><Bedrag label="Jouw maximumprijs" w={d.max} zet={zet('max')} /><p><strong>Leg dit bedrag vast voor je begint te schuiven.</strong> Ga je erboven, dan waarschuwt de tool. Het komt nooit in je voorstel aan de verkoper.</p></div>
    </section>

    <section className="stap"><h2>2. Bak je deal pie</h2>
      {leeg ? <p className="let">Vul in stap 1 minstens een EBITDA of de vraagprijs in. Of speel eerst met het voorbeeld.</p> : <>
      <p className="intro">Schuif tot het klopt. De bank betaalt altijd de rest. Elke grens past zich aan aan wat je kiest.</p>
      <div className="mixen">{Object.entries(MIXEN).map(([k, x]) => <button type="button" key={k} onClick={() => zetD((o) => ({ ...o, ...x.zet }))}><strong>{x.naam}</strong><span>{x.uitleg}</span></button>)}</div>
      <div className="bakken"><div className="regelaars">
        <h3>De prijs</h3>
        <Schuif label="Prijs" w={b.prijs} zet={zet('prijs')} min={b.pMin} max={b.pMax} stap={b.stap} toon={geld} hulp={b.w.hoog > 0 ? b.prijs > b.w.hoog ? 'Boven je berekende waarde' : b.prijs < b.w.laag ? 'Onder je berekende waarde. Je boek start ongeveer 20% lager.' : 'Binnen je berekende waarde' : ''} />
        <Schuif label="Kosten" w={d.kosten} zet={zet('kosten')} min={0} max={20} stap={0.5} toon={(x) => `${komma(x)}% of ${geld(b.kosten)}`} hulp={aand ? 'Advies, due diligence, bank en notaris.' : 'Advies, due diligence en bank. Zit er een pand in? Tel dan de registratierechten mee.'} />
        <Bedrag label="Extra werkkapitaal" w={d.werk} zet={zet('werk')} hulp={aand ? 'Geld dat je na de closing meteen nodig hebt' : 'Voor voorraad, lonen en leveranciers in de eerste maanden'} />
        <h3>Wat jij inbrengt</h3>
        <div className="raster twee"><Bedrag label="Eigen geld" w={d.eigen} zet={zet('eigen')} /><Bedrag label="Partner of investeerder" w={d.partner} zet={zet('partner')} hulp="Wordt mee aandeelhouder" />
          <Bedrag label="Winwinlening van familie" w={d.familie} zet={zet('familie')} hulp="Ouders, kinderen, broers, zussen, grootouders" /><Bedrag label="Winwinlening van vrienden" w={d.vrienden} zet={zet('vrienden')} hulp="Telt bij PMV niet als eigen inbreng" /></div>
        {d.familie + d.vrienden > WINWIN.max && <p className="signaal">Samen kun je hoogstens {geld(WINWIN.max)} met Winwinleningen ophalen. De tool rekent met dat maximum.</p>}
        {b.winwin > 0 && <details><summary>Voorwaarden van je Winwinlening</summary><Schuif label="Rente" w={d.wwRente} zet={zet('wwRente')} min={WINWIN.rente[0]} max={WINWIN.rente[1]} stap={0.25} toon={(x) => `${komma(x, 2)}%`} hulp={`Grenzen van ${WINWIN.jaar}. Eind januari komt de nieuwe rente.`} /><Schuif label="Looptijd" w={d.wwJaren} zet={zet('wwJaren')} min={5} max={10} stap={1} toon={(x) => `${x} jaar`} hulp="Hier: elk jaar rente, alles terug op het einde. Dat vraagt PMV om ze als eigen inbreng te tellen." /></details>}
        <h3>De verkoper</h3>
        <Schuif kleur={KLEUR.vendor} label="Vendor loan" w={d.vendor} zet={zet('vendor')} min={0} max={VENDOR.max} stap={1} toon={(x) => `${x}% of ${geld(b.vendor)}`} hulp="Gangbaar is 15 tot 20%, 30% is het maximum." />
        {d.vendor > 0 && <details><summary>Voorwaarden van je vendor loan</summary><Schuif label="Rente" w={d.vRente} zet={zet('vRente')} min={5} max={7} stap={0.25} toon={(x) => `${komma(x, 2)}%`} /><Schuif label="Looptijd" w={d.vJaren} zet={zet('vJaren')} min={5} max={7} stap={1} toon={(x) => `${x} jaar`} /><Keuze label="Terugbetaling" w={d.vAfl} zet={zet('vAfl')} opties={[['gelijk', 'Elke maand een deel'], ['einde', 'Alleen rente, kapitaal op het einde']]} hulp="Een bank vraagt vaak dat de verkoper later terugbetaald wordt dan zijzelf." /></details>}
        <Keuze label="Earn-out" w={d.earn} zet={zet('earn')} opties={[[false, 'Nee'], [true, 'Ja']]} />
        {d.earn && <div className="inzet"><Schuif label="Deel van de prijs" w={d.earnPct} zet={zet('earnPct')} min={10} max={30} stap={1} toon={(x) => `${x}% of ${geld(b.earn)}`} hulp="Tussen 10 en 30%. Je betaalt dit alleen bij resultaat." />
          <Keuze label="Betalen in" w={d.schijven} zet={zet('schijven')} opties={[[1, '1 schijf'], [2, '2 schijven'], [3, '3 schijven']]} hulp={`${d.schijven === 1 ? 'Na jaar 1' : `Telkens na afloop van een jaar`}: ${geld(b.earn / d.schijven)} per schijf.`} />
          <Keuze label="Waarop leg je ze vast?" w={d.basis} zet={zet('basis')} opties={Object.entries(BASIS).map(([k, x]) => [k, x.naam])} hulp={`${BASIS[d.basis].trap ? 'Vanaf 80% van het doel betaal je de helft, vanaf 100% alles. ' : 'Je betaalt alles of niets. '}${BASIS[d.basis].tip}`} /></div>}
        <Keuze label="Blijft de verkoper aan boord?" w={d.blijft} zet={zet('blijft')} opties={[[0, 'Nee'], [1, '1 jaar'], [2, '2 jaar']]} hulp={d.earn && d.blijft ? 'Laat nakijken hoe de earn-out belast wordt als de verkoper blijft werken. Koppel ze niet aan zijn werk, maar aan het resultaat.' : ''} />
        <h3>PMV en de bank</h3>
        <Keuze label="Lening van PMV" w={d.pmv} zet={zet('pmv')} opties={Object.entries(PMV).map(([k, x]) => [k, x.naam])} hulp={PMV[d.pmv].uitleg} />
        {d.pmv !== 'geen' && <div className="inzet"><Schuif kleur={KLEUR.pmv} label={PMV[d.pmv].naam} w={b.pmv} zet={zet('pmvBedrag')} min={b.pmvMax ? b.pmvMin : 0} max={b.pmvMax} stap={2500} toon={geld} uit={!b.pmvMax} hulp={b.reden} />{b.pmv > 0 && <Schuif label="Looptijd" w={d.pmvJaren} zet={zet('pmvJaren')} min={3} max={10} stap={1} toon={(x) => `${x} jaar`} hulp={`Vaste rente van ${komma(PMV[d.pmv].rente, 2)}%${PMV[d.pmv].uitstel ? ', het eerste jaar alleen rente' : ''}.`} />}</div>}
        <Keuze label="Eigen inbreng die je bank vraagt" w={d.eis} zet={zet('eis')} opties={BANK.trappen.map((x) => [x, `${x}%`])} hulp={d.eis < 20 ? 'Onder 20% volgt een bank alleen bij een sterk dossier en extra waarborgen.' : 'Vendor loan, Winwinlening en PMV tellen vaak mee als quasi-eigen inbreng. Vraag het aan je bank.'} />
        <details><summary>Voorwaarden van je bank</summary><Schuif label="Rente" w={d.bankRente} zet={zet('bankRente')} min={1} max={10} stap={0.25} toon={(x) => `${komma(x, 2)}%`} hulp="Vraag de rente van vandaag aan je bank." /><Schuif label="Looptijd" w={d.bankJaren} zet={zet('bankJaren')} min={3} max={12} stap={1} toon={(x) => `${x} jaar`} hulp="Voor een overname vaak 7 jaar" /></details>
      </div>
      <aside className="uitkomst"><Taart b={b} />{b.earn > 0 && <p className="klein">De earn-out van {geld(b.earn)} zit niet in de taart. Die betaal je later.</p>}
        <ul className="toets" aria-live="polite">{lijst.map(([s, t]) => <li key={t.slice(0, 24)} className={s}>{t}</li>)}</ul></aside></div>
      <p className={`strip ${ergste}`} aria-hidden="true"><span>Bank<b>{geld(b.bank)}</b></span><span>Eigen inbreng<b>{komma(b.quasiPct)}%</b></span><span>Jaarlast<b>{b.w.ebitda > 0 ? `${komma(p.dekking, 2)} keer` : '-'}</b></span></p></>}
    </section>

    {!leeg && <section className="stap"><h2>3. Kan het bedrijf dit betalen?</h2>
      <div className="raster"><Bedrag label="Omzet per jaar" w={d.omzet} zet={zet('omzet')} hulp="Voor de test met 10% minder omzet" /><Bedrag label="Investeringen per jaar" w={d.invest} zet={zet('invest')} hulp="Vervanging van materiaal en machines" />{aand && <Bedrag label="Bestaande leningen per jaar" w={d.bestaand} zet={zet('bestaand')} hulp="Kapitaal en rente die blijven lopen" />}<Bedrag label="Groeibudget per jaar" w={d.groei} zet={zet('groei')} hulp="Wat jij in groei wilt steken" /></div>
      {d.omzet > 0 && <div className="raster breed"><Schuif label="Brutomarge" w={d.brutomarge} zet={zet('brutomarge')} min={0} max={100} stap={1} toon={(x) => `${x}%`} hulp={`10% minder omzet kost het bedrijf dan ${geld(d.omzet * d.brutomarge / 1000)} per jaar.`} /></div>}
      {b.w.ebitda > 0 ? <><div className="schuif"><table className="tabel jaren"><thead><tr><th>Jaar</th><th>Beschikbaar</th><th>Bank</th>{b.pmv > 0 && <th>PMV</th>}{b.vendor > 0 && <th>Vendor loan</th>}{b.winwin > 0 && <th>Winwin</th>}{b.earn > 0 && <th>Earn-out</th>}<th>Blijft over</th><th>Kas samen</th>{d.omzet > 0 && <th>Kas bij 10% minder</th>}</tr></thead><tbody>
        {p.jaren.map((x, i) => <tr key={x.jaar}><td>{x.jaar}</td><td>{geld(x.vrij)}</td><td>{geld(x.bank)}</td>{b.pmv > 0 && <td>{geld(x.pmv)}</td>}{b.vendor > 0 && <td>{geld(x.vendor)}</td>}{b.winwin > 0 && <td>{geld(x.winwin)}</td>}{b.earn > 0 && <td>{geld(x.earn)}</td>}<td className={x.over < 0 ? 'telaat' : ''}>{geld(x.over)}</td><td className={x.kas < 0 ? 'telaat' : ''}>{geld(x.kas)}</td>{d.omzet > 0 && <td className={dal.jaren[i].kas < 0 ? 'telaat' : ''}>{geld(dal.jaren[i].kas)}</td>}</tr>)}</tbody></table></div>
        <p className="klein" style={{ marginTop: 10, maxWidth: '85ch' }}>Beschikbaar is de EBITDA na 25% belasting, investeringen, groei{aand ? ' en bestaande leningen' : ''}. {aand ? 'Bij aandelen rekent de tool geen belastingvoordeel op de rente van je overnamelening.' : 'Bij een handelsfonds rekent de tool met een afschrijving van de prijs op 10 jaar en met aftrekbare rente.'} Bij 10% minder omzet blijven alle vaste kosten staan. Dit is een vereenvoudigde berekening. Laat ze nakijken door je boekhouder.</p></> : <p className="let">Vul in stap 1 de EBITDA in.</p>}
    </section>}

    {!leeg && <section className="stap"><h2>4. Maak je voorstel</h2><p className="intro">Bewaar tot drie scenario’s en bekijk ze door de ogen van de verkoper. Een hogere prijs met een earn-out kan aantrekkelijker zijn dan een lagere prijs in één keer, of net niet.</p>
      <div className="rij" style={{ marginTop: 14 }}>{LETTERS.map((l) => <button type="button" key={l} className={`knop ${scen[l] ? 'stil' : ''}`} disabled={b.teveel > 0} onClick={() => { zetScen((s) => ({ ...s, [l]: { ...d, prijs: b.prijs } })); zetM({ t: `Scenario ${l} is bewaard.` }); }}>{scen[l] ? `Vervang ${l} door deze mix` : `Bewaar als ${l}`}</button>)}{b.teveel > 0 && <span className="telaat">Los eerst het teveel in je deal pie op.</span>}</div>
      {kolommen.length > 0 && <div className="schuif"><table className="tabel scen"><thead><tr><th>Voor de verkoper</th>{kolommen.map((k) => <th key={k.l}>Scenario {k.l}</th>)}</tr></thead><tbody>
        {[['Prijs', (k) => geld(k.b.prijs)], ['Bij de closing', (k) => geld(k.v.closing)], ['Later, als lening', (k) => geld(k.v.vendor)], ['Rente daarop', (k) => geld(k.v.rente)], ['Alleen bij resultaat', (k) => geld(k.v.earn)], ['Laatste betaling', (k) => (k.v.laatste ? `Na ${k.v.laatste} jaar` : 'Bij de closing')], ['Blijft aan boord', (k) => ['Nee', '1 jaar', '2 jaar'][k.b.d.blijft]]].map(([n, f]) => <tr key={n}><td>{n}</td>{kolommen.map((k) => <td key={k.l}>{f(k)}</td>)}</tr>)}
        <tr className="tussen"><th>Voor jou</th>{kolommen.map((k) => <th key={k.l} />)}</tr>
        {[['Bank', (k) => geld(k.b.bank)], ['(Quasi-)eigen inbreng', (k) => `${komma(k.b.quasiPct)}%`], ['Jaarlast in het zwaarste jaar', (k) => (k.b.w.ebitda > 0 ? <span className={k.p.staat === 'fout' ? 'telaat' : ''}>{k.p.tekort ? `Tekort in jaar ${k.p.tekort.jaar}` : `${komma(k.p.dekking, 2)} keer gedekt`}</span> : 'Geen EBITDA')], ['Tegenover je maximum', (k) => (!k.b.d.max ? 'Geen maximum' : k.b.prijs > k.b.d.max ? <span className="telaat">{geld(k.b.prijs - k.b.d.max)} erboven</span> : `${geld(k.b.d.max - k.b.prijs)} eronder`)]].map(([n, f]) => <tr key={n}><td>{n}</td>{kolommen.map((k) => <td key={k.l}>{f(k)}</td>)}</tr>)}
        <tr><td />{kolommen.map((k) => <td key={k.l}><div className="knoppen"><button type="button" className="knop" onClick={() => word(k)}>Maak voorstel (Word)</button><button type="button" className="knop stil" onClick={() => { zetD(schoon(scen[k.l])); zetM({ t: `Scenario ${k.l} staat weer in je deal pie.` }); }}>Speel verder met {k.l}</button></div></td>)}</tr></tbody></table></div>}
      <p className="let" style={{ marginTop: 18 }}>In het voorstel staan alleen de prijs en de betaling. Je maximumprijs, je waardeberekening, je bank en je eigen middelen staan er niet in. Laat het nakijken door je adviseur voor je het afgeeft.</p></section>}
    <p className="klein" style={{ marginTop: 36, maxWidth: '85ch' }}>Voorwaarden van PMV en de Winwinlening nagekeken op {NAGEKEKEN}, op basis van informatie van PMV en VLAIO. Ze kunnen wijzigen. Vraag altijd een bevestiging voor je een bod doet. Deze tool geeft geen persoonlijk advies.</p>
  </fieldset>);
}
