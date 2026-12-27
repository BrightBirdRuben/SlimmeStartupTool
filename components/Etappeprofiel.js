import { ROUTE } from '@/lib/site';
const KLEUR = ['#93f2e2', '#5bd9d1', '#42c5f1'];
// Acht klimmen. De top van elke klim volgt het aantal werkpunten in die fase.
export default function Etappeprofiel() {
  const y = (n) => 210 - n * 5.2, dal = (i) => 196 - (i % 2 ? 14 : 0) - i * 3;
  return (<div className="profielkaart">
    <svg viewBox="0 0 1200 220" preserveAspectRatio="none" role="img" aria-label="Profiel van de route in acht fasen, met het aantal werkpunten per fase">
      {ROUTE.map((f, i) => { const x = i * 150, t = y(f.n), d = dal(i), e = dal(i + 1); return <g key={f.naam}>
        <path d={`M${x} 220V${d}C${x + 38} ${d} ${x + 48} ${t} ${x + 78} ${t}S${x + 116} ${e} ${x + 150} ${e}V220Z`} fill={KLEUR[i % 3]} />
        <path d={`M${x} ${d}C${x + 38} ${d} ${x + 48} ${t} ${x + 78} ${t}S${x + 116} ${e} ${x + 150} ${e}`} fill="none" stroke="#123c3e" strokeWidth="3" vectorEffect="non-scaling-stroke" /></g>; })}
    </svg>
    <ol>{ROUTE.map((f, i) => <li key={f.naam} style={{ '--n': f.n, '--k': KLEUR[i % 3] }}><b>{i + 1}</b><span>{f.naam}<small>{f.n} werkpunten</small></span></li>)}</ol>
  </div>);
}
