'use client';
import { useState } from 'react';
import { stuur } from '@/lib/stuur';
import { tel } from '@/lib/meet';
const Val = () => <div className="val" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;

export function BoekFormulier({ scan, knop = 'Stuur mij het boek' }) {
  const [s, zet] = useState({});
  if (s.klaar) return <div className="gelukt" role="status"><h3>Kijk in je mailbox</h3><p>We stuurden een mail naar {s.klaar}. Klik op de knop in die mail om {scan ? 'je resultaat te bewaren en ' : ''}het boek te downloaden. Niets gekregen? Kijk ook bij ongewenste mail.</p></div>;
  return <form className="form" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); zet({ bezig: true });
    const r = await stuur('boek', { voornaam: f.get('voornaam'), email: f.get('email'), nieuwsbrief: f.get('nieuwsbrief') === 'on', website: f.get('website'), scan }); if (r.ok) tel(scan ? 'scan_aangevraagd' : 'boek_aangevraagd'); zet(r.ok ? { klaar: f.get('email') } : { fout: r.fout }); }}>
    <label className="veld">Voornaam<input name="voornaam" type="text" autoComplete="given-name" maxLength={60} required /></label>
    <label className="veld">E-mailadres<input name="email" type="email" autoComplete="email" required /></label>
    <label className="vink"><input name="nieuwsbrief" type="checkbox" /><span>Stuur mij ook de nieuwsbrief met tips over overnames. Dit is niet nodig om het boek te krijgen.</span></label><Val />
    {s.fout && <p className="fout" role="alert">{s.fout}</p>}
    <button className="knop" disabled={s.bezig}>{knop}</button>
    <p className="klein">We gebruiken je gegevens om het boek te sturen. Lees hoe in onze <a href="/privacy">privacyverklaring</a>.</p></form>;
}
export function BoekDownload({ token }) {
  const [s, zet] = useState({}); const url = `/api/boek/download?t=${encodeURIComponent(token)}`;
  if (s.klaar) return <div className="gelukt" role="status"><h3>Je download start</h3><p>Start hij niet vanzelf? <a href={url}>Download het boek opnieuw</a>.</p><p style={{ marginTop: 12 }}><a className="knop stil" href="/koperscan">Doe nu de koperscan</a></p></div>;
  return <><button className="knop groot" disabled={s.bezig} onClick={async () => { zet({ bezig: true }); const r = await stuur('boek/bevestig', { token }); if (r.ok) { zet({ klaar: true }); window.location.href = url; } else zet({ fout: r.fout }); }}>Bevestig en download het boek</button>
    {s.fout && <p className="fout" role="alert" style={{ marginTop: 14 }}>{s.fout} <a href="/gratis-boek">Vraag het boek aan</a>.</p>}</>;
}
export function ContactFormulier() {
  const [s, zet] = useState({});
  if (s.klaar) return <div className="gelukt" role="status"><h3>Je vraag is verstuurd</h3><p>Je krijgt een antwoord op het e-mailadres dat je opgaf.</p></div>;
  return <form className="form" onSubmit={async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)); zet({ bezig: true }); const r = await stuur('contact', f); if (r.ok) tel('contact_verstuurd'); zet(r.ok ? { klaar: true } : { fout: r.fout }); }}>
    <label className="veld">Naam<input name="naam" type="text" autoComplete="name" required /></label><label className="veld">E-mailadres<input name="email" type="email" autoComplete="email" required /></label>
    <label className="veld">Je vraag<textarea name="bericht" rows={6} maxLength={4000} required /></label><p className="klein">Vermeld geen namen of cijfers van een bedrijf dat je wilt kopen.</p><Val />
    {s.fout && <p className="fout" role="alert">{s.fout}</p>}<button className="knop" disabled={s.bezig}>Verstuur je vraag</button></form>;
}
export function HerroepFormulier() {
  const [s, zet] = useState({}); const [h, zetH] = useState(null);
  if (s.klaar) return <div className="gelukt" role="status"><h3>Je herroeping is ontvangen</h3><p>We ontvingen ze op {s.klaar} en stuurden een bevestiging naar {h.email}. Daarin lees je wat er nu gebeurt.</p></div>;
  if (h) return <div className="form"><p><strong>{h.naam}</strong><br />{h.email}<br />{h.nr ? `Bestelnummer ${h.nr}` : 'Geen bestelnummer ingevuld'}</p>{s.fout && <p className="fout" role="alert">{s.fout}</p>}
    <div className="rij"><button className="knop" disabled={s.bezig} onClick={async () => { zet({ bezig: true }); const r = await stuur('herroepen', h); zet(r.ok ? { klaar: r.moment } : { fout: r.fout }); }}>Herroeping bevestigen</button><button className="knop stil" onClick={() => { zetH(null); zet({}); }}>Pas aan</button></div></div>;
  return <form className="form" onSubmit={(e) => { e.preventDefault(); zetH(Object.fromEntries(new FormData(e.currentTarget))); }}>
    <label className="veld">Naam<input name="naam" type="text" autoComplete="name" required /></label><label className="veld">E-mailadres van je bestelling<input name="email" type="email" autoComplete="email" required /></label>
    <label className="veld">Bestelnummer<input name="nr" type="text" placeholder="SS-..." /></label><p className="klein">Je vindt het nummer in de mail over je bestelling. Heb je het niet, laat het veld dan leeg.</p><button className="knop">Hier de overeenkomst herroepen</button></form>;
}
export function BestelFormulier({ mollie, prijs, excl }) {
  const [s, zet] = useState({}); const [soort, zetSoort] = useState('particulier'); const zak = soort === 'onderneming';
  return <form className="form breedform" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); zet({ bezig: true });
    const r = await stuur('bestelling', { ...Object.fromEntries(f), soort, voorwaarden: f.get('voorwaarden') === 'on', meteen: f.get('meteen') === 'on' }); if (r.ok) { tel('bestelling_geplaatst'); window.location.href = r.naar; } else zet({ fout: r.fout }); }}>
    <fieldset><legend>Ik koop als</legend><div className="opties">{[['particulier', 'Particulier'], ['onderneming', 'Onderneming']].map(([v, t]) => <label key={v}><input type="radio" name="soort" value={v} checked={soort === v} onChange={() => zetSoort(v)} />{t}</label>)}</div></fieldset>
    <div className="twee"><label className="veld">Voornaam<input name="voornaam" type="text" autoComplete="given-name" required /></label><label className="veld">Naam<input name="naam" type="text" autoComplete="family-name" required /></label></div>
    <label className="veld">E-mailadres<input name="email" type="email" autoComplete="email" required /></label><p className="klein onder">Met dit adres meld je je later aan.</p>
    {zak && <div className="twee"><label className="veld">Onderneming<input name="bedrijf" type="text" autoComplete="organization" required /></label><label className="veld">Btw-nummer<input name="btw" type="text" placeholder="BE0123.456.789" required /></label></div>}
    <label className="veld">Straat en nummer<input name="straat" type="text" autoComplete="street-address" required /></label>
    <div className="twee smal"><label className="veld">Postcode<input name="postcode" type="text" inputMode="numeric" maxLength={4} autoComplete="postal-code" required /></label><label className="veld">Gemeente<input name="gemeente" type="text" autoComplete="address-level2" required /></label></div>
    <label className="vink"><input name="voorwaarden" type="checkbox" required /><span>Ik ga akkoord met de <a href="/voorwaarden" target="_blank">verkoopvoorwaarden</a> en las de <a href="/privacy" target="_blank">privacyverklaring</a>.</span></label>
    {!zak && <label className="vink"><input name="meteen" type="checkbox" required /><span>Ik wil meteen toegang en weet dat mijn herroepingsrecht vervalt zodra ik een bestand uit het betaalde pakket download.</span></label>}<Val />
    {s.fout && <p className="fout" role="alert">{s.fout}</p>}
    <button className="knop groot" disabled={s.bezig}>{mollie ? `Bestellen en ${prijs} betalen` : `Bestellen met betalingsverplichting, ${prijs}`}</button>
    <p className="klein">{prijs} incl. 21% btw{zak ? ` (${excl} excl.)` : ''}. {mollie ? 'Je betaalt veilig via Mollie.' : 'Je krijgt de betaalgegevens per mail, binnen één werkdag.'}</p></form>;
}
