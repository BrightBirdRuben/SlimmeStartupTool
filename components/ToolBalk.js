import Link from 'next/link';
export const TOOLS = [['/zoektool', 'Zoektool'], ['/rode-vlaggen', 'Rode vlaggen'], ['/deal-pie', 'Waarde en deal pie'], ['/due-diligence', 'Due diligence'], ['/90-dagen', '90-dagenplan']];
export default function ToolBalk({ nu, code }) {
  return <nav className="fasebalk" aria-label="Tools">{TOOLS.map(([h, t]) => <Link key={h} href={`${h}${code ? `?bedrijf=${code}` : ''}`} prefetch={false} aria-current={h === nu ? 'page' : undefined}>{t}</Link>)}</nav>;
}
