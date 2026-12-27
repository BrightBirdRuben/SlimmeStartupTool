import { redirect } from 'next/navigation';
import Voordeur from '@/components/Voordeur';
import Aanmelden from '@/components/Aanmelden';
import { heeftDatabase } from '@/lib/db';
import { gebruiker } from '@/lib/auth';
export const metadata = { title: 'Aanmelden' };
export const dynamic = 'force-dynamic';
export default async function Pagina() {
  if (heeftDatabase && (await gebruiker())) redirect('/mijn-ruimte');
  return <Voordeur>{heeftDatabase ? <Aanmelden soort="login" /> : <p className="let">De database is nog niet gekoppeld. Voeg in Vercel een Postgres-database toe en start daarna een nieuwe deployment.</p>}</Voordeur>;
}
