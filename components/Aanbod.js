import Link from 'next/link';
import { TOOLRIJEN, VERGELIJK } from '@/lib/site';
import { PRIJS, bedrag, exclBtw } from '@/lib/bedrijf';
const tool = (t) => TOOLRIJEN.some((x) => t.startsWith(x));
export default function Aanbod() {
  return <div className="aanbod"><table><thead><tr><th scope="col"><span className="alleen-lezer">Inhoud</span></th><th scope="col">Gratis<b>€0</b></th><th scope="col" className="vol-kol">Volledige toegang<b>{bedrag(PRIJS.cent)}</b><small>incl. btw, eenmalig, {PRIJS.maanden} maanden</small></th></tr></thead>
    <tbody>{[...VERGELIJK.filter(([t]) => !tool(t)), null, ...VERGELIJK.filter(([t]) => tool(t))].map((rij) => { if (!rij) return <tr key="kop" className="kopregel"><th scope="rowgroup" colSpan={2}>Vijf extra tools</th><td className="vol-kol" /></tr>; const [t, a, b] = rij; return  <tr key={t}><th scope="row">{t}</th>{[a, b].map((x, i) => <td key={i} className={i ? 'vol-kol' : ''}>{x ? <span className="ja">✓<span className="alleen-lezer">Ja</span></span> : <span className="nee"><span aria-hidden="true">–</span><span className="alleen-lezer">Nee</span></span>}</td>)}</tr>; })}</tbody>
    <tfoot><tr><td /><td><Link className="knop stil" href="/gratis-boek">Vraag het boek</Link></td><td className="vol-kol"><Link className="knop" href="/bestellen">Koop toegang</Link></td></tr></tfoot></table>
    <p className="klein">{bedrag(PRIJS.cent)} incl. {PRIJS.btw}% btw is {bedrag(exclBtw(PRIJS.cent))} excl. btw voor ondernemingen. De toegang wordt niet automatisch verlengd.</p></div>;
}
