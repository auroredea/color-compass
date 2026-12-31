import { COULEURS, FEUTRES } from './catalogue';
import { RESULTATS_MAX } from './constantes';
import { correspond } from './nuancier';
import type { Couleur, Feutre, Gamme } from './types';

const sansEspaces = (texte: string): string => texte.replace(/ /g, '');

/** Partie du nom HTML, avec ou sans espaces. */
function dansNomHtml(nomHtml: string, q: string): boolean {
  const nom = nomHtml.toLowerCase();
  return nom.includes(q) || sansEspaces(nom).includes(q);
}

export function rechercher(saisie: string): Couleur[] {
  const q = saisie.trim().toLowerCase();
  if (!q) return [];
  return COULEURS.filter(
    (couleur) =>
      dansNomHtml(couleur.nom, q) ||
      couleur.feutres.some(
        (f) => f.code.toLowerCase().startsWith(q) || f.nom.toLowerCase().includes(q),
      ),
  ).slice(0, RESULTATS_MAX);
}

/** Le nom HTML de chaque feutre de couleur ; les gris et neutres n'en ont pas. */
const NOMS_HTML = new Map(COULEURS.flatMap((c) => c.feutres.map((f) => [f.id, c.nom])));

export interface FeutreTrouve {
  feutre: Feutre;
  /** Nom du catalogue, à défaut nom HTML. */
  nom: string;
}

/**
 * Les feutres à ajouter à une palette, gris et neutres compris : début du code, ou partie du nom.
 * Les codes exacts passent en tête.
 */
export function chercherFeutres(saisie: string, gamme: Gamme | null): FeutreTrouve[] {
  const q = saisie.trim().toLowerCase();
  if (!q) return [];
  return FEUTRES.filter((f) => !gamme || f.gamme === gamme)
    .filter((f) => correspond(f, q) || dansNomHtml(NOMS_HTML.get(f.id) ?? '', q))
    .sort((a, b) => Number(b.code.toLowerCase() === q) - Number(a.code.toLowerCase() === q))
    .map((feutre) => ({
      feutre,
      nom: feutre.nom || NOMS_HTML.get(feutre.id) || 'Gris ou neutre',
    }));
}
