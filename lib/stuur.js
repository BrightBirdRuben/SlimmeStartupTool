// Stuurt een wijziging naar de server en geeft altijd { ok, fout? } terug.
export async function stuur(pad, gegevens = {}) {
  try {
    const r = await fetch(`/api/${pad}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(gegevens) });
    const d = await r.json();
    if (r.status === 401 && !['login', 'account'].includes(pad)) window.location.href = pad === 'beheer' ? '/beheer' : '/login';
    return d;
  } catch { return { ok: false, fout: 'Geen verbinding. Controleer je internet en probeer opnieuw.' }; }
}
