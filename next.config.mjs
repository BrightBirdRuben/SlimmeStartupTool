const headers = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];
// Alles achter de aanmelding blijft uit zoekmachines.
const PRIVE = ['mijn-ruimte', 'due-diligence', 'rode-vlaggen', 'deal-pie', '90-dagen', 'zoektool', 'werkpunt', 'fase', 'bedrijven', 'profiel', 'beheer', 'login', 'uitnodiging', 'boek', 'bestelling', 'api'];
export default {
  poweredByHeader: false,
  // De bestanden voor klanten staan buiten /public en gaan alleen via de downloadroute naar buiten.
  outputFileTracingIncludes: { '/api/download': ['./private/**'], '/api/boek/download': ['./private/slimme-startup-door-overname.pdf'] },
  serverExternalPackages: ['pg'],
  async headers() { return [{ source: '/:path*', headers }, ...PRIVE.map((p) => ({ source: `/${p}/:path*`, headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }))]; },
};
