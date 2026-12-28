import Link from 'next/link';
import { TOON } from '@/lib/start14';
export default function Toolrij() {
  return <div className="toolrij">{TOON.map((t) => <Link key={t.id} href={`/volledige-toegang#tool-${t.id}`}><span className="beeld"><img src={`/tools/${t.id}.webp`} alt="" width="1680" height="1020" loading="lazy" /></span><span className="klein">{t.fase}</span><strong>{t.kop}</strong><span>{t.tekst}</span><em>Bekijk {t.naam}</em></Link>)}</div>;
}
