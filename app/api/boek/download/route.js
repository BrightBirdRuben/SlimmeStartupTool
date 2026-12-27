import { sql } from '@/lib/db';
import { hash } from '@/lib/auth';
import { stuurBestand } from '@/lib/bestand';
export async function GET(req) {
  const [a] = await sql('select 1 from boekaanvragen where token_hash=$1 and bevestigd and verloopt > now()', [hash(new URL(req.url).searchParams.get('t'))]);
  if (!a) return Response.redirect(new URL('/gratis-boek', req.url), 303);
  return stuurBestand('slimme-startup-door-overname.pdf', 'Slimme Startup door Overname.pdf', 'application/pdf');
}
