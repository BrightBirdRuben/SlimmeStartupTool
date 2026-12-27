import { sql } from '@/lib/db';
import { controleerBetaling } from '@/lib/bestelling';
import { SITE } from '@/lib/bedrijf';
// Melding van Mollie. Bij een fout antwoorden we 500, dan probeert Mollie het later opnieuw.
export async function POST(req) {
  try {
    const id = String((await req.formData()).get('id') || '');
    const [b] = id ? await sql('select * from bestellingen where mollie_id=$1', [id]) : [];
    if (b) await controleerBetaling(b, process.env.VERCEL_ENV === 'production' ? SITE : new URL(req.url).origin);
    return new Response('ok');
  } catch (e) { console.error(e.message); return new Response('fout', { status: 500 }); }
}
