'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { stuur } from '@/lib/stuur';
export default function NieuwBedrijf() {
  const [fout, zetFout] = useState(''); const [bezig, zetBezig] = useState(false); const router = useRouter();
  return <><button className="knop" disabled={bezig} onClick={async () => {
    zetBezig(true); const r = await stuur('bedrijven', { actie: 'nieuw' });
    if (r.ok) router.push(`/bedrijven/${r.code}`); else { zetFout(r.fout); zetBezig(false); }
  }}>Bedrijf toevoegen</button>{fout && <p className="fout" role="alert">{fout}</p>}</>;
}
