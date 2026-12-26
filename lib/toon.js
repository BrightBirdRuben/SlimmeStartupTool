const M = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
export const datum = (d) => { const [j, m, g] = d.split('-').map(Number); return `${g} ${M[m - 1]} ${j}`; };
export const getal = (x) => String(x).replace('.', ',');
export const euro = (x) => '€' + Math.round(x).toString().replace(/\B(?=(\d{3})+$)/g, '.');
