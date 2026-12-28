import Link from 'next/link';
import Site from '@/components/Site';
import ExpertFormulier from '@/components/ExpertFormulier';
import { gebruiker } from '@/lib/auth';
import { leesProfiel } from '@/lib/lees';
import { MOMENTEN, TRAJECT, VELDEN } from '@/lib/expert';
export const metadata = { title: 'Expert', description: 'Zoek je bedrijf samen met Master M&A, of vraag hulp bij de cijfers, de financiering of de eerste maanden.', alternates: { canonical: '/expert' } };
export const dynamic = 'force-dynamic';
export default async function Pagina({ searchParams }) {
  const u = await gebruiker(), p = u ? await leesProfiel(u.id) : {}, hulp = (await searchParams).hulp;
  const start = { hulp: VELDEN.hulp.opties[Number(hulp)] || VELDEN.hulp.opties[0], ...(p.fase && { fase: p.fase }), ...(p.termijn && { termijn: p.termijn }), sector: p.sector || [], regio: p.regio || [] };
  return (<Site pad="/expert"><section className="kopstuk"><div className="vol"><h1>Zoek je bedrijf samen met een expert</h1><p className="lood">Met Slimme Startup kun je zelf zoeken. Wil je sneller gaan of eigenaars niet zelf aanspreken, dan zoekt Master M&amp;A met je mee.</p><a className="knop groot" href="#aanvraag">Vraag een gratis gesprek aan</a></div></section>
    <section className="blokje kort"><div className="vol kolommen"><div><h2>Zo verloopt een zoektraject</h2><p className="intro">Jij beslist bij elke stap met wie we verder praten.</p></div><ol className="traject">{TRAJECT.map(([t, x]) => <li key={t}><h3>{t}</h3><p>{x}</p></li>)}</ol></div></section>
    <section className="blokje vlak"><div className="vol"><h2>Zelf zoeken of samen zoeken?</h2><div className="keuzes2"><div><h3>Zelf, met Slimme Startup</h3><ul className="vinkjes"><li>Je hebt elke week tijd om te zoeken</li><li>Je spreekt eigenaars graag zelf aan</li><li>Je wilt het vak leren en je kosten laag houden</li></ul><Link href="/volledige-toegang">Bekijk volledige toegang</Link></div>
      <div><h3>Samen, met Master M&amp;A</h3><ul className="vinkjes"><li>Je hebt weinig tijd of een vaste termijn</li><li>Je wilt discreet blijven tot het serieus wordt</li><li>Je zoekt een ervaren tegenlezer bij prijs en bod</li></ul><a href="#aanvraag">Vraag een gesprek aan</a></div></div><p className="intro" style={{ marginTop: 26 }}>Je kunt ook combineren: je onderzoekt zelf in de tool en laat ons eigenaars aanspreken.</p></div></section>
    <section className="blokje"><div className="vol"><h2>Hulp op één moment kan ook</h2><div className="delen momenten">{MOMENTEN.map(([t, x, h]) => <div key={t}><h3>{t}</h3><p>{x}</p><p style={{ marginTop: 10 }}><a href={`/expert?hulp=${VELDEN.hulp.opties.indexOf(h)}#aanvraag`}>Vraag hierover een gesprek aan</a></p></div>)}</div></div></section>
    <section className="blokje vlak" id="aanvraag"><div className="vol bestel"><div><h2>Vraag een gesprek aan</h2><ExpertFormulier key={start.hulp} start={start} bekend={u?.email} /></div>
      <aside><h2>Goed om te weten</h2><ul className="vinkjes"><li>Een eerste gesprek van 30 minuten, gratis en vertrouwelijk</li><li>Een zoektraject is maatwerk. Je krijgt vooraf een voorstel met de prijs</li><li>Treden we op voor een verkoper, dan zeggen we dat meteen</li><li>Begeleiding zit niet in de prijs van Slimme Startup</li></ul><p style={{ marginTop: 18 }}><a href="https://www.masterma.be/kopen.html#zoeken">Lees meer op masterma.be</a></p></aside></div></section></Site>);
}
