import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, timingSafeEqual } from 'crypto';
import { sql, heeftDatabase } from './db';

const DAG = 86400000;
export const hash = (t) => createHash('sha256').update(String(t)).digest('hex');
export const nieuwToken = () => randomBytes(32).toString('base64url');

export function kloptBeheer(w) {
  const juist = process.env.ADMIN_PASSWORD;
  if (!juist || juist.length < 12) return false;
  return timingSafeEqual(Buffer.from(hash(w)), Buffer.from(hash(juist)));
}

const NAAM = { gebruiker: 'sso_sessie', beheer: 'sso_beheer' };

export async function startSessie(gebruikerId, beheer = false) {
  const token = nieuwToken();
  const duur = beheer ? DAG / 2 : 30 * DAG;
  await sql('delete from sessies where verloopt < now()');
  await sql('insert into sessies (token_hash, gebruiker_id, beheer, verloopt) values ($1,$2,$3,$4)',
    [hash(token), gebruikerId, beheer, new Date(Date.now() + duur)]);
  (await cookies()).set(beheer ? NAAM.beheer : NAAM.gebruiker, token, {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && process.env.LOKAAL !== '1', path: '/', maxAge: duur / 1000,
  });
}
export async function stopSessie(beheer = false) {
  const c = await cookies();
  const n = beheer ? NAAM.beheer : NAAM.gebruiker;
  const t = c.get(n)?.value;
  if (t) await sql('delete from sessies where token_hash=$1', [hash(t)]);
  c.delete(n);
}
export async function gebruiker() {
  const t = (await cookies()).get(NAAM.gebruiker)?.value;
  if (!t) return null;
  const [u] = await sql(`select g.id, g.email, g.toegang_tot::text as toegang_tot, g.toegang_tot >= current_date as toegang from sessies s join gebruikers g on g.id = s.gebruiker_id
    where s.token_hash=$1 and s.verloopt > now() and not s.beheer and g.actief`, [hash(t)]);
  // Alleen het tijdstip van het laatste gebruik, hooguit één keer per uur bijgewerkt.
  if (u) await sql("update gebruikers set laatst_actief=now() where id=$1 and (laatst_actief is null or laatst_actief < now() - interval '1 hour')", [u.id]);
  return u || null;
}
export async function eisGebruiker() {
  if (!heeftDatabase) redirect('/login');
  return (await gebruiker()) || redirect('/login');
}
export async function isBeheer() {
  const t = (await cookies()).get(NAAM.beheer)?.value;
  if (!t) return false;
  return (await sql('select 1 from sessies where token_hash=$1 and beheer and verloopt > now()', [hash(t)])).length > 0;
}

// Eenmalige aanmeldlink. Alleen de hash komt in de database.
export async function maakLink(gebruikerId, minuten, site) {
  const t = nieuwToken();
  await sql('delete from uitnodigingen where verloopt < now()');
  await sql('insert into uitnodigingen (token_hash, gebruiker_id, verloopt) values ($1,$2, now() + make_interval(mins => $3))', [hash(t), gebruikerId, minuten]);
  return `${site}/uitnodiging/${t}`;
}

// Telt pogingen per kwartier, per naam (max. 8) en per netwerkadres (max. 20).
export async function teVeelPogingen(naam) {
  const ip = ((await headers()).get('x-forwarded-for') || 'lokaal').split(',')[0].trim();
  const n = hash('naam:' + naam), i = hash('ip:' + ip);
  await sql("delete from pogingen where tijd < now() - interval '1 day'");
  const [a] = await sql("select count(*) filter (where sleutel=$1)::int as naam, count(*) filter (where sleutel=$2)::int as ip from pogingen where sleutel in ($1,$2) and tijd > now() - interval '15 minutes'", [n, i]);
  return { geblokkeerd: a.naam >= 8 || a.ip >= 20, tel: () => sql('insert into pogingen (sleutel) values ($1),($2)', [n, i]) };
}
