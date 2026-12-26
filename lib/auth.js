import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes, scrypt, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
import { sql, heeftDatabase } from './db';

const scryptAsync = promisify(scrypt);
const DAG = 86400000;
export const hash = (t) => createHash('sha256').update(String(t)).digest('hex');
export const nieuwToken = () => randomBytes(32).toString('base64url');

export async function maakWachtwoord(w) {
  const zout = randomBytes(16).toString('hex');
  return `${zout}:${(await scryptAsync(w, zout, 64)).toString('hex')}`;
}
export async function klopt(w, opgeslagen) {
  const [zout, h] = (opgeslagen || `${'0'.repeat(32)}:${'0'.repeat(128)}`).split(':');
  const a = await scryptAsync(String(w), zout, 64);
  return timingSafeEqual(a, Buffer.from(h, 'hex')) && Boolean(opgeslagen);
}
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
  const [u] = await sql(`select g.id, g.email, g.toegang_tot::text as toegang_tot from sessies s join gebruikers g on g.id = s.gebruiker_id
    where s.token_hash=$1 and s.verloopt > now() and not s.beheer and g.actief and g.toegang_tot >= current_date`, [hash(t)]);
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

// Maximaal 8 mislukte pogingen per kwartier, per account en per netwerkadres.
export async function teVeelPogingen(naam) {
  const h = await headers();
  const ip = (h.get('x-forwarded-for') || 'lokaal').split(',')[0].trim();
  const sleutels = [hash('naam:' + naam), hash('ip:' + ip)];
  await sql("delete from pogingen where tijd < now() - interval '1 day'");
  const [a] = await sql("select coalesce(max(n),0)::int as n from (select count(*) n from pogingen where sleutel = any($1) and tijd > now() - interval '15 minutes' group by sleutel) x", [sleutels]);
  return { geblokkeerd: a.n >= 8, mislukt: () => sql('insert into pogingen (sleutel) select unnest($1::text[])', [sleutels]) };
}
