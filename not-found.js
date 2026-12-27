import Link from 'next/link';
export default function Niet() { return <main className="vol"><h1>Deze pagina bestaat niet</h1><p className="intro">Misschien is het bedrijf verwijderd of is de link onvolledig.</p><p style={{ marginTop: 20 }}><Link className="knop" href="/">Naar je route</Link></p></main>; }
