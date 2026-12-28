import { Pool } from 'pg';

// verify-full: altijd versleuteld, met controle van het certificaat.
const url = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').replace(/sslmode=(require|prefer|verify-ca)/, 'sslmode=verify-full');
export const heeftDatabase = Boolean(url);

const SCHEMA = `
create table if not exists gebruikers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  actief boolean not null default true,
  toegang_tot date not null,
  aangemaakt timestamptz not null default now(),
  laatst_aangemeld timestamptz
);
create table if not exists uitnodigingen (
  token_hash text primary key,
  gebruiker_id uuid not null references gebruikers(id) on delete cascade,
  verloopt timestamptz not null
);
create table if not exists sessies (
  token_hash text primary key,
  gebruiker_id uuid references gebruikers(id) on delete cascade,
  beheer boolean not null default false,
  verloopt timestamptz not null
);
create table if not exists bedrijven (
  id uuid primary key default gen_random_uuid(),
  gebruiker_id uuid not null references gebruikers(id) on delete cascade,
  nr integer not null,
  status text not null default 'actief',
  aangemaakt timestamptz not null default now(),
  unique (gebruiker_id, nr)
);
create table if not exists voortgang (
  gebruiker_id uuid not null references gebruikers(id) on delete cascade,
  bedrijf_id uuid references bedrijven(id) on delete cascade,
  werkpunt text not null,
  score text,
  status text not null default 'te_doen',
  deadline date,
  bijgewerkt timestamptz not null default now()
);
create unique index if not exists voortgang_koper on voortgang (gebruiker_id, werkpunt) where bedrijf_id is null;
create unique index if not exists voortgang_bedrijf on voortgang (bedrijf_id, werkpunt) where bedrijf_id is not null;
create table if not exists punten (
  bedrijf_id uuid not null references bedrijven(id) on delete cascade,
  criterium text not null,
  punten smallint not null,
  primary key (bedrijf_id, criterium)
);
create table if not exists profielen (
  gebruiker_id uuid primary key references gebruikers(id) on delete cascade,
  gegevens jsonb not null default '{}'
);
create table if not exists pogingen (
  sleutel text not null,
  tijd timestamptz not null default now()
);
create index if not exists pogingen_sleutel on pogingen (sleutel, tijd);
alter table gebruikers drop column if exists wachtwoord;
create table if not exists boekaanvragen (
  token_hash text primary key,
  email text not null,
  voornaam text not null,
  nieuwsbrief boolean not null default false,
  bevestigd boolean not null default false,
  verloopt timestamptz not null
);
create table if not exists bestellingen (
  id uuid primary key default gen_random_uuid(),
  nr text not null unique,
  email text not null, voornaam text not null, naam text not null,
  straat text not null, postcode text not null, gemeente text not null,
  bedrijf text, btw text,
  bedrag integer not null,
  status text not null default 'open',
  mollie_id text,
  aangemaakt timestamptz not null default now(),
  betaald_op timestamptz,
  herroepen_op timestamptz
);
alter table gebruikers add column if not exists naam text;
alter table gebruikers add column if not exists laatst_actief timestamptz;
alter table bestellingen add column if not exists factuur_op timestamptz;
alter table bestellingen add column if not exists terugbetaald_op timestamptz;
alter table bestellingen add column if not exists afstand_op timestamptz;
alter table bestellingen add column if not exists gebruiker_id uuid;
alter table bestellingen add column if not exists eerste_download timestamptz;
alter table bestellingen add column if not exists afgewezen_op timestamptz;
create table if not exists startstappen (
  gebruiker_id uuid not null references gebruikers(id) on delete cascade,
  stap smallint not null,
  primary key (gebruiker_id, stap)
);
create table if not exists zoekplannen (
  gebruiker_id uuid primary key references gebruikers(id) on delete cascade,
  tempo text not null
);
create table if not exists zoekweken (
  gebruiker_id uuid not null references gebruikers(id) on delete cascade,
  week date not null,
  gevonden smallint not null, aangesproken smallint not null, gesprek smallint not null, shortlist smallint not null,
  primary key (gebruiker_id, week)
);
create table if not exists plannen90 (
  bedrijf_id uuid primary key references bedrijven(id) on delete cascade,
  start date not null,
  inst jsonb not null default '{}'
);
create table if not exists taken90 (
  bedrijf_id uuid not null references bedrijven(id) on delete cascade,
  taak text not null,
  status text not null,
  wie text not null,
  prio boolean not null default false,
  tegen smallint,
  primary key (bedrijf_id, taak)
);
create table if not exists pols90 (
  bedrijf_id uuid not null references bedrijven(id) on delete cascade,
  week smallint not null,
  thema text not null,
  kleur text not null,
  primary key (bedrijf_id, week, thema)
);
create table if not exists vlaggen (
  bedrijf_id uuid not null references bedrijven(id) on delete cascade,
  vlag text not null,
  antwoord text not null,
  aanpak text,
  primary key (bedrijf_id, vlag)
);
create table if not exists controles (
  bedrijf_id uuid not null references bedrijven(id) on delete cascade,
  punt text not null,
  status text not null,
  gevolg text,
  primary key (bedrijf_id, punt)
);
`;

const g = globalThis;

function pool() {
  if (!url) throw new Error('DATABASE_URL ontbreekt');
  if (!g._pool) g._pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 10000 });
  return g._pool;
}

// Maakt de tabellen aan bij het eerste gebruik. De vergrendeling voorkomt dat twee starts elkaar hinderen.
async function schema() {
  const c = await pool().connect();
  try {
    await c.query('begin');
    await c.query('select pg_advisory_xact_lock(481516)');
    await c.query(SCHEMA);
    await c.query('commit');
  } catch (e) {
    await c.query('rollback').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

export async function sql(tekst, waarden = []) {
  if (!g._schema) g._schema = schema().catch((e) => { g._schema = null; throw e; });
  await g._schema;
  return (await pool().query(tekst, waarden)).rows;
}
