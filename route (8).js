import { route, ok, fout } from '@/lib/api';
import { sql } from '@/lib/db';
import { stopSessie } from '@/lib/auth';

export const POST = route('gebruiker', async (d, u) => {
  if (String(d.email || '').trim().toLowerCase() !== u.email) return fout('Dit is niet het e-mailadres van je account.');
  await stopSessie();
  await sql('delete from gebruikers where id=$1', [u.id]);
  return ok();
}, { ookVerlopen: true });
