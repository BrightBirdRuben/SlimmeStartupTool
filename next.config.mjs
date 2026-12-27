const headers = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];
export default {
  poweredByHeader: false,
  // De bestanden voor klanten staan buiten /public en gaan alleen via de downloadroute naar buiten.
  outputFileTracingIncludes: { '/api/download': ['./private/**'] },
  serverExternalPackages: ['pg'],
  async headers() { return [{ source: '/:path*', headers }]; },
};
