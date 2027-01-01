import { CASES, cleCase, COULEURS, FEUTRES, FEUTRES_DE_COULEUR } from './catalogue';
import { ANALOGUE, ECART_APPROCHANT, SCORE, TON } from './constantes';
import { differenceAngle, ecart, meilleur } from './outils';
import type { Couleur, Feutre, Gamme } from './types';

export type Harmonie = 'opposee' | 'analogues' | 'triade' | 'fractionne';

export const HARMONIES: Record<
  Harmonie,
  { nom: string; description: string; groupes: { titre: string; decalage: number }[] }
> = {
  opposee: {
    nom: 'Complémentaire',
    description: 'Rajoute une touche harmonieuse en ajoutant peu de l’accent.',
    groupes: [{ titre: 'Accent', decalage: 180 }],
  },
  fractionne: {
    nom: 'Fractionné',
    description: 'Rajoute une touche harmonieuse, avec autant de présence des deux accents.',
    groupes: [
      { titre: 'Accent 1', decalage: 150 },
      { titre: 'Accent 2', decalage: 210 },
    ],
  },
  analogues: {
    nom: 'Analogue',
    description:
      'Rajoute plus de douceur : bien varier la lumière et l’ombre de chacun pour donner de la profondeur.',
    groupes: [
      { titre: 'Accent 1', decalage: -30 },
      { titre: 'Accent 2', decalage: 30 },
    ],
  },
  triade: {
    nom: 'Triade',
    description:
      'Rajoute autant de couleur de l’accent et peu du support, pour une touche harmonieuse et vive.',
    groupes: [
      { titre: 'Accent', decalage: 120 },
      { titre: 'Support', decalage: 240 },
    ],
  },
};

/** Couleur la plus proche d'un angle, d'une clarté et d'une saturation visés. */
function viser(liste: readonly Couleur[], angle: number, L: number, C: number): Couleur | null {
  return meilleur(
    liste,
    (x) =>
      (differenceAngle(x.angle, angle) / SCORE.angle) ** 2 +
      ((x.L - L) / SCORE.clarte) ** 2 +
      SCORE.poidsSaturation * ((x.C - C) / SCORE.saturation) ** 2,
  );
}

/** Vraie voisine sur la roue, dans le secteur voisin, à la même clarté. */
export function analogue(base: Couleur, sens: -1 | 1): Couleur | null {
  const secteur = (base.secteur + sens + 12) % 12;
  const angle = base.angle + sens * 30;
  const choisir = (liste: readonly Couleur[]) =>
    meilleur(
      liste,
      (x) =>
        ((x.L - base.L) / ANALOGUE.scoreClarte) ** 2 +
        (differenceAngle(x.angle, angle) / ANALOGUE.scoreAngle) ** 2 +
        ((x.C - base.C) / ANALOGUE.scoreSaturation) ** 2,
    );

  const memeAnneau = choisir(CASES.get(cleCase(secteur, base.anneau)) ?? []);
  if (memeAnneau && Math.abs(memeAnneau.L - base.L) <= ANALOGUE.ecartClarteAnneau) {
    return memeAnneau;
  }
  const duSecteur = choisir(COULEURS.filter((x) => x.secteur === secteur));
  return duSecteur && Math.abs(duSecteur.L - base.L) <= ANALOGUE.ecartClarteSecteur
    ? duSecteur
    : null;
}

export function couleursAssociees(base: Couleur, harmonie: Harmonie) {
  return HARMONIES[harmonie].groupes.map(({ titre, decalage }) => ({
    titre,
    angle: base.angle + decalage,
    couleur:
      harmonie === 'analogues'
        ? analogue(base, decalage < 0 ? -1 : 1)
        : viser(COULEURS, base.angle + decalage, base.L, base.C),
  }));
}

/** Lumière (+1) ou ombre (-1) : même teinte, clarté décalée. */
export function ton(couleur: Couleur, sens: -1 | 1): Couleur | null {
  const candidates = COULEURS.filter(
    (x) =>
      (x.L - couleur.L) * sens > TON.decalageMin &&
      Math.abs(differenceAngle(x.angle, couleur.angle)) < TON.angleMax,
  );
  return viser(
    candidates,
    couleur.angle,
    couleur.L + sens * TON.decalageVise,
    couleur.C * TON.saturation,
  );
}

/**
 * Feutre le plus proche dans une gamme où la couleur n'existe pas, s'il n'est pas trop loin.
 * Un gris n'est remplacé que par un gris de la même température.
 */
export function approchant(couleur: Couleur, gamme: Gamme): Feutre | null {
  const [{ temperature }] = couleur.feutres;
  const candidats = temperature
    ? FEUTRES.filter((f) => f.temperature === temperature)
    : FEUTRES_DE_COULEUR;
  const feutre = meilleur(
    candidats.filter((f) => f.gamme === gamme),
    (f) => ecart(f, couleur),
  );
  return feutre && ecart(feutre, couleur) < ECART_APPROCHANT ? feutre : null;
}
