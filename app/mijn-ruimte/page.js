import Link from 'next/link';
import Kop from '@/components/Kop';
import Halte from '@/components/Haltes';
import NieuwBedrijf from '@/components/NieuwBedrijf';
import { eisGebruiker } from '@/lib/auth';
import Startplan from '@/components/Startplan';
import { leesBedrijven, leesDeadlines, leesProfiel, leesStart14, leesVoortgang } from '@/lib/lees';
import { FASES, PROFIEL, STATUS, bereken, code, perId, vanFase, werkpunten } from '@/lib/inhoud';
import { TVLAGGEN, oordeel } from '@/lib/vlaggen';
import { targetscore } from '@/lib/targetscore';
import { datum, getal } from '@/lib/toon';
export const metadata = { title: 'Mijn ruimte' };
export const dynamic = 'force-dynamic';

const wanneer = (n) => n < -1 ? `${-n} dagen te laat` : n === -1 ? '1 dag te laat' : n === 0 ? 'Vandaag' : n === 1 ? 'Morgen' : `Over ${n} dagen`;
const K = werkpunten.filter((w) => w.niveau === 'K'), T = werkpunten.filter((w) => w.niveau === 'T');
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function Balk({ naam, deel, totaal, kleur }) {
  return <div className="balk"><div><strong>{naam}</strong><span className="getal">{deel} van {totaal}</span></div><div className="spoor" role="img" aria-label={`${naam}: ${pct(deel, totaal)} procent`}><i className={kleur} style={{ width: `${pct(deel, totaal)}%` }} /></div></div>;
}
const download = (b) => `/api/download?bestand=${b}`;

