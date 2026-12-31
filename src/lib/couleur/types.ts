import type { GAMMES } from './constantes';

export type Gamme = (typeof GAMMES)[number];
export type Temperature = 'chaud' | 'froid';

export interface Oklab {
  L: number;
  A: number;
  B: number;
}

export interface Mesure extends Oklab {
  /** Saturation. */
  C: number;
  /** Angle sur la roue des peintres, en degrés. */
  angle: number;
}

export interface Feutre extends Mesure {
  id: string;
  gamme: Gamme;
  code: string;
  hex: string;
  /** Nom du catalogue, vide s'il n'y en a pas. */
  nom: string;
  temperature: Temperature | null;
  neutre: boolean;
}

/** Feutres quasi identiques, au plus un par gamme. */
export interface Couleur extends Mesure {
  /** Identifiant du premier feutre. */
  id: string;
  hex: string;
  /** Nom HTML le plus proche, vide pour les gris. */
  nom: string;
  feutres: Feutre[];
  secteur: number;
  anneau: number;
}

export interface EntreeCatalogue {
  code: string;
  hex: string;
  name?: string | null;
}
