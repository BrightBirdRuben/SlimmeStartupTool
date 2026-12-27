'use client';
export default function Fout({ reset }) { return <main className="vol"><h1>Deze pagina kon niet laden</h1><p className="intro">De database antwoordt niet. Wacht een minuut en probeer opnieuw.</p><p style={{ marginTop: 20 }}><button className="knop" onClick={() => reset()}>Opnieuw proberen</button></p></main>; }
