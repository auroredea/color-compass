/** Palettes gardées sur l'appareil. L'accès à localStorage peut être refusé par le navigateur. */
import { ecrirePalettes, lirePalettes, type Palette } from '$lib/couleur/palette';

export const CLE = 'color-compass:palettes';

export function charger(): Palette[] {
  try {
    return lirePalettes(localStorage.getItem(CLE));
  } catch {
    return [];
  }
}

/** Faux si l'appareil n'a pas pu garder les palettes. */
export function garder(palettes: readonly Palette[]): boolean {
  try {
    localStorage.setItem(CLE, ecrirePalettes(palettes));
    return true;
  } catch {
    return false;
  }
}
