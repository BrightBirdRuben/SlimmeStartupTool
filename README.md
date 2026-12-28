# slimmestartup.be: website en persoonlijke ruimte (versie 0.13)

## Online zetten (vanaf een oudere versie)

1. Upload de volledige inhoud van deze map naar dezelfde GitHub-repository. Bestaande bestanden worden overschreven.
2. Voeg in Vercel deze variabelen toe, als ze er nog niet staan (Production en Preview): `BREVO_API_KEY` en `SENDER_EMAIL`.
3. Start een Redeploy zonder build cache.

De database past zich bij het eerste gebruik zelf aan. Scores, deadlines en bedrijven blijven behouden. De kolom met wachtwoorden wordt gewist: klanten melden zich aan met een link per e-mail.

## Variabelen in Vercel

| Naam | Waarvoor |
|---|---|
| `DATABASE_URL` | Neon Postgres, automatisch via Storage |
| `ADMIN_PASSWORD` | Aanmelden op `/beheer`, minstens 12 tekens |
| `BREVO_API_KEY` | API-sleutel van Brevo, begint met `xkeysib-` |
| `SENDER_EMAIL` | Afzender van de mails, op een domein dat in Brevo geverifieerd is |
| `GA_ID` | Optioneel: meet-ID van Google Analytics (`G-...`). Zonder deze variabele is er geen meting en geen cookiemelding. Na een wijziging opnieuw deployen |
| `NOTIFY_EMAIL` | Optioneel: waar bestellingen en vragen aankomen. Standaard deruyck@masterma.be |
| `BREVO_BOOK_LIST_ID`, `BREVO_NEWSLETTER_LIST_ID`, `BREVO_CUSTOMER_LIST_ID` | Optioneel: nummers van je lijsten in Brevo |
| `MOLLIE_API_KEY` | `test_...`: alleen de aangemelde beheerder kan testbetalingen doen. `live_...`: klanten betalen online en krijgen automatisch toegang |

Zonder Brevo werken de formulieren niet. Zonder Mollie krijg je een mail per bestelling en geef je zelf toegang in `/beheer`.

## Pagina's

Openbaar: `/`, `/zo-werkt-het`, `/koperscan`, `/gratis-boek`, `/volledige-toegang`, `/bestellen`, `/over-ruben`, `/contact`, `/voorwaarden`, `/privacy`, `/herroepen`.
Achter de aanmelding: `/mijn-ruimte`, `/fase`, `/bedrijven`, `/zoektool`, `/rode-vlaggen`, `/deal-pie`, `/90-dagen`, `/due-diligence`, `/profiel`. Alleen voor jou: `/beheer`.


## Wat de tool bewaart

Boekaanvragen (30 dagen), bestellingen met factuurgegevens, e-mailadres, einddatum van de toegang, datum van aanmaak en laatste aanmelding, profielkeuzes, en scores, statussen en deadlines per code. Er zijn geen vrije tekstvelden. De eigen inbreng blijft in de browser van de klant.

## Bestanden voor klanten

In de map `private`: boek, werkboek (Word en PDF), mappenstructuur, targetwerkboek, controlelijst, IRL en dataroommappen. Vervang een bestand door een nieuwe versie met dezelfde naam. Ze zijn alleen te downloaden met een geldige toegang. Hou de repository daarom privé.

## Aanpassen

- Werkpunten: `data/werkpunten.json`. Verander een nummer (`id`) nooit als er al klanten zijn.
- Fasen en profielvragen: `lib/lijsten.js`
- Criteria en gewichten van de targetscore: `lib/targetscore.js`
- Teksten van de website: `app/<pagina>/page.js` en `lib/site.js`
- Vragen van de koperscan: `data/koperscan.json`
- Kleuren: bovenaan `app/globals.css`
- Verkoper, contactgegevens en prijs: `lib/bedrijf.js`
