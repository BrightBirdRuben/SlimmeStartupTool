'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { stuur } from '@/lib/stuur';
import { datum } from '@/lib/toon';
import { bedrag } from '@/lib/bedrijf';
export default function Beheer({ klanten, bestellingen, mail, mollie }) {
  const [link, zetLink] = useState(null); const [fout, zetFout] = useState(''); const [weg, zetWeg] = useState(null); const [wijzig, zetWijzig] = useState(null); const [kopie, zetKopie] = useState(false); const router = useRouter();
  async function doe(d, email) { zetFout(''); zetWeg(null); const r = await stuur('beheer', d); if (!r.ok) { zetFout(r.fout); return false; } if (r.link) { zetKopie(false); zetLink({ url: r.link, email: r.email || email, gemaild: r.gemaild }); } else if (link && d.actie === 'verwijder') zetLink(null); router.refresh(); return true; }
  return (<>
    {!mail && <p className="let" style={{ marginTop: 24 }}>Mails staan nog uit. Voeg in Vercel BREVO_API_KEY en SENDER_EMAIL toe en start een nieuwe deployment. Tot dan stuur je de links zelf door.</p>}
    <section className="deel"><h2>Toegang geven</h2>
      <form className="rij" style={{ alignItems: 'end' }} onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget, d = Object.fromEntries(new FormData(f)); if (await doe({ actie: 'nieuw', email: d.email, maanden: Number(d.maanden) }, d.email)) f.reset(); }}>
        <label className="veld" style={{ flex: '1 1 260px', maxWidth: 380 }}>E-mailadres van de klant<input name="email" type="email" required autoComplete="off" /></label>
        <label className="veld" style={{ width: 120 }}>Maanden<input name="maanden" type="number" min="1" max="36" defaultValue="12" required /></label>
        <button className="knop">Account maken</button></form>
      {fout && <p className="fout" role="alert">{fout}</p>}
      {link && <div className="let"><p>{link.gemaild ? <><strong>{link.email}</strong> kreeg een mail met een aanmeldlink. Komt die niet aan, stuur dan deze reservelink. </> : <>Er is geen mail vertrokken. Stuur deze link zelf naar <strong>{link.email}</strong>. </>}Ze werkt één keer en blijft 7 dagen geldig.</p>
        <div className="rij" style={{ marginTop: 10 }}><input className="linkveld" style={{ flex: '1 1 300px' }} type="text" readOnly value={link.url} aria-label="Uitnodigingslink" onFocus={(e) => e.target.select()} />
          <button className="knop" onClick={async () => { try { await navigator.clipboard.writeText(link.url); zetKopie(true); } catch {} }}>{kopie ? 'Gekopieerd' : 'Kopieer link'}</button></div></div>}
    </section>
    <section className="deel"><h2>Bestellingen ({bestellingen.length})</h2>
      <p className="klein">{mollie ? 'Mollie is actief: na een betaling krijgt de klant automatisch toegang.' : 'Mollie is nog niet gekoppeld. Stuur zelf de betaalgegevens en klik na de betaling op de knop.'}</p>
      {bestellingen.length > 0 && <div className="schuif"><table className="tabel"><thead><tr><th>Bestelling</th><th>Klant</th><th>Bedrag</th><th>Status</th></tr></thead><tbody>{bestellingen.map((b) => <tr key={b.id}>
        <td>{b.nr}<div className="klein">{datum(b.datum)}</div></td><td>{b.voornaam} {b.naam}, {b.email}<div className="klein">{b.bedrijf ? `${b.bedrijf}, ${b.btw}` : 'Particulier'}, {b.straat}, {b.postcode} {b.gemeente}</div></td><td className="getal">{bedrag(b.bedrag)}</td>
        <td>{b.status === 'betaald' ? 'Betaald' : b.status === 'geannuleerd' ? 'Geannuleerd' : <span className="rij"><button className="knop" onClick={() => doe({ actie: 'betaald', id: b.id }, b.email)}>Betaald, geef toegang</button><button className="knoptekst" onClick={() => doe({ actie: 'annuleer', id: b.id })}>Annuleer</button></span>}{b.herroepen && <div className="telaat klein">Herroepen op {datum(b.herroepen)}</div>}</td></tr>)}</tbody></table></div>}
    </section>
    <section className="deel"><h2>Klanten ({klanten.length})</h2>
      {klanten.length ? <div className="schuif"><table className="tabel"><thead><tr><th>E-mailadres</th><th>Toegang tot</th><th>Laatst aangemeld</th><th>Acties</th></tr></thead><tbody>{klanten.map((k) => <tr key={k.id}>
        <td>{wijzig === k.id ? <form className="rij" onSubmit={async (e) => { e.preventDefault(); if (await doe({ actie: 'email', id: k.id, email: new FormData(e.currentTarget).get('nieuw') })) zetWijzig(null); }}><input type="email" name="nieuw" defaultValue={k.email} required aria-label="Nieuw e-mailadres" /><button className="knop">Bewaar</button><button type="button" className="knop stil" onClick={() => zetWijzig(null)}>Annuleer</button></form> : k.email}{!k.actief && <div className="telaat klein">Geblokkeerd</div>}</td><td>{datum(k.toegang_tot)}{k.verlopen && <div className="telaat klein">Afgelopen</div>}</td><td>{k.laatst ? datum(k.laatst) : 'Nog niet'}</td>
        <td>{weg === k.id ? <span className="rij">Alles van deze klant wissen?<button className="knop weg" onClick={() => doe({ actie: 'verwijder', id: k.id })}>Ja, verwijder</button><button className="knop stil" onClick={() => zetWeg(null)}>Behouden</button></span> :
          <span className="rij"><button className="knoptekst" onClick={() => doe({ actie: 'link', id: k.id }, k.email)}>Stuur aanmeldlink</button><button className="knoptekst" onClick={() => zetWijzig(k.id)}>Wijzig e-mail</button><button className="knoptekst" onClick={() => doe({ actie: 'verleng', id: k.id })}>12 maanden erbij</button><button className="knoptekst" onClick={() => doe({ actie: 'actief', id: k.id })}>{k.actief ? 'Blokkeer' : 'Deblokkeer'}</button><button className="knoptekst" onClick={() => zetWeg(k.id)}>Verwijder</button></span>}</td></tr>)}</tbody></table></div> : <p>Er zijn nog geen klanten. Maak eerst een account voor jezelf om te testen.</p>}
    </section></>);
}
export function BeheerAfmelden() { return <button className="knop stil" onClick={async () => { await stuur('logout', { beheer: true }); window.location.reload(); }}>Afmelden</button>; }
