import Voordeur from '@/components/Voordeur';
import Aanmelden from '@/components/Aanmelden';
import Beheer, { BeheerAfmelden } from '@/components/Beheer';
import { mollieStand, vervallen } from '@/lib/bestelling';
import { mailKlaar } from '@/lib/mail';
import { isBeheer } from '@/lib/auth';
import { heeftDatabase, sql } from '@/lib/db';
import { werkpunten } from '@/lib/inhoud';
export const metadata = { title: 'Beheer' };
export const dynamic = 'force-dynamic';
export default async function Pagina() {
  if (!heeftDatabase) return <Voordeur><p className="let">De database is nog niet gekoppeld. Voeg in Vercel een Postgres-database toe en start daarna een nieuwe deployment.</p></Voordeur>;
  if ((process.env.ADMIN_PASSWORD || '').length < 12) return <Voordeur><p className="let">Stel in Vercel eerst ADMIN_PASSWORD in, met minstens 12 tekens. Start daarna een nieuwe deployment.</p></Voordeur>;
  if (!(await isBeheer())) return <Voordeur><Aanmelden soort="beheer" /></Voordeur>;
  const DAG = "at time zone 'Europe/Brussels')::date";
  const [klanten, bestellingen, [cijfers]] = await Promise.all([
    // Voortgang: werkpunten van de koper plus het bedrijf dat het verst staat. Alleen totalen, nooit de inhoud.
    sql(`with af as (select gebruiker_id, bedrijf_id, count(*)::int as n from voortgang where status='klaar' or score='nvt' group by 1,2)
      select g.id, g.email, g.naam, g.toegang_tot::text as toegang_tot, g.toegang_tot - current_date as rest,
        (coalesce(g.laatst_actief, g.laatst_aangemeld) ${DAG}::text as gebruikt,
        case when not g.actief then 'geblokkeerd' when g.toegang_tot < current_date then 'afgelopen' when coalesce(g.laatst_actief, g.laatst_aangemeld) is null then 'nieuw'
          when coalesce(g.laatst_actief, g.laatst_aangemeld) < now() - interval '30 days' then 'stil' else 'actief' end as status,
        (select count(*)::int from bedrijven b where b.gebruiker_id=g.id) as bedrijven,
        round(100.0 * (coalesce((select sum(n) from af where af.gebruiker_id=g.id and bedrijf_id is null),0) + coalesce((select max(n) from af where af.gebruiker_id=g.id and bedrijf_id is not null),0)) / $1)::int as pct
      from gebruikers g order by g.aangemaakt desc`, [werkpunten.length]),
    sql(`select id, nr, voornaam, naam, email, bedrijf, btw, straat, postcode, gemeente, bedrag, status, (aangemaakt ${DAG}::text as datum, factuur_op is not null as gefactureerd,
      (herroepen_op ${DAG}::text as herroepen, ((herroepen_op ${DAG} + 14)::text as terug_voor, terugbetaald_op is not null as terugbetaald, afgewezen_op is not null as afgewezen, aangemaakt, herroepen_op, afstand_op, eerste_download from bestellingen order by aangemaakt desc limit 500`),
    sql(`select (select coalesce(sum(bedrag),0)::int from bestellingen where status='betaald' and nr not like 'TEST-%' and terugbetaald_op is null and date_trunc('month', betaald_op at time zone 'Europe/Brussels') = date_trunc('month', now() at time zone 'Europe/Brussels')) as omzet,
      (select count(*)::int from bestellingen where status='open' and nr not like 'TEST-%') as open,
      (select count(*)::int from bestellingen where status='betaald' and nr not like 'TEST-%' and factuur_op is null) as factuur,
      (select count(*)::int from bestellingen where herroepen_op is not null and nr not like 'TEST-%' and status='betaald' and terugbetaald_op is null and afgewezen_op is null) as herroepen,
      (select count(distinct email)::int from boekaanvragen where verloopt > now()) as boek,
      (select count(distinct email)::int from boekaanvragen where verloopt > now() and bevestigd) as boek_ok`),
  ]);
  return <main className="vol"><div className="rij uiteen"><h1>Beheer</h1><BeheerAfmelden /></div><p className="intro">Je ziet wie toegang heeft en hoever iemand staat. Scores, deadlines, codes en antwoorden van klanten blijven verborgen.</p>
    <Beheer klanten={klanten} bestellingen={bestellingen.map(({ aangemaakt, herroepen_op, afstand_op, eerste_download, ...b }) => ({ ...b, vervallen: herroepen_op ? vervallen({ ...b, aangemaakt, herroepen_op, afstand_op, eerste_download }) : null }))} cijfers={cijfers} mollie={mollieStand()} mail={mailKlaar()} /></main>;
}
