import data from '@/data/dd.json';
export const DD = data;
export const DDSTATUS = { op_te_vragen: 'Op te vragen', gevraagd: 'Gevraagd', ontvangen: 'Ontvangen', in_orde: 'In orde', probleem: 'Probleem', nvt: 'N.v.t.' };
export const GEVOLG = { prijs: 'Prijs', garantie: 'Garantie', voorwaarde: 'Voorwaarde', actie: 'Actie na overname', dealbreaker: 'Dealbreaker' };
export const nagekeken = (r) => ['in_orde', 'probleem', 'nvt'].includes(r?.status);
