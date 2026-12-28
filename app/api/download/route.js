import { gebruiker } from '@/lib/auth';
import { sql } from '@/lib/db';
import { stuurBestand } from '@/lib/bestand';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const BESTANDEN = {
  boek: ['slimme-startup-door-overname.pdf', 'Slimme Startup door Overname.pdf', 'application/pdf'],
  werkboek: ['werkboek.docx', 'Werkboek Slimme Startup door Overname.docx', DOCX],
  'werkboek-pdf': ['werkboek.pdf', 'Werkboek Slimme Startup door Overname.pdf', 'application/pdf'],
  mappen: ['mappenstructuur.zip', 'Overnamedossier mappenstructuur.zip', 'application/zip'],
  targetwerkboek: ['targetwerkboek.docx', 'Targetwerkboek.docx', DOCX],
  controlelijst: ['controlelijst.docx', 'Controlelijst due diligence.docx', DOCX],
  irl: ['irl.xlsx', 'IRL Slimme Startup.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  longlist: ['longlist.xlsx', 'Longlist bedrijven.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  kasprognose: ['kasprognose.xlsx', 'Kasprognose 13 weken.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  dataroom: ['dataroom.zip', 'Dataroom mappen.zip', 'application/zip'],
};
export async function GET(req) {
  const u = await gebruiker();
  if (!u) return Response.redirect(new URL('/login', req.url), 303);
  if (!u.toegang) return Response.redirect(new URL('/mijn-ruimte', req.url), 303);
  const b = new URL(req.url).searchParams.get('bestand');
  if (!b || !Object.hasOwn(BESTANDEN, b)) return new Response('Dit bestand bestaat niet.', { status: 404 });
  const [bestand, naam, type] = BESTANDEN[b];
  // Eerste download uit het betaalde pakket. Het boek is gratis en telt niet mee.
  if (b !== 'boek') await sql("update bestellingen set eerste_download=now() where gebruiker_id=$1 and status='betaald' and eerste_download is null", [u.id]);
  return stuurBestand(bestand, naam, type);
}
