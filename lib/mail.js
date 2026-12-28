import { VERKOPER, PRIJS, bedrag, exclBtw } from './bedrijf';
// Mails en contacten via Brevo. BREVO_API_URL dient alleen voor tests.
export const mailKlaar = () => Boolean(process.env.BREVO_API_KEY && process.env.SENDER_EMAIL);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function opmaak({ titel, alineas, knop, na = [] }) {
  const p = (t) => `<p style="margin:0 0 14px;font:16px/1.55 Arial,sans-serif;color:#123c3e">${esc(t)}</p>`;
  return `<!doctype html><html lang="nl"><body style="margin:0;background:#e4f8f6;padding:24px 12px"><table role="presentation" width="100%"><tr><td align="center"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff">
<tr><td style="background:#123c3e;padding:18px 28px;font:bold 16px Arial,sans-serif;color:#fff">Slimme Startup door Overname<br><span style="font:13px Arial,sans-serif;color:#b9dedb">door Master M&amp;A</span></td></tr>
<tr><td style="padding:26px 28px 12px"><h1 style="margin:0 0 16px;font:bold 22px/1.25 Arial,sans-serif;color:#123c3e">${esc(titel)}</h1>${alineas.map(p).join('')}
${knop ? `<p style="margin:22px 0"><a href="${esc(knop.url)}" style="display:inline-block;background:#17807a;color:#fff;text-decoration:none;font:bold 16px Arial,sans-serif;padding:13px 22px;border-radius:4px">${esc(knop.tekst)}</a></p>` : ''}${na.map(p).join('')}</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid #c4dedc;font:12px/1.5 Arial,sans-serif;color:#53706f">${esc(VERKOPER.naam)}, ${esc(VERKOPER.adres)}, ${esc(VERKOPER.nummer)}</td></tr></table></td></tr></table></body></html>`;
}

async function stuur(aan, onderwerp, inhoud, antwoordAan = VERKOPER.email) {
  if (!mailKlaar()) return false;
  try {
    const r = await fetch(`${process.env.BREVO_API_URL || 'https://api.brevo.com/v3'}/smtp/email`, {
      method: 'POST', signal: AbortSignal.timeout(10000),
      headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { email: process.env.SENDER_EMAIL, name: 'Slimme Startup' }, to: [{ email: aan }], replyTo: { email: antwoordAan }, subject: onderwerp, htmlContent: opmaak(inhoud) }),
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
  titel: 'Welkom bij Slimme Startup', alineas: ['In je persoonlijke ruimte vind je het boek, het werkboek, de mappenstructuur, de tools en alle 140 werkpunten. Begin met je startplan: 14 korte stappen, één per dag.', `Je toegang loopt tot en met ${tot}.`],
  knop: { tekst: 'Open mijn ruimte', url }, na: ['Deze knop werkt één keer en blijft 7 dagen geldig.', altijd(site), `Lukt het niet? Antwoord op deze mail of bel ${VERKOPER.telefoon}.`],
});

// Contact in Brevo, op de lijsten waarvan het nummer in Vercel staat.
export async function bewaarContact(email, voornaam, lijsten) {
  if (!mailKlaar()) return;
  const listIds = lijsten.map((l) => Number(process.env[l])).filter(Boolean);
  try {
    const r = await fetch(`${process.env.BREVO_API_URL || 'https://api.brevo.com/v3'}/contacts`, {
      method: 'POST', signal: AbortSignal.timeout(10000), headers: { 'api-key': process.env.BREVO_API_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ email, updateEnabled: true, ...(voornaam ? { attributes: { FIRSTNAME: voornaam } } : {}), ...(listIds.length ? { listIds } : {}) }),
    });
    if (!r.ok) console.error(`Brevo contact: status ${r.status}`);
  } catch (e) { console.error(`Brevo niet bereikbaar (${e.name})`); }
}
const INTERN = () => process.env.NOTIFY_EMAIL || VERKOPER.email;

