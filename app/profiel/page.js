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
      <p className="intro">We bewaren je e-mailadres, je factuurgegevens als je online bestelde, je keuzes op deze pagina, en je scores, statussen, deadlines en de datums en keuzes van je 90-dagenplan per code. Van je zoektocht bewaren we alleen aantallen per week, en van je startplan welke stappen klaar zijn. Geen namen van bedrijven, geen cijfers en geen documenten.</p>
      <p className="intro">Master M&amp;A ziet als beheerder alleen je naam en e-mailadres, wanneer je de tool laatst gebruikte, hoeveel procent van de route klaar is en hoeveel bedrijven je toevoegde. Je scores, deadlines, codes en antwoorden ziet niemand anders dan jij.</p>
      <div className="rij" style={{ margin: '18px 0' }}><a className="knop stil" href="/api/export">Download mijn gegevens (CSV)</a></div><AccountWeg /></section>
  </main></>);
}
