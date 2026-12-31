import { COULEURS } from './catalogue';
import { RESULTATS_MAX } from './constantes';
import type { Couleur } from './types';

const sansEspaces = (texte: string): string => texte.replace(/ /g, '');

export function rechercher(saisie: string): Couleur[] {
  const q = saisie.trim().toLowerCase();
  if (!q) return [];
  return COULEURS.filter((couleur) => {
    const nom = couleur.nom.toLowerCase();
    return (
      nom.includes(q) ||
      sansEspaces(nom).includes(q) ||
      couleur.feutres.some(
        (f) => f.code.toLowerCase().startsWith(q) || f.nom.toLowerCase().includes(q),
      )
    );
  }).slice(0, RESULTATS_MAX);
}
