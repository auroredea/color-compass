/** Les trois catalogues, fusionnés une fois au chargement. */
import crafty from '../data/crafty.json';
import decotime from '../data/decotime.json';
import ohuhu from '../data/ohuhu.json';
import { GAMMES, HEX_ECARTE } from './constantes';
import { lireFeutre } from './feutre';
import { fusionner } from './fusion';
import { nomHtml } from './noms';
import type { Couleur, EntreeCatalogue, Gamme } from './types';

const CATALOGUES: Record<Gamme, EntreeCatalogue[]> = {
  ohuhu: ohuhu.colors,
  decotime: decotime.colors,
  crafty: crafty.colors,
};

export const FEUTRES = GAMMES.flatMap((g) => CATALOGUES[g].map((e) => lireFeutre(g, e))).filter(
  (f) => f.hex !== HEX_ECARTE,
);

export const FEUTRES_DE_COULEUR = FEUTRES.filter((f) => !f.neutre);

export const COULEURS: Couleur[] = fusionner(FEUTRES_DE_COULEUR).map((c) => ({
  ...c,
  nom: nomHtml(c),
}));

/** Gris chauds et froids, fusionnés séparément. */
export const GRIS: Record<'chaud' | 'froid', Couleur[]> = {
  chaud: fusionner(FEUTRES.filter((f) => f.temperature === 'chaud')),
  froid: fusionner(FEUTRES.filter((f) => f.temperature === 'froid')),
};

export const cleCase = (secteur: number, anneau: number): string => `${secteur}-${anneau}`;

/** Couleurs de chaque case remplie de la roue. */
export const CASES = new Map<string, Couleur[]>();
for (const couleur of COULEURS) {
  const cle = cleCase(couleur.secteur, couleur.anneau);
  const liste = CASES.get(cle);
  if (liste) liste.push(couleur);
  else CASES.set(cle, [couleur]);
}

export function couleurDuFeutre(id: string): Couleur | undefined {
  return COULEURS.find((c) => c.feutres.some((f) => f.id === id));
}
