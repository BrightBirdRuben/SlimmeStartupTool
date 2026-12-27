import Kop from '@/components/Kop';
import { AccountWeg, ProfielVragen, Zoekbereik } from '@/components/Profiel';
import { eisGebruiker } from '@/lib/auth';
import { leesProfiel } from '@/lib/lees';
import { datum } from '@/lib/toon';
export const metadata = { title: 'Profiel' };
export const dynamic = 'force-dynamic';
export default async function Pagina() {
  const u = await eisGebruiker();
  return (<><Kop /><main className="vol">
    <h1>Je koperprofiel</h1><p className="intro">Wie ben je als koper en wat zoek je? Je antwoorden worden meteen bewaard.</p>
    <section className="deel"><h2>Je zoekbereik</h2><Zoekbereik /></section>
    <section className="deel"><h2>Wat je zoekt</h2><ProfielVragen start={await leesProfiel(u.id)} /></section>
    <section className="deel"><h2>Je gegevens</h2><p>Aangemeld als {u.email}. Je toegang loopt tot en met {datum(u.toegang_tot)}.</p>
      <p className="intro">We bewaren je e-mailadres, je factuurgegevens als je online bestelde, je keuzes op deze pagina, en je scores, statussen en deadlines per code. Geen namen van bedrijven, geen cijfers en geen documenten.</p>
      <div className="rij" style={{ margin: '18px 0' }}><a className="knop stil" href="/api/export">Download mijn gegevens (CSV)</a></div><AccountWeg /></section>
  </main></>);
}