export default async function Pagina() {
  const u = await eisGebruiker();
  const [koper, alle, deadlines, profiel, start14] = await Promise.all([leesVoortgang(u.id), leesBedrijven(u.id), leesDeadlines(u.id), leesProfiel(u.id), leesStart14(u.id)]);
  const lopend = alle.filter((b) => b.status === 'actief' || b.status === 'gekocht');
  const takken = await Promise.all(lopend.map(async (b) => ({ ...b, r: await leesVoortgang(u.id, b.id) })));
  const beantwoord = PROFIEL.filter((v) => profiel[v.id]?.length).length;
  const af = (w, r) => r[w.id]?.status === 'klaar' || r[w.id]?.score === 'nvt';
  const kopers = K.filter((w) => af(w, koper)).length;
  // Het traject telt de koper en het bedrijf dat het verst staat: samen 140 werkpunten.
  const verst = [...takken].sort((a, b) => b.klaar - a.klaar)[0];
  const samen = kopers + (verst?.klaar || 0), traject = pct(samen, werkpunten.length);
  const volgende = [1, 2, 3].flatMap(vanFase).find((w) => !af(w, koper)) || (verst && T.find((w) => !af(w, verst.r)));
  const vq = volgende?.niveau === 'T' ? `?bedrijf=${verst.code}` : '';
  const beste = alle.map((b) => ({ code: b.code, t: targetscore(b.punten) })).filter((b) => b.t.volledig).sort((a, b) => b.t.score - a.t.score)[0];

  const zonder = lopend.filter((b) => oordeel(TVLAGGEN, b.vlaggen).zonder.length).map((b) => b.code);

  return (<><Kop />
    <section className="held"><div className="vol">
      <div className="ring" style={{ '--p': traject }} role="img" aria-label={`Je traject: ${traject} procent`}><span><b>{traject}%</b>van je route</span></div>
      <div className="heldtekst"><h1>{samen === 0 ? 'Welkom, je route begint hier' : traject === 100 ? 'Je hebt de hele route afgelegd' : 'Je bent onderweg naar een eigen bedrijf'}</h1>
        <p>{samen} van {werkpunten.length} werkpunten klaar. {u.toegang ? `Je toegang loopt tot en met ${datum(u.toegang_tot)}.` : ''}</p>
        {u.toegang && <div className="rij">{beantwoord === 0 ? <Link className="knop licht" href="/profiel">Begin met je profiel</Link> : volgende && <Link className="knop licht" href={`/fase/${volgende.fase}${vq}#wp-${volgende.id}`}>Ga verder met {volgende.id} {volgende.titel}</Link>}</div>}
      </div>
      <div className="balken">
        <Balk naam="Je profiel" deel={beantwoord} totaal={PROFIEL.length} kleur="blauw" />
        <Balk naam="Jij als koper" deel={kopers} totaal={K.length} kleur="turkoois" />
        {verst ? <Balk naam={takken.length > 1 ? `${verst.code}, staat het verst` : verst.code} deel={verst.klaar} totaal={T.length} kleur="munt" /> : <p>Nog geen bedrijf toegevoegd.</p>}
      </div>
    </div></section>
    <main className="vol">
    {!u.toegang && <p className="let"><strong>Je toegang is afgelopen op {datum(u.toegang_tot)}.</strong> Je kunt alles nog bekijken en je gegevens downloaden via je profiel. Verlengen? Mail deruyck@masterma.be.</p>}
    {u.toegang && <Startplan start={start14} />}
    <h2 className="eerste">Je route</h2>
    <p className="intro">De eerste drie fasen gaan over jou. Daarna krijgt elk bedrijf dat je onderzoekt een eigen lijn.</p>
    <section className="route" aria-label="Voortgang per fase">
      <div><h3>Jij als koper</h3><ol className="stam">{[1, 2, 3].map((n) => <Halte key={n} nr={n} naam={FASES[n].naam} href={`/fase/${n}`} s={bereken(vanFase(n), koper)} />)}</ol></div>
      <div className="takken"><h3>Je bedrijven</h3>
        {takken.map((b) => <div className="tak" key={b.id}><Link href={`/bedrijven/${b.code}`}>{b.code}</Link>
          <ol>{[4, 5, 6, 7, 8].map((n) => <Halte key={n} nr={n} naam={FASES[n].kort} href={`/fase/${n}?bedrijf=${b.code}`} s={bereken(vanFase(n), b.r)} />)}</ol></div>)}
        {!takken.length && <div className="leeg"><p>Heb je een bedrijf op het oog? Voeg het toe onder een code. De naam hou je zelf bij, op je eigen computer.</p>{u.toegang && <NieuwBedrijf />}</div>}
      </div>
    </section>

    <section className="deel boekvak" id="downloads"><img src="/omslag.jpg" alt="Omslag van het boek Slimme Startup door Overname" width="496" height="702" />
      <div><h2>Download hier je boek en werkboek</h2>
        {u.toegang ? <ul className="downloads">
          <li><div><strong>Het volledige boek</strong><p>25 etappes, 212 bladzijden. De tool verwijst bij elk werkpunt naar de juiste bladzijde.</p></div><a className="knop" href={download('boek')}>Download boek (PDF)</a></li>
          <li><div><strong>Het werkboek</strong><p>Een werkblad bij elk van de 140 werkpunten. Vul het in op je computer of druk het af.</p></div><span className="rij"><a className="knop" href={download('werkboek')}>Download werkboek (Word)</a><a href={download('werkboek-pdf')}>PDF</a></span></li>
          <li><div><strong>Mappenstructuur voor je dossier</strong><p>Kant-en-klare mappen met een codelijst. Zo blijven namen, cijfers en contracten op je eigen computer.</p></div><a className="knop stil" href={download('mappen')}>Download mappen (zip)</a></li>
          <li><div><strong>Targetwerkboek</strong><p>Fase 4 tot 8 apart, één exemplaar per bedrijf dat je onderzoekt.</p></div><a className="knop stil" href={download('targetwerkboek')}>Download targetwerkboek (Word)</a></li>
        </ul> : <p>Downloaden kan niet meer na het einde van je toegang.</p>}
        <p className="klein">Persoonlijk exemplaar, alleen voor eigen gebruik.</p></div>
    </section>

    <section className="deel"><h2>Eerstvolgende deadlines</h2>
      {deadlines.length ? <div className="schuif"><table className="tabel"><thead><tr><th>Deadline</th><th>Werkpunt</th><th>Voor</th><th className="smal-weg">Status</th></tr></thead><tbody>
        {deadlines.map((d) => { const w = perId[d.werkpunt]; if (!w) return null; const c = d.nr ? code(d.nr) : null; return (
          <tr key={d.werkpunt + d.nr}><td className={d.dagen < 0 ? 'telaat' : ''}>{wanneer(d.dagen)}<div className="klein">{datum(d.deadline)}</div></td>
            <td><Link href={`/fase/${w.fase}${c ? `?bedrijf=${c}` : ''}#wp-${w.id}`}>{w.id} {w.titel}</Link></td><td>{c || 'Jij'}</td><td className="smal-weg">{STATUS[d.status]}</td></tr>); })}
      </tbody></table></div> : <p className="intro">Je hebt nog geen deadlines. Zet een datum bij een werkpunt en het verschijnt hier.</p>}
    </section>

    <section className="deel" id="tools"><h2>Je tools</h2><div className="tools">
      <Link href="/zoektool" className="t-munt"><h3>Zoektool</h3><p>Vind bedrijven die bij je passen, met codes, zoekplekken, een longlist en brieven voor eigenaars.</p></Link>
      <Link href="/profiel" className="t-blauw"><h3>Zoekbereik</h3><p>Bereken tot welke dealwaarde je kunt zoeken met jouw eigen inbreng.</p></Link>
      <Link href="/bedrijven" className="t-turkoois"><h3>Targetscore</h3><p>{beste ? `${beste.code} staat bovenaan met ${getal(beste.t.score)} op 100.` : 'Vergelijk bedrijven op 100 punten, met de cheatcodes en je Gouden Regels.'}</p></Link>
      <Link href="/fase/1" className="t-munt"><h3>Werkpunten</h3><p>140 vragen met aanpak, bewijsstuk, valkuil, status en deadline.</p></Link>
      <Link href="/due-diligence" className="t-blauw"><h3>Due diligence</h3><p>127 controlepunten per bedrijf, met documentenlijst (IRL) en dataroommappen.</p></Link>
      <Link href="/rode-vlaggen" className="t-turkoois"><h3>Rode vlaggen</h3><p>{zonder.length ? `${zonder.join(', ')}: rode vlag zonder aanpak.` : '15 signalen die een deal kunnen doen mislukken, met een aanpak per vlag.'}</p></Link>
      <Link href="/deal-pie" className="t-munt"><h3>Waarde en deal pie</h3><p>Bereken de waarde, speel met de financiering en maak een voorstel voor de verkoper.</p></Link>
      <Link href="/90-dagen" className="t-blauw"><h3>90-dagenplan</h3><p>Weet na de closing elke week wat je moet doen, met datums, prioriteiten en een weekpols.</p></Link>
    </div></section>
  </main></>);
}
