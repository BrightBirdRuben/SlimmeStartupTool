import { SITE } from '@/lib/bedrijf';
export default function sitemap() { return ['', '/zo-werkt-het', '/koperscan', '/gratis-boek', '/volledige-toegang', '/over-ruben', '/contact', '/voorwaarden', '/privacy'].map((p) => ({ url: SITE + p })); }
