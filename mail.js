import { VERKOPER } from './bedrijf';
// Mails via Brevo. BREVO_API_URL dient alleen voor tests.
export const mailKlaar = () => Boolean(process.env.BREVO_API_KEY && process.env.SENDER_EMAIL);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function opmaak({ titel, alineas, knop, na }) {
  const p = (t) => `<p style="margin:0 0 14px;font:16px/1.55 Arial,sans-serif;color:#123c3e">${esc(t)}</p>`;
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#e4f8f6;padding:24px 12px"><table role="presentation" width="100%"><tr><td align="center"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff">
<tr><td style="background:#123c3e;padding:18px 28px;font:bold 16px Arial,sans-serif;color:#fff">Slimme Startup door Overname<br><span style="font:13px Arial,sans-serif;color:#b9dedb">door Master M&amp;A</span></td></tr>
<tr><td style="padding:26px 28px 12px"><h1 style="margin:0 0 16px;font:bold 22px/1.25 Arial,sans-serif;color:#123c3e">${esc(titel)}</h1>${alineas.map(p).join('')}
<p style="margin:22px 0"><a href="${esc(knop.url)}" style="display:inline-block;background:#17807a;color:#fff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:13px 22px;border-radius:4px">${esc(knop.tekst)}</a></p>${na.map(p).join('')}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #c4dedc;font:12px/1.5 Arial,sans-serif;color:#53706f">${esc(VERKOPER.naam)}, ${esc(VERKOPER.adres)}, ${esc(VERKOPER.nummer)}</td></tr></table></td></tr></table></body></html>`;
}

async function stuur(aan, onderwerp, inhoud) {
  if (!mailKlaar()) return false;
  try {
    const r = await fetch(`${process.env.BREVO_API_URL || 'https://api.brevo.com/v3'}/smtp/email`, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { email: process.env.SENDER_EMAIL, name: 'Slimme Startup' }, to: [{ email: aan }], replyTo: { email: VERKOPER.email }, subject: onderwerp, htmlContent: opmaak(inhoud) }),
    });
    if (!r.ok) console.error(`Brevo: status ${r.status}`);
    return r.ok;
  } catch (e) { console.error(`Brevo niet bereikbaar (${e.name})`); return false; }
}

const altijd = (site) => `Later aanmelden, of op een ander toestel? Ga naar ${site}/login en vul dit e-mailadres in. Je krijgt dan een nieuwe link.`;
export const mailAanmelden = (aan, url, site) => stuur(aan, 'Je link om aan te melden', {
  titel: 'Meld je aan', alineas: ['Klik op de knop om je persoonlijke ruimte te openen. De link werkt één keer en blijft 30 minuten geldig.'],
  knop: { tekst: 'Open mijn ruimte', url }, na: [altijd(site), 'Vroeg je dit niet aan? Dan hoef je niets te doen.'],
});
export const mailWelkom = (aan, url, site, tot) => stuur(aan, 'Je persoonlijke ruimte staat klaar', {
  titel: 'Welkom bij Slimme Startup', alineas: ['In je persoonlijke ruimte vind je het boek, het werkboek, de mappenstructuur en de online tool met alle 140 werkpunten.', `Je toegang loopt tot en met ${tot}.`],
  knop: { tekst: 'Open mijn ruimte', url }, na: ['Deze knop werkt één keer en blijft 7 dagen geldig.', altijd(site), `Lukt het niet? Antwoord op deze mail of bel ${VERKOPER.telefoon}.`],
});
