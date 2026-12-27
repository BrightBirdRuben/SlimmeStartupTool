import { headers } from 'next/headers';
import { gebruiker, isBeheer } from './auth';

export const ok = (d = {}) => Response.json({ ok: true, ...d });
export const fout = (tekst, status = 400) => Response.json({ ok: false, fout: tekst }, { status });

async function zelfdeSite() {
  const h = await headers();
  const o = h.get('origin');
  if (!o) return false;
  try { return new URL(o).host === (h.get('x-forwarded-host') || h.get('host')); } catch { return false; }
}
// Elke wijziging komt van onze eigen pagina's, met geldige JSON en, waar nodig, een aangemelde gebruiker.
export const VERLOPEN = 'Je toegang is afgelopen. Je kunt alles nog bekijken en je gegevens downloaden, maar niets meer wijzigen.';
export const route = (wie, werk, { ookVerlopen = false } = {}) => async (req) => {
  try {
    if (!(await zelfdeSite())) return fout('Deze aanvraag komt niet van de tool zelf.', 403);
    let u = null;
    if (wie === 'gebruiker') { u = await gebruiker(); if (!u) return fout('Je bent niet meer aangemeld. Meld je opnieuw aan.', 401); if (!u.toegang && !ookVerlopen) return fout(VERLOPEN, 403); }
    if (wie === 'beheer' && !(await isBeheer())) return fout('Meld je opnieuw aan als beheerder.', 401);
    const d = await req.json().catch(() => null);
    if (!d || typeof d !== 'object') return fout('De gegevens konden niet gelezen worden.');
    return await werk(d, u);
  } catch (e) {
    console.error(e);
    return fout('Opslaan is niet gelukt. Probeer het over een minuut opnieuw.', 500);
  }
};
export const site = async () => (await headers()).get('origin');
