import '@fontsource-variable/instrument-sans/index.css';
import './globals.css';
import './site.css';
import { SITE } from '@/lib/bedrijf';
const tekst = 'Koop je eerste bedrijf in 8 duidelijke fasen. Met een gratis boek, een koperscan en een online ruimte die je stap voor stap begeleidt.';
export const metadata = { metadataBase: new URL(SITE), title: { default: 'Slimme Startup: koop je eerste bedrijf', template: '%s | Slimme Startup' }, description: tekst, icons: { icon: '/logo.png' }, openGraph: { siteName: 'Slimme Startup', locale: 'nl_BE', type: 'website', images: ['/omslag.jpg'] } };
export default function Layout({ children }) { return <html lang="nl-BE"><body>{children}</body></html>; }
