import { FASES } from '@/lib/lijsten';
import { VERKOPER } from '@/lib/bedrijf';
export default function Voordeur({ children }) {
  return (
    <main className="aanmelden">
      <div className="links">
        <div><p style={{ margin: '0 0 20px' }}><a href="/" style={{ color: '#5bd9d1' }}>slimmestartup.be</a></p><h1>Slimme Startup door Overname</h1><p>Volg je overname stap voor stap, van je eerste idee tot 90 dagen na de closing.</p></div>
        <ol>{FASES.slice(1).map((f, i) => <li key={f.naam}>{i + 1}. {f.naam}</li>)}</ol>
        <p className="klein">Door Master M&amp;A, een merk van {VERKOPER.naam}, {VERKOPER.nummer}</p>
      </div>
      <div className="rechts">{children}</div>
    </main>
  );
}