export const mailBoek = (aan, voornaam, url, nieuwsbrief, r) => stuur(aan, r ? 'Je koperscan en het gratis boek' : 'Je gratis boek: Slimme Startup door Overname', {
  titel: `Dag ${voornaam}`,
  alineas: [
    ...(r ? [`Je resultaat op de koperscan: ${r.totaal} op 100. ${r.oordeel}.`, ...r.themas.map((t) => `${t.naam}: ${t.pct}%`), ...r.rood.map((k) => `Rode vlag, ${k.naam.toLowerCase()}: ${k.dan}.`),
      ...(r.prioriteiten.length ? ['Je eerste stappen:', ...r.prioriteiten.map((p, i) => `${i + 1}. ${p.titel}. ${p.stap}`)] : [])] : []),
    'Met de knop hieronder bevestig je je e-mailadres en download je het boek.',
    ...(nieuwsbrief ? ['Je bevestigt dan ook je inschrijving op de nieuwsbrief. Uitschrijven kan altijd.'] : []),
  ],
  knop: { tekst: 'Bevestig en download het boek', url }, na: ['De link blijft 30 dagen geldig. Vroeg je dit niet aan? Dan hoef je niets te doen.'],
});
// Bevestigt schriftelijk waar de klant bij zijn bestelling mee instemde. Dat is nodig opdat het herroepingsrecht vervalt.
const herroep = (site) => `Je vroeg om meteen toegang en ging ermee akkoord dat je herroepingsrecht vervalt zodra je een bestand uit het betaalde pakket downloadt. Tot dan kun je binnen 14 dagen na je bestelling herroepen op ${site}/herroepen.`;
const REDEN = { onderneming: 'De aankoop gebeurde door een onderneming. Het herroepingsrecht geldt alleen voor particulieren.', termijn: 'De termijn van 14 dagen na de bestelling is voorbij.', download: 'Na de betaling is een bestand uit het betaalde pakket gedownload. Bij de bestelling is ermee ingestemd dat het herroepingsrecht dan vervalt.' };
const adres = (b) => [b.straat, `${b.postcode} ${b.gemeente}`].join(', ');
export const mailBestellingIntern = (b, site, betaald) => stuur(INTERN(), `${betaald ? 'Betaald' : 'Nieuwe bestelling'}: ${b.nr}`, {
  titel: betaald ? `Bestelling ${b.nr} is betaald` : `Nieuwe bestelling ${b.nr}`,
  alineas: [`${b.voornaam} ${b.naam}, ${b.email}`, b.bedrijf ? `Onderneming: ${b.bedrijf}, ${b.btw}` : 'Particulier', `Facturatieadres: ${adres(b)}`, `Bedrag: ${bedrag(b.bedrag)} incl. ${PRIJS.btw}% btw (${bedrag(exclBtw(b.bedrag))} excl.)`,
    betaald ? 'De klant kreeg automatisch toegang. Maak nog de factuur.' : 'Stuur de betaalgegevens. Klik na de betaling in het beheer op "Betaald, geef toegang".'],
  knop: { tekst: 'Open het beheer', url: `${site}/beheer` },
}, b.email);
export const mailBestellingKlant = (b, site) => stuur(b.email, `Je bestelling ${b.nr}`, {
  titel: 'Bedankt voor je bestelling',
  alineas: [`Volledige toegang tot Slimme Startup, ${PRIJS.maanden} maanden.`, `Bedrag: ${bedrag(b.bedrag)} incl. ${PRIJS.btw}% btw. Bestelnummer: ${b.nr}.`,
    'Je krijgt binnen één werkdag de betaalgegevens. Na je betaling ontvang je een mail met de link naar je persoonlijke ruimte.',
    ...(b.bedrijf ? [] : [herroep(site)])],
  knop: { tekst: 'Lees de verkoopvoorwaarden', url: `${site}/voorwaarden` },
});
export const mailBetaaldKlant = (b, url, site, tot) => stuur(b.email, 'Je persoonlijke ruimte staat klaar', {
  titel: `Welkom, ${b.voornaam}`,
  alineas: ['Je betaling is ontvangen. In je persoonlijke ruimte vind je het boek, het werkboek, de mappenstructuur, de tools en alle 140 werkpunten. Begin met je startplan: 14 korte stappen, één per dag.', `Bestelnummer ${b.nr}, ${bedrag(b.bedrag)} incl. ${PRIJS.btw}% btw. Je factuur volgt apart.`, `Je toegang loopt tot en met ${tot}.`,
    ...(b.bedrijf ? [] : [herroep(site), `De verkoopvoorwaarden staan op ${site}/voorwaarden.`])],
  knop: { tekst: 'Open mijn ruimte', url }, na: ['Deze knop werkt één keer en blijft 7 dagen geldig.', altijd(site), `Lukt het niet? Antwoord op deze mail of bel ${VERKOPER.telefoon}.`],
});
export const mailHerroeping = async (h, moment) => {
  const nr = `Bestelnummer: ${h.nr || 'niet ingevuld'}.`;
  const intern = await stuur(INTERN(), `Herroeping: ${h.nr || h.email}`, { titel: 'Een klant herroept zijn aankoop', alineas: [`${h.naam}, ${h.email}`, nr, `Ontvangen op ${moment}.`,
    ...(!h.gevonden ? ['Er is geen bestelling gevonden met deze gegevens. Kijk dit na.', 'Geldt het herroepingsrecht, betaal dan terug binnen 14 dagen.'] : h.vervallen ? [`Het herroepingsrecht lijkt vervallen. ${REDEN[h.vervallen]}`, 'Kijk het na en geef de klant binnen 14 dagen een antwoord.'] : ['Het herroepingsrecht geldt nog.', 'Betaal het bedrag terug binnen 14 dagen en stop de toegang.'])] }, h.email);
  const klant = await stuur(h.email, 'We hebben je herroeping ontvangen', { titel: 'Je herroeping is ontvangen', alineas: [`Dag ${h.naam}, op ${moment} ontvingen we de herroeping van je aankoop van Slimme Startup.`, nr,
    ...(h.vervallen ? [`Volgens onze gegevens geldt het herroepingsrecht niet meer. ${REDEN[h.vervallen]}`, 'We kijken je vraag na en geven je binnen 14 dagen een antwoord. Klopt dit volgens jou niet, antwoord dan op deze mail.'] : ['We kijken je bestelling na. Als het herroepingsrecht geldt, krijg je je geld terug binnen 14 dagen, op dezelfde manier als je betaalde.'])] });
  return intern && klant;
};
export const mailContact = (c) => stuur(INTERN(), `Vraag via slimmestartup.be van ${c.naam}`, { titel: `Vraag van ${c.naam}`, alineas: [c.email, ...c.bericht.split(/\n+/).filter(Boolean)] }, c.email);
// Aanvraag voor begeleiding door Master M&A: naar het kantoor, met een kopie van de antwoorden naar de aanvrager.
export async function mailExpert(a) {
  const rijen = [`Hulp bij: ${a.hulp}`, `Situatie: ${a.fase}`, `Termijn: ${a.termijn}`, `Eigen inbreng: ${a.inbreng}`, `Sector: ${a.sector.join(', ') || 'niet ingevuld'}`, `Regio: ${a.regio.join(', ') || 'niet ingevuld'}`, ...(a.bericht ? [`Toelichting: ${a.bericht}`] : [])];
  const weg = await stuur(INTERN(), `Aanvraag begeleiding: ${a.hulp}, ${a.naam}`, { titel: `Aanvraag van ${a.naam}`, alineas: [a.email, ...(a.telefoon ? [a.telefoon] : []), ...rijen], na: ['Antwoord op deze mail om de aanvrager te bereiken.'] }, a.email);
  if (weg) await stuur(a.email, 'We ontvingen je aanvraag', { titel: 'Je aanvraag is goed aangekomen', alineas: ['Ruben De Ruyck van Master M&A neemt contact met je op voor een eerste gesprek van 30 minuten. Dat is gratis en vrijblijvend.', 'Dit gaf je door:', ...rijen], na: ['Klopt er iets niet, of wil je je aanvraag intrekken? Antwoord dan op deze mail.'] });
  return weg;
}
