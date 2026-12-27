export const VERKOPER = { naam: 'RC2 BV', merk: 'Master M&A', adres: 'Aimé Behaeghestraat 15, 8870 Kachtem', nummer: 'BE0469.155.841', email: 'deruyck@masterma.be', telefoon: '+32 475 95 46 81', telefoonLink: '+32475954681' };
// Verkoopprijs, altijd inclusief 21% btw. De server gebruikt dit bedrag, nooit een bedrag uit de browser.
export const PRIJS = { cent: 25000, maanden: 12, btw: 21 };
export const bedrag = (cent) => '€' + (cent % 100 ? (cent / 100).toFixed(2).replace('.', ',') : String(cent / 100));
export const exclBtw = (cent) => Math.round(cent / (1 + PRIJS.btw / 100));
export const SITE = 'https://www.slimmestartup.be';
