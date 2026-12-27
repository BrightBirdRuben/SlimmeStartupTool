import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
import { gebruiker } from '@/lib/auth';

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
  if (!u.toegang) return Response.redirect(new URL('/', req.url), 303);
  const b = new URL(req.url).searchParams.get('bestand');
  if (!b || !Object.hasOwn(BESTANDEN, b)) return new Response('Dit bestand bestaat niet.', { status: 404 });
  const [bestand, naam, type] = BESTANDEN[b];
  const pad = path.join(process.cwd(), 'private', bestand);
  await stat(pad);
  // In stukken versturen: Vercel weigert antwoorden boven 4,5 MB die in één keer vertrekken.
  return new Response(Readable.toWeb(createReadStream(pad)), {
    headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${naam}"`, 'Cache-Control': 'private, no-store' },
  });
}
