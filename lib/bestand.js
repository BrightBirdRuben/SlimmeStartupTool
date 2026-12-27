import { createReadStream } from 'fs';
import { stat } from 'fs/promises';
import path from 'path';
import { Readable } from 'stream';
// In stukken versturen: Vercel weigert antwoorden boven 4,5 MB die in één keer vertrekken.
export async function stuurBestand(bestand, naam, type) {
  const pad = path.join(process.cwd(), 'private', bestand);
  await stat(pad);
  return new Response(Readable.toWeb(createReadStream(pad)), { headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${naam}"`, 'Cache-Control': 'private, no-store' } });
}
