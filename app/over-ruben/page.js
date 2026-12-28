import { permanentRedirect } from 'next/navigation';
// Deze pagina heet nu Master. Oude links blijven werken.
export default function Pagina() { permanentRedirect('/master'); }
