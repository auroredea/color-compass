/** Géométrie de la roue, dans un repère de 600 x 600. */
import { CASES, cleCase } from './catalogue';
import { meilleur } from './outils';
import type { Couleur } from './types';

export const TAILLE = 600;
export const CENTRE = TAILLE / 2;
/** Rayon intérieur et épaisseur d'un anneau. */
const R0 = 64;
const EPAISSEUR = 42;

type Point = [number, number];

/** Jaune (120°) en haut, sens horaire. */
export function point(rayon: number, angle: number): Point {
  const t = ((angle - 120) * Math.PI) / 180;
  return [CENTRE + rayon * Math.sin(t), CENTRE - rayon * Math.cos(t)];
}

function sommets(secteur: number, anneau: number): Point[] {
  const cote = (rayon: number, i: number) => {
    const marge = 180 / Math.PI / rayon;
    return point(rayon, secteur * 30 - 15 + marge + (i / 8) * (30 - 2 * marge));
  };
  const points: Point[] = [];
  for (let i = 0; i <= 8; i++) points.push(cote(R0 + (anneau + 1) * EPAISSEUR - 1, i));
  for (let i = 8; i >= 0; i--) points.push(cote(R0 + anneau * EPAISSEUR + 1, i));
  return points;
}

const f = (n: number) => n.toFixed(1);
const ligne = (points: Point[]) => 'M' + points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L');

export const contour = (secteur: number, anneau: number): string =>
  ligne(sommets(secteur, anneau)) + 'Z';

export const contours = (couleurs: readonly Couleur[]): string =>
  couleurs.map((c) => contour(c.secteur, c.anneau)).join('');

function disque([x, y]: Point, r: number): string {
  return `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
}

/** Points blancs des cases des lumières et des ombres. */
export const points = (tons: readonly Couleur[]): string =>
  tons.map((c) => disque(point(R0 + (c.anneau + 0.5) * EPAISSEUR, c.secteur * 30), 6)).join('');

/** Une aiguille par couleur affichée ; celle de la base s'arrête avant sa pointe. */
export const aiguilles = (marques: readonly Couleur[]): string =>
  marques.map((c, i) => ligne([point(26, c.angle), point(i === 0 ? 46 : 57, c.angle)])).join('');

export const pointe = ({ angle }: Couleur): string =>
  ligne([point(61, angle), point(43, angle - 13), point(43, angle + 13)]) + 'Z';

export const GRADUATIONS = Array.from({ length: 72 }, (_, i) =>
  ligne([point(279, i * 5), point(i % 6 ? 284 : 291, i * 5)]),
).join('');

const TOUTES_LES_CASES = Array.from({ length: 12 }, (_, secteur) =>
  Array.from({ length: 5 }, (_, anneau) => ({ secteur, anneau })),
).flat();

export const CASES_VIDES = TOUTES_LES_CASES.filter((c) => !CASES.has(cleCase(c.secteur, c.anneau)))
  .map((c) => contour(c.secteur, c.anneau))
  .join('');

/** Position en pourcentage et découpe de chaque case remplie, dans l'ordre des secteurs. */
const DECOUPES = TOUTES_LES_CASES.flatMap(({ secteur, anneau }) => {
  const cle = cleCase(secteur, anneau);
  const couleurs = CASES.get(cle);
  if (!couleurs) return [];
  const forme = sommets(secteur, anneau);
  const xs = forme.map((p) => p[0]);
  const ys = forme.map((p) => p[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const l = Math.max(...xs) - x;
  const h = Math.max(...ys) - y;
  const part = (n: number) => `${((n / TAILLE) * 100).toFixed(2)}%`;
  const decoupe = forme
    .map(([px, py]) => `${f(((px - x) / l) * 100)}% ${f(((py - y) / h) * 100)}%`)
    .join(',');
  const style = `left:${part(x)};top:${part(y)};width:${part(l)};height:${part(h)};clip-path:polygon(${decoupe})`;
  return [{ cle, couleurs, style, secteur, anneau, saturee: meilleur(couleurs, (c) => -c.C)! }];
});

export interface PositionCase {
  secteur: number;
  anneau: number;
}

/** Case remplie suivante : gauche et droite tournent sur l'anneau, haut va vers le bord, bas vers le centre. */
export function caseSuivante(
  { secteur, anneau }: PositionCase,
  touche: string,
): PositionCase | null {
  const remplie = (c: PositionCase) => CASES.has(cleCase(c.secteur, c.anneau));
  if (touche === 'ArrowRight' || touche === 'ArrowLeft') {
    const sens = touche === 'ArrowRight' ? 1 : 11;
    for (let i = 1; i < 12; i++) {
      const suivante = { secteur: (secteur + i * sens) % 12, anneau };
      if (remplie(suivante)) return suivante;
    }
  }
  if (touche === 'ArrowUp' || touche === 'ArrowDown') {
    const sens = touche === 'ArrowUp' ? 1 : -1;
    for (let a = anneau + sens; a >= 0 && a < 5; a += sens) {
      if (remplie({ secteur, anneau: a })) return { secteur, anneau: a };
    }
  }
  return null;
}

/** La couleur montrée est la base ou une associée si la case la contient, sinon la plus saturée. */
export function casesDeLaRoue(marques: readonly Couleur[]) {
  return DECOUPES.map((d) => ({
    ...d,
    couleur: marques.find((m) => d.couleurs.includes(m)) ?? d.saturee,
  }));
}
