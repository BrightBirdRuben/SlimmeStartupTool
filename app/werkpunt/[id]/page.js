import { notFound, redirect } from 'next/navigation';
import { perId } from '@/lib/inhoud';
// Vaste link naar een werkpunt, ook als het van fase zou veranderen.
export default async function Pagina({ params, searchParams }) {
  const { id } = await params, b = (await searchParams).bedrijf;
  if (!Object.hasOwn(perId, id)) notFound();
  redirect(`/fase/${perId[id].fase}${/^T\d{3,}$/.test(b) ? `?bedrijf=${b}` : ''}#wp-${id}`);
}
