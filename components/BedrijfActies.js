'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { stuur } from '@/lib/stuur';
import { BEDRIJFSTATUS } from '@/lib/lijsten';
export function BedrijfStatus({ code, status }) {
  const [s, zetS] = useState(status); const [m, zetM] = useState('');
  return <label className="rij">Status<select value={s} onChange={async (e) => { const oud = s, v = e.target.value; zetS(v); const r = await stuur('bedrijven', { actie: 'status', code, status: v }); if (r.ok) zetM('Bewaard'); else { zetS(oud); zetM(r.fout); } }}>
    {Object.entries(BEDRIJFSTATUS).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select><span className="klein" role="status">{m}</span></label>;
}
export function BedrijfWeg({ code }) {
  const [vraag, zetVraag] = useState(false); const [fout, zetFout] = useState(''); const router = useRouter();
  if (!vraag) return <button className="knop weg" onClick={() => zetVraag(true)}>{code} verwijderen</button>;
  return <div><p style={{ marginBottom: 12 }}>Alle scores, statussen en deadlines van {code} verdwijnen. Dit kun je niet ongedaan maken.</p><div className="rij">
    <button className="knop weg" onClick={async () => { const r = await stuur('bedrijven', { actie: 'verwijder', code }); if (r.ok) { try { localStorage.removeItem(`sso-deal-${code}`); } catch {} router.push('/bedrijven'); router.refresh(); } else zetFout(r.fout); }}>Ja, verwijder {code}</button>
    <button className="knop stil" onClick={() => zetVraag(false)}>Behouden</button></div>{fout && <p className="fout" role="alert">{fout}</p>}</div>;
}
