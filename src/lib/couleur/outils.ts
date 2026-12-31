import type { Oklab } from './types';

export const modulo = (angle: number): number => ((angle % 360) + 360) % 360;

/** Différence d'angle signée, dans [-180, 180[. */
export const differenceAngle = (a: number, b: number): number => modulo(a - b + 180) - 180;

/** Distance euclidienne dans OKLab. */
export const ecart = (x: Oklab, y: Oklab): number => Math.hypot(x.L - y.L, x.A - y.A, x.B - y.B);

/** Élément de plus petit score, le premier en cas d'égalité. */
export function meilleur<T>(liste: readonly T[], score: (element: T) => number): T | null {
  let gagnant: T | null = null;
  let minimum = Infinity;
  for (const element of liste) {
    const valeur = score(element);
    if (valeur < minimum) {
      minimum = valeur;
      gagnant = element;
    }
  }
  return gagnant;
}
