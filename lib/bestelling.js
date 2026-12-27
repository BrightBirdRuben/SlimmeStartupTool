import { sql } from './db';
import { maakLink } from './auth';
import { bewaarContact, mailBestellingIntern, mailBetaaldKlant } from './mail';
import { PRIJS } from './bedrijf';
import { datum } from './toon';

const MOLLIE = process.env.MOLLIE_API_URL || 'https://api.mollie.com/v2'; // MOLLIE_API_URL alleen voor tests
export const mollieKlaar = () => Boolean(process.env.MOLLIE_API_KEY);
async function mollie(pad, body) {
  const r = await fetch(MOLLIE + pad, { method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${process.env.MOLLIE_API_KEY}`, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`Mollie: status ${r.status}`);
  return r.json();
}
export const alsBedrag = (cent) => (cent / 100).toFixed(2);

export async function startBetaling(b, site) {
  const p = await mollie('/payments', { amount: { currency: 'EUR', value: alsBedrag(b.bedrag) }, description: `Slimme Startup ${b.nr}`, locale: 'nl_BE', redirectUrl: `${site}/bestelling/${b.id}`, webhookUrl: `${site}/api/mollie`, metadata: { bestelling: b.id } });
  await sql('update bestellingen set mollie_id=$2 where id=$1', [b.id, p.id]);
  return p._links.checkout.href;
}

// Eén bestelling geeft precies één keer toegang, ook als Mollie dezelfde melding meerdere keren stuurt.
export async function geefToegang(id, site) {
  const [b] = await sql(`with b as (update bestellingen set status='betaald', betaald_op=now() where id=$1 and status <> 'betaald' returning *),
    g as (insert into gebruikers (email, toegang_tot) select email, (current_date + make_interval(months => $2))::date from b
      on conflict (email) do update set actief=true, toegang_tot=(greatest(gebruikers.toegang_tot, current_date) + make_interval(months => $2))::date returning id, toegang_tot::text as tot)
    select b.*, g.id as gebruiker_id, g.tot from b, g`, [id, PRIJS.maanden]);
  if (!b) return null;
  const gemaild = await mailBetaaldKlant(b, await maakLink(b.gebruiker_id, 7 * 24 * 60, site), site, datum(b.tot));
  await bewaarContact(b.email, b.voornaam, ['BREVO_CUSTOMER_LIST_ID']);
  return { b, gemaild };
}

// Vraagt de status altijd op bij Mollie zelf. Een melding van buitenaf is nooit bewijs van betaling.
export async function controleerBetaling(b, site) {
  if (b.status === 'betaald' || !b.mollie_id || !mollieKlaar()) return b.status;
  const p = await mollie(`/payments/${encodeURIComponent(b.mollie_id)}`);
  if (p.status === 'paid' && p.metadata?.bestelling === b.id && p.amount?.currency === 'EUR' && p.amount.value === alsBedrag(b.bedrag)) {
    const r = await geefToegang(b.id, site);
    if (r) await mailBestellingIntern(r.b, site, true);
    return 'betaald';
  }
  return ['canceled', 'expired', 'failed'].includes(p.status) ? 'mislukt' : 'open';
}
