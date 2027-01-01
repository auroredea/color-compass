/** Palettes : jusqu'à six feutres, toutes gammes mélangées (specs/02-regles-metier.md). */
import { FEUTRES } from './catalogue';
import { FEUTRES_PAR_PALETTE } from './constantes';
import type { Feutre } from './types';

export interface Brouillon {
  /** Absent tant que la palette n'a pas été sauvegardée. */
  numero: number | null;
  nom: string;
  /** Identifiants des feutres, dans l'ordre où ils ont été choisis. */
  feutres: string[];
}

export type Palette = Brouillon & { numero: number };

const PAR_ID = new Map(FEUTRES.map((f) => [f.id, f]));

export const feutre = (id: string): Feutre => PAR_ID.get(id)!;

const nomParDefaut = (numero: number): string => `Palette ${numero}`;

const numeroSuivant = (palettes: readonly Palette[]): number =>
  Math.max(0, ...palettes.map((p) => p.numero)) + 1;

export function nouveauBrouillon(palettes: readonly Palette[]): Brouillon {
  return { numero: null, nom: nomParDefaut(numeroSuivant(palettes)), feutres: [] };
}

export const estPleine = ({ feutres }: Brouillon): boolean => feutres.length >= FEUTRES_PAR_PALETTE;

/** Ajoute le feutre, ou le retire s'il y est déjà. Une palette pleine n'en prend pas d'autre. */
export function basculer(brouillon: Brouillon, id: string): Brouillon {
  const sans = brouillon.feutres.filter((f) => f !== id);
  if (sans.length < brouillon.feutres.length) return { ...brouillon, feutres: sans };
  if (estPleine(brouillon)) return brouillon;
  return { ...brouillon, feutres: [...brouillon.feutres, id] };
}

/** Glisse un feutre à la place d'un autre ; rien ne va sur un emplacement libre. */
export function deplacer(brouillon: Brouillon, de: number, vers: number): Brouillon {
  const existe = (i: number) => i >= 0 && i < brouillon.feutres.length;
  if (de === vers || !existe(de) || !existe(vers)) return brouillon;
  const feutres = [...brouillon.feutres];
  feutres.splice(vers, 0, ...feutres.splice(de, 1));
  return { ...brouillon, feutres };
}

/** La nouvelle palette passe en tête ; une palette modifiée garde sa place. */
export function sauvegarder(
  palettes: readonly Palette[],
  brouillon: Brouillon,
): { palettes: Palette[]; numero: number } {
  const numero = brouillon.numero ?? numeroSuivant(palettes);
  const palette = { ...brouillon, numero, nom: brouillon.nom.trim() || nomParDefaut(numero) };
  return {
    numero,
    palettes:
      brouillon.numero === null
        ? [palette, ...palettes]
        : palettes.map((p) => (p.numero === numero ? palette : p)),
  };
}

export const ecrirePalettes = (palettes: readonly Palette[]): string =>
  JSON.stringify({ version: 1, palettes });

/**
 * Ajoute les palettes d'un fichier en tête, renumérotées. Celles qui existent déjà
 * (même nom, mêmes feutres) sont ignorées. Renvoie `null` si rien n'est lisible.
 */
export function importerPalettes(
  palettes: readonly Palette[],
  texte: string,
): { palettes: Palette[]; ajoutees: number } | null {
  const lues = lirePalettes(texte)
    .map(({ nom, feutres }) => ({ nom, feutres: [...new Set(feutres)] }))
    .filter((p) => p.feutres.length > 0);
  if (lues.length === 0) return null;

  const signature = ({ nom, feutres }: { nom: string; feutres: string[] }) =>
    JSON.stringify([nom, feutres]);
  const connues = new Set(palettes.map(signature));
  const nouvelles = lues.filter((p) => {
    const cle = signature(p);
    if (connues.has(cle)) return false;
    connues.add(cle);
    return true;
  });
  // la première de la liste prend le plus grand numéro, comme une palette récente
  const dernier = numeroSuivant(palettes) + nouvelles.length - 1;
  return {
    ajoutees: nouvelles.length,
    palettes: [...nouvelles.map((p, i) => ({ numero: dernier - i, ...p })), ...palettes],
  };
}

function estObjet(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null;
}

function estPalette(x: unknown): x is Palette {
  return (
    estObjet(x) &&
    Number.isInteger(x.numero) &&
    typeof x.nom === 'string' &&
    Array.isArray(x.feutres)
  );
}

/** Lecture tolérante : ce qui est illisible ou a disparu des catalogues est ignoré. */
export function lirePalettes(texte: string | null): Palette[] {
  let donnees: unknown;
  try {
    donnees = JSON.parse(texte ?? 'null');
  } catch {
    return [];
  }
  if (!estObjet(donnees) || !Array.isArray(donnees.palettes)) return [];
  return donnees.palettes.filter(estPalette).map(({ numero, nom, feutres }) => ({
    numero,
    nom,
    feutres: feutres.filter((id) => PAR_ID.has(id)).slice(0, FEUTRES_PAR_PALETTE),
  }));
}
