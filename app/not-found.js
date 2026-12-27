import Link from 'next/link';
export default function Niet() { return <main className="vol"><h1>Deze pagina bestaat niet</h1><p className="intro">Misschien is de link onvolledig of is de inhoud verwijderd.</p><p style={{ marginTop: 20 }}><Link className="knop" href="/">Naar de startpagina</Link></p></main>; }
