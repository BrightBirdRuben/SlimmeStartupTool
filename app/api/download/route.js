import { gebruiker } from '@/lib/auth';
import { stuurBestand } from '@/lib/bestand';

const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const BESTANDEN = {
  boek: ['slimme-startup-door-overname.pdf', 'Slimme Startup door Overname.pdf', 'application/pdf'],
  werkboek: ['werkboek.docx', 'Werkboek Slimme Startup door Overname.docx', DOCX],
  'werkboek-pdf': ['werkboek.pdf', 'Werkboek Slimme Startup door Overname.pdf', 'application/pdf'],
  mappen: ['mappenstructuur.zip', 'Overnamedossier mappenstructuur.zip', 'application/zip'],
  targetwerkboek: ['targetwerkboek.docx', 'Targetwerkboek.docx', DOCX],
};
export async function GET(req) {
  const u = await gebruiker();
  if (!u) return Response.redirect(new URL('/login', req.url), 303);
  if (!u.toegang) return Response.redirect(new URL('/mijn-ruimte', req.url), 303);
  const b = new URL(req.url).searchParams.get('bestand');
  if (!b || !Object.hasOwn(BESTANDEN, b)) return new Response('Dit bestand bestaat niet.', { status: 404 });
  const [bestand, naam, type] = BESTANDEN[b];
  return stuurBestand(bestand, naam, type);
}
