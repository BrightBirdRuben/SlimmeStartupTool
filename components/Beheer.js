'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { stuur } from '@/lib/stuur';
import { datum } from '@/lib/toon';
import { bedrag } from '@/lib/bedrijf';
const STATUS = { nieuw: 'Nog niet gestart', actief: 'Actief', stil: '30 dagen stil', afgelopen: 'Afgelopen', geblokkeerd: 'Geblokkeerd' };
const VERVALLEN = { onderneming: 'Onderneming, geen herroepingsrecht.', termijn: 'Meer dan 14 dagen na de bestelling.', download: 'Recht vervallen: er is al gedownload.' };
const mv = (n, een, meer) => `${n} ${n === 1 ? een : meer}`;

export default function Beheer({ klanten, bestellingen, cijfers, mail, mollie }) {
  const [link, zetLink] = useState(null); const [fout, zetFout] = useState(''); const [vraag, zetVraag] = useState(null); const [wijzig, zetWijzig] = useState(null); const [kopie, zetKopie] = useState(false); const [zoek, zetZoek] = useState(''); const [filter, zetFilter] = useState('');
  const router = useRouter();
  async function doe(d, email) {
    zetFout(''); zetVraag(null);
    const r = await stuur('beheer', d);
    if (!r.ok) { zetFout(r.fout); return false; }
    if (r.link) { zetKopie(false); zetLink({ url: r.link, email: r.email || email, gemaild: r.gemaild }); }
    router.refresh(); return true;
  }
  const binnenkort = klanten.filter((k) => ['actief', 'stil', 'nieuw'].includes(k.status) && k.rest <= 30).length;
  const taken = [
    cijfers.open && [mv(cijfers.open, 'bestelling wacht', 'bestellingen wachten') + ' op betaling', '#bestellingen'],
    cijfers.factuur && [mv(cijfers.factuur, 'bestelling', 'bestellingen') + ' te factureren', '#bestellingen'],
    cijfers.herroepen && [mv(cijfers.herroepen, 'herroeping', 'herroepingen') + ' te behandelen', '#bestellingen'],
    binnenkort && [`${mv(binnenkort, 'toegang loopt', 'toegangen lopen')} af binnen 30 dagen`, '#klanten'],
  ].filter(Boolean);
  const lijst = klanten.filter((k) => (!filter || k.status === filter) && `${k.naam || ''} ${k.email}`.toLowerCase().includes(zoek.trim().toLowerCase()));

  return (<>
    {!mail && <p className="let" style={{ marginTop: 24 }}>Mails staan nog uit. Voeg in Vercel BREVO_API_KEY en SENDER_EMAIL toe en start een nieuwe deployment. Tot dan stuur je de links zelf door.</p>}
    <section className="overzicht" aria-label="Overzicht">
      <dl><div><dt>Actieve klanten</dt><dd>{klanten.filter((k) => k.status === 'actief').length}<small>van {klanten.length}</small></dd></div><div><dt>Omzet deze maand</dt><dd>{bedrag(cijfers.omzet)}<small>incl. btw</small></dd></div><div><dt>Boek aangevraagd</dt><dd>{cijfers.boek}<small>in 30 dagen, {cijfers.boek_ok} bevestigd</small></dd></div></dl>
      <div><h2>Te doen</h2>{taken.length ? <ul>{taken.map(([t, h]) => <li key={t}><a href={h}>{t}</a></li>)}</ul> : <p>Niets, alles is bij.</p>}</div>
    </section>
    {fout && <p className="fout" role="alert" style={{ marginTop: 20 }}>{fout}</p>}
    {link && <div className="let" style={{ marginTop: 20 }}><p>{link.gemaild ? <><strong>{link.email}</strong> kreeg een mail met een aanmeldlink. Komt die niet aan, stuur dan deze reservelink. </> : <>Er is geen mail vertrokken. Stuur deze link zelf naar <strong>{link.email}</strong>. </>}Ze werkt één keer en blijft 7 dagen geldig.</p>
      <div className="rij" style={{ marginTop: 10 }}><input className="linkveld" style={{ flex: '1 1 300px' }} type="text" readOnly value={link.url} aria-label="Aanmeldlink" onFocus={(e) => e.target.select()} />
        <button className="knop" onClick={async () => { try { await navigator.clipboard.writeText(link.url); zetKopie(true); } catch {} }}>{kopie ? 'Gekopieerd' : 'Kopieer link'}</button></div></div>}

    <section className="deel" id="bestellingen"><div className="rij uiteen"><h2>Bestellingen ({bestellingen.length})</h2>{bestellingen.length > 0 && <a className="knop stil" href="/api/beheer/bestellingen">Download voor de boekhouder (CSV)</a>}</div>
      <p className="klein">{mollie === 'live' ? 'Mollie is actief: na een betaling krijgt de klant automatisch toegang.' : mollie === 'test' ? <><strong>Mollie staat in testmodus.</strong> Alleen jij kunt een testbetaling doen, via de <a href="/bestellen">bestelpagina</a>. Bezoekers bestellen nog zonder online betaling. Vervang de testsleutel in Vercel door de livesleutel om te starten.</> : mollie === 'fout' ? <strong>De waarde van MOLLIE_API_KEY klopt niet. Ze moet beginnen met test_ of live_.</strong> : 'Mollie is nog niet gekoppeld. Stuur zelf de betaalgegevens en klik na de betaling op de knop.'}</p>
      {bestellingen.length > 0 && <div className="schuif"><table className="tabel"><thead><tr><th>Bestelling</th><th>Klant</th><th>Bedrag</th><th>Status</th><th>Factuur</th></tr></thead><tbody>{bestellingen.map((b) => <tr key={b.id}>
        <td>{b.nr}<div className="klein">{datum(b.datum)}</div>{b.nr.startsWith('TEST-') && <button className="knoptekst" onClick={() => doe({ actie: 'wistest', id: b.id })}>Wis testbestelling</button>}</td><td>{b.voornaam} {b.naam}<div className="klein">{b.email}</div><div className="klein">{b.bedrijf ? `${b.bedrijf}, ${b.btw}` : 'Particulier'}, {b.straat}, {b.postcode} {b.gemeente}</div></td><td className="getal">{bedrag(b.bedrag)}</td>
        <td>{b.status === 'geannuleerd' ? 'Geannuleerd' : b.status === 'betaald' ? (b.terugbetaald ? 'Terugbetaald' : 'Betaald') : <span className="rij"><button className="knop" onClick={() => doe({ actie: 'betaald', id: b.id }, b.email)}>Betaald, geef toegang</button><button className="knoptekst" onClick={() => doe({ actie: 'annuleer', id: b.id })}>Annuleer</button></span>}
          {b.herroepen && <div className={b.terugbetaald || b.afgewezen ? 'klein' : 'telaat klein'}>Herroepen op {datum(b.herroepen)}{b.afgewezen ? ', afgewezen' : b.status === 'betaald' && !b.terugbetaald && (b.vervallen ? `. ${VERVALLEN[b.vervallen]} Antwoord uiterlijk op ${datum(b.terug_voor)}.` : `, uiterlijk terugbetalen op ${datum(b.terug_voor)}`)}</div>}
          {b.herroepen && b.status === 'betaald' && !b.terugbetaald && !b.afgewezen && <span className="rij">{b.vervallen && <button className="knoptekst" onClick={() => doe({ actie: 'afgewezen', id: b.id })}>Afgewezen, toegang blijft</button>}<button className="knoptekst" onClick={() => doe({ actie: 'terugbetaald', id: b.id })}>Terugbetaald, stop toegang</button></span>}</td>
        <td>{b.status === 'betaald' && <label className="vink"><input type="checkbox" checked={b.gefactureerd} onChange={() => doe({ actie: 'factuur', id: b.id })} aria-label={`Factuur gemaakt voor ${b.nr}`} /><span>Gemaakt</span></label>}</td></tr>)}</tbody></table></div>}
    </section>

    <section className="deel" id="klanten"><div className="rij uiteen"><h2>Klanten ({klanten.length})</h2>
      {klanten.length > 0 && <div className="rij"><input type="text" placeholder="Zoek op naam of e-mail" aria-label="Zoek een klant" value={zoek} onChange={(e) => zetZoek(e.target.value)} /><select aria-label="Filter op status" value={filter} onChange={(e) => zetFilter(e.target.value)}><option value="">Alle statussen</option>{Object.entries(STATUS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></div>}</div>
      {klanten.length ? <div className="schuif"><table className="tabel klanten"><thead><tr><th>Klant</th><th>Status</th><th>Laatst actief</th><th>Voortgang</th><th>Bedrijven</th><th>Toegang tot</th></tr></thead>{lijst.map((k) => <tbody key={k.id}><tr>
        <td><strong>{k.naam || 'Naam niet ingevuld'}</strong><div className="klein">{k.email}</div></td><td><span className={`staat s-${k.status}`}>{STATUS[k.status]}</span></td><td>{k.gebruikt ? datum(k.gebruikt) : 'Nog niet'}</td>
        <td><div className="mini"><i style={{ width: `${k.pct}%` }} /></div><span className="getal">{k.pct}%</span></td><td className="getal">{k.bedrijven}</td><td>{datum(k.toegang_tot)}{k.rest >= 0 && k.rest <= 30 && <div className="telaat klein">{k.rest === 0 ? 'Laatste dag' : `Nog ${mv(k.rest, 'dag', 'dagen')}`}</div>}</td></tr>
        <tr className="acties"><td colSpan={6}>{wijzig === k.id ? <form className="rij" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await doe({ actie: 'email', id: k.id, naam: f.get('naam'), email: f.get('nieuw') })) zetWijzig(null); }}><input type="text" name="naam" defaultValue={k.naam || ''} placeholder="Naam" aria-label="Naam" /><input type="email" name="nieuw" defaultValue={k.email} required aria-label="E-mailadres" /><button className="knop">Bewaar</button><button type="button" className="knop stil" onClick={() => zetWijzig(null)}>Annuleer</button></form>
          : vraag === k.id ? <span className="rij">Alles van deze klant wissen? Bestellingen blijven bewaard.<button className="knop weg" onClick={() => doe({ actie: 'verwijder', id: k.id })}>Ja, verwijder</button><button className="knop stil" onClick={() => zetVraag(null)}>Behouden</button></span>
          : <span className="rij"><button className="knoptekst" onClick={() => doe({ actie: 'link', id: k.id }, k.email)}>Stuur aanmeldlink</button><button className="knoptekst" onClick={() => zetWijzig(k.id)}>Wijzig naam of e-mail</button><button className="knoptekst" onClick={() => doe({ actie: 'verleng', id: k.id })}>12 maanden erbij</button><button className="knoptekst" onClick={() => doe({ actie: 'actief', id: k.id })}>{k.status === 'geblokkeerd' ? 'Deblokkeer' : 'Blokkeer'}</button><button className="knoptekst" onClick={() => zetVraag(k.id)}>Verwijder</button></span>}</td></tr></tbody>)}</table>{!lijst.length && <p style={{ marginTop: 16 }}>Geen klant gevonden met deze zoekopdracht.</p>}</div> : <p>Er zijn nog geen klanten.</p>}
    </section>

    <section className="deel"><h2>Zelf toegang geven</h2><p className="klein">Voor een testklant of een gratis toegang. Wie via de website koopt, komt vanzelf in de lijst.</p>
      <form className="rij" style={{ alignItems: 'end' }} onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget, d = Object.fromEntries(new FormData(f)); if (await doe({ actie: 'nieuw', email: d.email, naam: d.naam, maanden: Number(d.maanden) }, d.email)) { f.reset(); window.scrollTo({ top: 0 }); } }}>
        <label className="veld" style={{ flex: '1 1 200px', maxWidth: 280 }}>Naam<input name="naam" type="text" autoComplete="off" /></label><label className="veld" style={{ flex: '1 1 240px', maxWidth: 340 }}>E-mailadres<input name="email" type="email" required autoComplete="off" /></label>
        <label className="veld" style={{ width: 110 }}>Maanden<input name="maanden" type="number" min="1" max="36" defaultValue="12" required /></label><button className="knop">Account maken</button></form></section></>);
}
export function BeheerAfmelden() { return <button className="knop stil" onClick={async () => { await stuur('logout', { beheer: true }); window.location.reload(); }}>Afmelden</button>; }
