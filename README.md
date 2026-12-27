# Slimme Startup door Overname: persoonlijke ruimte (versie 0.2)

## Bijwerken van 0.1 naar 0.2

1. Upload de volledige inhoud van deze map naar dezelfde GitHub-repository. Bestaande bestanden worden overschreven.
2. Voeg in Vercel twee variabelen toe (Production en Preview): `BREVO_API_KEY` en `SENDER_EMAIL`.
3. Start een Redeploy zonder build cache.

De database past zich bij het eerste gebruik zelf aan. Scores, deadlines en bedrijven blijven behouden. De kolom met wachtwoorden wordt gewist: klanten melden zich aan met een link per e-mail.

## Variabelen in Vercel

| Naam | Waarvoor |
|---|---|
| `DATABASE_URL` | Neon Postgres, automatisch via Storage |
| `ADMIN_PASSWORD` | Aanmelden op `/beheer`, minstens 12 tekens |
| `BREVO_API_KEY` | API-sleutel van Brevo, begint met `xkeysib-` |
| `SENDER_EMAIL` | Afzender van de mails, op een domein dat in Brevo geverifieerd is |

Zonder de Brevo-variabelen werkt alles, maar stuur je de aanmeldlinks uit `/beheer` zelf door.

## Wat de tool bewaart

E-mailadres, einddatum van de toegang, datum van aanmaak en laatste aanmelding, profielkeuzes, en scores, statussen en deadlines per code. Er zijn geen vrije tekstvelden. De eigen inbreng blijft in de browser van de klant.

## Bestanden voor klanten

In de map `private`: boek, werkboek (Word en PDF), mappenstructuur en targetwerkboek. Vervang een bestand door een nieuwe versie met dezelfde naam. Ze zijn alleen te downloaden met een geldige toegang. Hou de repository daarom privé.

## Aanpassen

- Werkpunten: `data/werkpunten.json`. Verander een nummer (`id`) nooit als er al klanten zijn.
- Fasen en profielvragen: `lib/lijsten.js`
- Criteria en gewichten van de targetscore: `lib/targetscore.js`
- Kleuren: bovenaan `app/globals.css`
- Verkoper, contactgegevens en prijs: `lib/bedrijf.js`
