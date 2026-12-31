import { ECART_FUSION, GAMMES, SEUILS_ANNEAUX } from './constantes';
import { ecart } from './outils';
import type { Couleur, Feutre } from './types';

/**
 * Réunit les feutres quasi identiques : au plus un par gamme, tous proches deux
 * à deux, les paires les plus proches d'abord. La couleur produite n'a pas de nom.
 */
export function fusionner(feutres: readonly Feutre[]): Couleur[] {
  const paires: [number, Feutre, Feutre][] = [];
  for (let i = 0; i < feutres.length; i++) {
    for (let j = i + 1; j < feutres.length; j++) {
      const x = feutres[i];
      const y = feutres[j];
      // la différence de clarté élimine la plupart des paires à moindre coût
      if (x.gamme === y.gamme || Math.abs(x.L - y.L) >= ECART_FUSION) continue;
      const distance = ecart(x, y);
      if (distance < ECART_FUSION) paires.push([distance, x, y]);
    }
  }
  paires.sort((x, y) => x[0] - y[0]);

  const groupes = new Map(feutres.map((f) => [f, [f]]));
  for (const [, x, y] of paires) {
    const p = groupes.get(x)!;
    const q = groupes.get(y)!;
    const incompatibles = p.some((u) =>
      q.some((w) => u.gamme === w.gamme || ecart(u, w) >= ECART_FUSION),
    );
    if (p === q || incompatibles) continue;
    const reunis = p.concat(q);
    for (const f of reunis) groupes.set(f, reunis);
  }

  return [...new Set(groupes.values())].map((membres) => {
    membres.sort((x, y) => GAMMES.indexOf(x.gamme) - GAMMES.indexOf(y.gamme));
    const { id, hex, L, A, B, C, angle } = membres[0];
    return {
      id,
      hex,
      L,
      A,
      B,
      C,
      angle,
      nom: '',
      feutres: membres,
      secteur: Math.round(angle / 30) % 12,
      anneau: SEUILS_ANNEAUX.findIndex((seuil) => L > seuil),
    };
  });
}
