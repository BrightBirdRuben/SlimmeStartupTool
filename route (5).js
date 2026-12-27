import { route, ok } from '@/lib/api';
import { stopSessie } from '@/lib/auth';
export const POST = route(null, async (d) => { await stopSessie(d.beheer === true); return ok(); });
