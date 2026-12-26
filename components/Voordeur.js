import { FASES } from '@/lib/lijsten';
export default function Voordeur({ children }) {
  return (
    <main className="aanmelden">
      <div className="links">
        <div><h1>Slimme Startup door Overname</h1><p>Volg je overname stap voor stap, van je eerste idee tot 90 dagen na de closing.</p></div>
        <ol>{FASES.slice(1).map((f, i) => <li key={f.naam}>{i + 1}. {f.naam}</li>)}</ol>
        <p className="klein">Master M&amp;A</p>
      </div>
      <div className="rechts">{children}</div>
    </main>
  );
}
