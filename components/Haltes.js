import Link from 'next/link';
export default function Halte({ nr, naam, s, href }) {
  const af = s.totaal > 0 && s.klaar === s.totaal;
  return (
    <li className={`halte${af ? ' af' : ''}`}><Link href={href} prefetch={false}>
      <span className="bol" style={{ '--p': (s.klaar / s.totaal) * 100 }}><i>{nr}</i></span>
      <strong>{naam}</strong><small>{s.klaar} van {s.totaal}<span className="smal-weg"> klaar</span></small>
    </Link></li>
  );
}
