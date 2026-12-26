# Slimme Startup door Overname: opvolgingstool (testversie 0.1)

## Online zetten

1. **GitHub:** maak een nieuwe, private repository, bijvoorbeeld `slimme-startup-tool`. Pak de zip uit, kies *uploading an existing file* en sleep de volledige inhoud van de map erin (niet de map zelf). Klik op *Commit changes*.
2. **Vercel:** *Add New > Project*, kies de repository en klik op *Deploy*. De tool toont daarna dat de database nog niet gekoppeld is. Dat klopt.
3. **Database:** open in het project *Storage*, maak een database aan en kies *Neon* (Postgres). Kies regio *Frankfurt* en het gratis plan. Zet *Auth* uit. Koppel de database aan dit project zonder eigen voorvoegsel, zodat de variabele `DATABASE_URL` heet.
4. **Wachtwoord:** *Settings > Environment Variables*, voeg `ADMIN_PASSWORD` toe met minstens 12 tekens.
5. **Opnieuw starten:** *Deployments*, de drie puntjes bij de laatste, *Redeploy*, zonder build cache.
6. **Eerste account:** ga naar `/beheer`, meld je aan, maak een account voor jezelf en open de link in een privévenster.

De tabellen in de database maakt de tool zelf aan bij het eerste gebruik.

## Wat de tool bewaart

E-mailadres, versleuteld wachtwoord, datum van aanmaak en laatste aanmelding, profielkeuzes, en scores, statussen en deadlines per code. Er zijn geen vrije tekstvelden. De eigen inbreng blijft in de browser van de klant.

## Aanpassen

- Werkpunten: `data/werkpunten.json`. Verander een nummer (`id`) nooit als er al klanten zijn.
- Fasen en profielvragen: `lib/lijsten.js`
- Criteria en gewichten van de targetscore: `lib/targetscore.js`
- Kleuren: bovenaan `app/globals.css`
