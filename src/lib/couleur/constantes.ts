/** Réglages des règles métier (specs/02-regles-metier.md). */

export const GAMMES = ['ohuhu', 'decotime', 'crafty'] as const;

export const NOMS_GAMMES = {
  ohuhu: 'Ohuhu',
  decotime: 'Decotime',
  crafty: 'Crafty Co',
} as const;

/** Ancres teinte OKLCH -> angle sur la roue des peintres. */
export const ANCRES_OKLCH = [-10, 25, 40, 58, 78, 102, 125, 148, 195, 250, 280, 305, 350, 385];
export const ANCRES_PEINTRE = [-30, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 360];

export const SECTEURS = [
  'rouge',
  'rouge orangé',
  'orange',
  'jaune orangé',
  'jaune',
  'vert jaune',
  'vert',
  'turquoise',
  'bleu',
  'bleu violet',
  'violet',
  'magenta',
] as const;

/** Clarté minimale de chaque anneau, du centre au bord. */
export const SEUILS_ANNEAUX = [0.86, 0.75, 0.64, 0.52, -1];

export const HEX_ECARTE = '#FFFFFF';

export const NEUTRE = {
  prefixes: ['GG', 'YGY', 'BGY'],
  codes: ['120', 'BK'],
  saturation: 0.028,
  saturationPastel: 0.012,
  clartePastel: 0.85,
};

export const ECART_FUSION = 0.035;
export const ECART_APPROCHANT = 0.1;
export const SATURATION_MIN_NOM = 0.012;

/** Échelles du score de l'opposée, de la triade, du fractionné, de la lumière et de l'ombre. */
export const SCORE = { angle: 12, clarte: 0.12, saturation: 0.07, poidsSaturation: 1.5 };

export const ANALOGUE = {
  scoreClarte: 0.025,
  scoreAngle: 15,
  scoreSaturation: 0.08,
  ecartClarteAnneau: 0.04,
  ecartClarteSecteur: 0.05,
};

export const TON = {
  angleMax: 20,
  decalageMin: 0.05,
  decalageVise: 0.14,
  saturation: 0.85,
};

export const GRIS_ASSORTI = {
  /** Chaud si l'angle de la base est sous `chaudSous` ou au-dessus de `chaudDessus`. */
  chaudSous: 150,
  chaudDessus: 315,
  clartes: { Lumière: 0.82, Base: 0.65, Ombre: 0.48 },
};

export const RESULTATS_MAX = 8;
/** Recherche d’un feutre à ajouter à une palette. */
export const RESULTATS_FEUTRES_MAX = 20;

export const FEUTRES_PAR_PALETTE = 6;
