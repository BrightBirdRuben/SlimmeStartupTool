import { SITE } from '@/lib/bedrijf';
export default function robots() { return { rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/beheer'] }, sitemap: `${SITE}/sitemap.xml` }; }
