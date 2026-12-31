/** Tous les feutres d'une gamme posés sur une roue, dans un repère de 600 x 600. */
import { FEUTRES } from './catalogue';
import { CENTRE, point } from './roue';
import type { Feutre, Gamme } from './types';

export interface Position {
  feutre: Feutre;
  x: number;
  y: number;
}

export interface Nuancier {
  couleurs: Position[];
  /** Gris et neutres, du clair au foncé. */
  neutres: Feutre[];
}

/** Rayon d'un point. */
export const RAYON = 6.9;
const INTERIEUR = 44;
const EXTERIEUR = 290;
const ECARTEMENT = 2 * RAYON + 0.8;

/** Centre clair, bord foncé. */
const rayonIdeal = (L: number): number =>
  INTERIEUR + Math.sqrt(Math.min(1, Math.max(0, (0.97 - L) / 0.67))) * (EXTERIEUR - INTERIEUR);

/** Écarte les points superposés, en les retenant près de leur place. */
function disposer(feutres: readonly Feutre[]): Position[] {
  const places = feutres.map((feutre) => {
    const [x, y] = point(rayonIdeal(feutre.L), feutre.angle);
    return { feutre, x, y, x0: x, y0: y };
  });
  for (let tour = 0; tour < 500; tour++) {
    const rappel = tour < 350 ? 0.012 : 0;
    for (const p of places) {
      p.x += (p.x0 - p.x) * rappel;
      p.y += (p.y0 - p.y) * rappel;
    }
    for (let i = 0; i < places.length; i++) {
      for (let j = i + 1; j < places.length; j++) {
        const a = places[i];
        const b = places[j];
        let dx = b.x - a.x;
        const dy = b.y - a.y;
        // le carré d'abord : la plupart des paires sont loin, et Math.hypot est lent
        const carre = dx * dx + dy * dy;
        if (carre >= ECARTEMENT * ECARTEMENT) continue;
        let d = Math.sqrt(carre);
        if (!d) dx = d = 1;
        const k = (ECARTEMENT - d) / d / 2;
        a.x -= dx * k;
        a.y -= dy * k;
        b.x += dx * k;
        b.y += dy * k;
      }
    }
    for (const p of places) {
      const d = Math.hypot(p.x - CENTRE, p.y - CENTRE);
      const borne = Math.min(EXTERIEUR, Math.max(INTERIEUR - 16, d));
      if (d && borne !== d) {
        p.x = CENTRE + ((p.x - CENTRE) * borne) / d;
        p.y = CENTRE + ((p.y - CENTRE) * borne) / d;
      }
    }
  }
  return places.map(({ feutre, x, y }) => ({ feutre, x, y }));
}

const calcules = new Map<Gamme, Nuancier>();

export function nuancier(gamme: Gamme): Nuancier {
  let resultat = calcules.get(gamme);
  if (!resultat) {
    const feutres = FEUTRES.filter((f) => f.gamme === gamme);
    resultat = {
      couleurs: disposer(feutres.filter((f) => !f.neutre)),
      neutres: feutres.filter((f) => f.neutre).sort((a, b) => b.L - a.L),
    };
    calcules.set(gamme, resultat);
  }
  return resultat;
}

/** Le point le plus proche d'un toucher, `null` s'il n'y en a aucun à portée. */
export function auPlusPres(positions: readonly Position[], x: number, y: number): Feutre | null {
  let trouve: Feutre | null = null;
  let distance = 3 * RAYON;
  for (const p of positions) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < distance) {
      distance = d;
      trouve = p.feutre;
    }
  }
  return trouve;
}

/** Début du code, ou partie du nom. */
export function correspond({ code, nom }: Feutre, saisie: string): boolean {
  const q = saisie.trim().toLowerCase();
  return !q || code.toLowerCase().startsWith(q) || nom.toLowerCase().includes(q);
}
