import { TVLAGGEN } from './vlaggen';
import { BLOKKEN } from './targetscore';
const CRIT = Object.fromEntries(BLOKKEN.flatMap((b) => b.criteria.map((c) => [c.id, c.naam])));
// Wat de klant elders invulde en op een rode vlag wijst. In het boek staat 3 op 10 voor "voldoet niet".
export function signalen(vlaggen, voortgang, punten = {}, controles = {}) {
  return Object.fromEntries(vlaggen.map((f) => [f.id, [
    ...f.wp.filter((w) => voortgang[w]?.score === '0').map((w) => `Werkpunt ${w} staat op 0.`),
    ...f.crit.filter((c) => punten[c] != null && punten[c] <= 3).map((c) => `Je targetscore geeft "${CRIT[c]}" ${punten[c]} op 10.`),
    ...f.dd.filter((d) => controles[d]?.status === 'probleem').map((d) => `Due diligence ${d} staat op Probleem.`)]]));
}
export const voorBedrijf = (voortgang, punten, controles) => signalen(TVLAGGEN, voortgang, punten, controles);
