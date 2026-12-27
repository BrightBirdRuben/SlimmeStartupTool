'use client';
import { useRouter } from 'next/navigation';
export default function KiesBedrijf({ codes, nu, fase }) {
  const router = useRouter();
  return <label className="rij">Bedrijf<select value={nu} onChange={(e) => router.push(`/fase/${fase}?bedrijf=${e.target.value}`)}>{codes.map((c) => <option key={c}>{c}</option>)}</select></label>;
}
