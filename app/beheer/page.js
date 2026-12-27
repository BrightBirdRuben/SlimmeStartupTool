import Voordeur from '@/components/Voordeur';
import Aanmelden from '@/components/Aanmelden';
import Beheer, { BeheerAfmelden } from '@/components/Beheer';
import { mollieKlaar } from '@/lib/bestelling';
import { mailKlaar } from '@/lib/mail';
import { isBeheer } from '@/lib/auth';
import { heeftDatabase, sql } from '@/lib/db';
export const metadata = { title: 'Beheer' };
export const dynamic = 'force-dynamic';
export default async function Pagina() {
  if (!heeftDatabase) return <Voordeur><p className="let">De database is nog niet gekoppeld. Voeg in Vercel een Postgres-database toe en start daarna een nieuwe deployment.</p></Voordeur>;
  if ((process.env.ADMIN_PASSWORD || '').length < 12) return <Voordeur><p className="let">Stel in Vercel eerst ADMIN_PASSWORD in, met minstens 12 tekens. Start daarna een nieuwe deployment.</p></Voordeur>;
  if (!(await isBeheer())) return <Voordeur><Aanmelden soort="beheer" /></Voordeur>;
  const klanten = await sql(`select id, email, actief, toegang_tot::text as toegang_tot, toegang_tot < current_date as verlopen, laatst_aangemeld::date::text as laatst from gebruikers order by aangemaakt desc`);
  const bestellingen = await sql(`select id, nr, voornaam, naam, email, bedrijf, btw, straat, postcode, gemeente, bedrag, status, aangemaakt::date::text as datum, herroepen_op::date::text as herroepen from bestellingen order by aangemaakt desc limit 200`);
  return <main className="vol"><div className="rij uiteen"><h1>Klanten beheren</h1><BeheerAfmelden /></div><p className="intro">Je ziet hier alleen wie toegang heeft. De scores en deadlines van je klanten zie je niet.</p><Beheer klanten={klanten} bestellingen={bestellingen} mollie={mollieKlaar()} mail={mailKlaar()} /></main>;
}
