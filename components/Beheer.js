'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { stuur } from '@/lib/stuur';
import { datum } from '@/lib/toon';
export default function Beheer({ klanten }) {
  const [link, zetLink] = useState(null); const [fout, zetFout] = useState(''); const [weg, zetWeg] = useState(null); const [kopie, zetKopie] = useState(false); const router = useRouter();
  async function doe(d, email) { zetFout(''); zetWeg(null); const r = await stuur('beheer', d); if (!r.ok) { zetFout(r.fout); return false; } if (r.link) { zetKopie(false); zetLink({ url: r.link, email }); } else if (link && d.actie === 'verwijder') zetLink(null); router.refresh(); return true; }
  return (<>
    <section className="deel"><h2>Toegang geven</h2>
      <form className="rij" style={{ alignItems: 'end' }} onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget, d = Object.fromEntries(new FormData(f)); if (await doe({ actie: 'nieuw', email: d.email, maanden: Number(d.maanden) }, d.email)) f.reset(); }}>
        <label className="veld" style={{ flex: '1 1 260px', maxWidth: 380 }}>E-mailadres van de klant<input name="email" type="email" required autoComplete="off" /></label>
        <label className="veld" style={{ width: 120 }}>Maanden<input name="maanden" type="number" min="1" max="36" defaultValue="12" required /></label>
        <button className="knop">Account maken</button></form>
      {fout && <p className="fout" role="alert">{fout}</p>}
      {link && <div className="let"><p>Stuur deze link zelf naar <strong>{link.email}</strong>. Ze werkt één keer en blijft 7 dagen geldig. Je ziet ze maar één keer.</p>
        <div className="rij" style={{ marginTop: 10 }}><input className="linkveld" style={{ flex: '1 1 300px' }} type="text" readOnly value={link.url} aria-label="Uitnodigingslink" onFocus={(e) => e.target.select()} />
          <button className="knop" onClick={async () => { try { await navigator.clipboard.writeText(link.url); zetKopie(true); } catch {} }}>{kopie ? 'Gekopieerd' : 'Kopieer link'}</button></div></div>}
    </section>
    <section className="deel"><h2>Klanten ({klanten.length})</h2>
      {klanten.length ? <div className="schuif"><table className="tabel"><thead><tr><th>E-mailadres</th><th>Toegang tot</th><th>Laatst aangemeld</th><th>Acties</th></tr></thead><tbody>{klanten.map((k) => <tr key={k.id}>
        <td>{k.email}{!k.actief && <div className="telaat klein">Geblokkeerd</div>}</td><td>{datum(k.toegang_tot)}{k.verlopen && <div className="telaat klein">Afgelopen</div>}</td><td>{k.laatst ? datum(k.laatst) : 'Nog niet'}</td>
        <td>{weg === k.id ? <span className="rij">Alles van deze klant wissen?<button className="knop weg" onClick={() => doe({ actie: 'verwijder', id: k.id })}>Ja, verwijder</button><button className="knop stil" onClick={() => zetWeg(null)}>Behouden</button></span> :
          <span className="rij"><button className="knoptekst" onClick={() => doe({ actie: 'link', id: k.id }, k.email)}>Nieuwe link</button><button className="knoptekst" onClick={() => doe({ actie: 'verleng', id: k.id })}>12 maanden erbij</button><button className="knoptekst" onClick={() => doe({ actie: 'actief', id: k.id })}>{k.actief ? 'Blokkeer' : 'Deblokkeer'}</button><button className="knoptekst" onClick={() => zetWeg(k.id)}>Verwijder</button></span>}</td></tr>)}</tbody></table></div> : <p>Er zijn nog geen klanten. Maak eerst een account voor jezelf om te testen.</p>}
    </section></>);
}
export function BeheerAfmelden() { return <button className="knop stil" onClick={async () => { await stuur('logout', { beheer: true }); window.location.reload(); }}>Afmelden</button>; }
