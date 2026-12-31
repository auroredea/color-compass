/** Ce que les composants affichent à partir de la base et de l'harmonie. */
import { CASES, cleCase, GRIS } from './catalogue';
import { GAMMES, GRIS_ASSORTI, NOMS_GAMMES, SECTEURS } from './constantes';
import { approchant, couleursAssociees, ton, type Harmonie } from './harmonies';
import { meilleur, modulo } from './outils';
import type { Couleur, Feutre, Gamme, Temperature } from './types';

export type Role = 'Lumière' | 'Base' | 'Ombre';

export interface Vignette {
  role: Role;
  couleur: Couleur | null;
}

export type Disponibilite = { gamme: Gamme } & (
  { etat: 'presente' | 'approchant'; feutre: Feutre } | { etat: 'absente'; feutre: null }
);

/** Nom HTML, puis chaque gamme avec son code et son nom. */
export function refs(couleur: Couleur): string[] {
  return couleur.feutres.map((f) => `${NOMS_GAMMES[f.gamme]} ${f.code} ${f.nom}`.trim());
}

export const libelle = (couleur: Couleur): string => [couleur.nom, ...refs(couleur)].join(', ');

export function disponibilites(couleur: Couleur): Disponibilite[] {
  return GAMMES.map((gamme) => {
    const present = couleur.feutres.find((f) => f.gamme === gamme);
    if (present) return { gamme, etat: 'presente', feutre: present };
    const proche = approchant(couleur, gamme);
    return proche
      ? { gamme, etat: 'approchant', feutre: proche }
      : { gamme, etat: 'absente', feutre: null };
  });
}

/** Les couleurs de la case de la base, de la plus claire à la plus foncée. */
export function nuances(base: Couleur): Couleur[] {
  return [...(CASES.get(cleCase(base.secteur, base.anneau)) ?? [])].sort((a, b) => b.L - a.L);
}

export function temperatureAssortie({ angle }: Couleur): Temperature {
  return angle < GRIS_ASSORTI.chaudSous || angle > GRIS_ASSORTI.chaudDessus ? 'chaud' : 'froid';
}

export function grisAssorti(base: Couleur): { temperature: Temperature; vignettes: Vignette[] } {
  const temperature = temperatureAssortie(base);
  const vignettes = (['Lumière', 'Base', 'Ombre'] as const).map((role) => ({
    role,
    couleur: meilleur(GRIS[temperature], (g) => Math.abs(g.L - GRIS_ASSORTI.clartes[role])),
  }));
  return { temperature, vignettes };
}

export function composer(base: Couleur, harmonie: Harmonie) {
  const lumiere = ton(base, 1);
  const ombre = ton(base, -1);
  const marques = [base];
  const tons = [lumiere, ombre];

  const groupes = couleursAssociees(base, harmonie).map(({ titre, angle, couleur }) => {
    const clair = couleur && ton(couleur, 1);
    const fonce = couleur && ton(couleur, -1);
    if (couleur) marques.push(couleur);
    tons.push(clair, fonce);
    const vignettes: Vignette[] = [
      { role: 'Lumière', couleur: clair },
      { role: 'Base', couleur },
      { role: 'Ombre', couleur: fonce },
    ];
    return { titre, teinte: SECTEURS[Math.round(modulo(angle) / 30) % 12], vignettes };
  });

  return {
    tonsDeBase: [
      { role: 'Lumière', couleur: lumiere },
      { role: 'Ombre', couleur: ombre },
    ] satisfies Vignette[],
    groupes,
    gris: grisAssorti(base),
    /** La base, puis les couleurs de l'harmonie. */
    marques,
    /** Toutes les lumières et ombres affichées. */
    tons: tons.filter((t) => t !== null),
  };
}
