'use client';
import { useState } from 'react';
import { stuur } from '@/lib/stuur';
import { VERKOPER } from '@/lib/bedrijf';

function Hulp() {
  return <div className="hulp"><h3>Lukt aanmelden niet?</h3><p>Kijk eerst in je map met ongewenste mail. Gebruik je intussen een ander e-mailadres? Mail <a href={`mailto:${VERKOPER.email}`}>{VERKOPER.email}</a> of bel <a href={`tel:${VERKOPER.telefoonLink}`}>{VERKOPER.telefoon}</a>. Je gegevens blijven bewaard.</p></div>;
}
export default function Aanmelden({ soort, token }) {
  const [fout, zetFout] = useState(''); const [bezig, zetBezig] = useState(false); const [naar, zetNaar] = useState(null);
  const link = soort === 'uitnodiging', beheer = soort === 'beheer';
  async function verstuur(e) {
    e.preventDefault(); zetFout(''); zetBezig(true);
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const r = link ? await stuur('uitnodiging', { token }) : await stuur('login', { ...f, beheer });
    if (r.ok && !link && !beheer) { zetNaar(f.email); zetBezig(false); }
    else if (r.ok) window.location.href = beheer ? '/beheer' : '/mijn-ruimte';
    else { zetFout(r.fout); zetBezig(false); }
  }
  if (naar) return <div className="kaart-smal"><h2>Kijk in je mailbox</h2><p>Heeft {naar} een account, dan ontvang je binnen enkele minuten een link. Ze werkt één keer en blijft 30 minuten geldig.</p>
    <button className="knop stil" onClick={() => zetNaar(null)}>Ander e-mailadres of nieuwe link</button><Hulp /></div>;
  return (
    <form onSubmit={verstuur}>
      <h2>{link ? 'Je ruimte staat klaar' : beheer ? 'Beheer' : 'Meld je aan'}</h2>
      {link && <p>Klik op de knop om aan te melden op dit toestel. Je blijft 30 dagen aangemeld.</p>}
      {soort === 'login' && <><p>Vul je e-mailadres in. Je krijgt een link om aan te melden, een wachtwoord heb je niet nodig.</p><label className="veld">E-mailadres<input name="email" type="email" autoComplete="email" required /></label></>}
      {beheer && <label className="veld">Wachtwoord<input name="wachtwoord" type="password" autoComplete="current-password" required /></label>}
      {fout && <p className="fout" role="alert">{fout}{link && <> <a href="/login">Vraag een nieuwe link aan</a>.</>}</p>}
      <button className="knop" disabled={bezig}>{link ? 'Open mijn ruimte' : beheer ? 'Aanmelden' : 'Stuur mij een link'}</button>
      {soort === 'login' && <><p>Nog geen toegang? <a href="/volledige-toegang">Bekijk wat je krijgt</a>.</p><Hulp /></>}
    </form>
  );
}
