'use client';
import { useState } from 'react';
import { stuur } from '@/lib/stuur';
export default function Aanmelden({ soort, token }) {
  const [fout, zetFout] = useState(''); const [bezig, zetBezig] = useState(false);
  const nieuw = soort === 'uitnodiging', beheer = soort === 'beheer';
  async function verstuur(e) {
    e.preventDefault(); zetFout('');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    if (nieuw && f.wachtwoord !== f.herhaal) return zetFout('De twee wachtwoorden zijn niet gelijk.');
    zetBezig(true);
    const r = nieuw ? await stuur('uitnodiging', { token, wachtwoord: f.wachtwoord }) : await stuur('login', { ...f, beheer });
    if (r.ok) window.location.href = beheer ? '/beheer' : nieuw ? '/profiel' : '/'; else { zetFout(r.fout); zetBezig(false); }
  }
  return (
    <form onSubmit={verstuur}>
      <h2>{nieuw ? 'Kies je wachtwoord' : beheer ? 'Beheer' : 'Meld je aan'}</h2>
      {!nieuw && !beheer && <label className="veld">E-mailadres<input name="email" type="email" autoComplete="username" required /></label>}
      <label className="veld">Wachtwoord<input name="wachtwoord" type="password" autoComplete={nieuw ? 'new-password' : 'current-password'} minLength={nieuw ? 10 : undefined} required /></label>
      {nieuw && <><label className="veld">Herhaal je wachtwoord<input name="herhaal" type="password" autoComplete="new-password" required /></label><p className="klein">Minstens 10 tekens.</p></>}
      {fout && <p className="fout" role="alert">{fout}</p>}
      <button className="knop" disabled={bezig}>{nieuw ? 'Wachtwoord opslaan' : 'Aanmelden'}</button>
      {!nieuw && !beheer && <p className="klein">Wachtwoord vergeten? Vraag Master M&amp;A om een nieuwe link.</p>}
    </form>
  );
}
