import Voordeur from '@/components/Voordeur';
import Aanmelden from '@/components/Aanmelden';
export const metadata = { title: 'Aanmelden' };
export default async function Pagina({ params }) { return <Voordeur><Aanmelden soort="uitnodiging" token={(await params).token} /></Voordeur>; }
