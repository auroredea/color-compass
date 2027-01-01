import { describe, expect, it } from 'vitest';
import { GRIS } from './catalogue';
import { ECART_APPROCHANT, GAMMES } from './constantes';
import { approchant } from './harmonies';
import { ecart } from './outils';
import {
  basculer,
  deplacer,
  ecrirePalettes,
  importerPalettes,
  lirePalettes,
  nouveauBrouillon,
  sauvegarder,
  type Palette,
} from './palette';

const vide = nouveauBrouillon([]);
const avec = (...ids: string[]) => ids.reduce(basculer, vide).feutres;
const six = ['B111', 'B015', 'YR015', 'B09', 'CG24', 'BV28'].map((c) => `ohuhu:${c}`);

describe('palettes', () => {
  it('déplace un feutre, les autres se décalent, jamais sur un emplacement libre', () => {
    const b = { ...vide, feutres: ['a', 'b', 'c'] };
    expect(deplacer(b, 0, 2).feutres).toEqual(['b', 'c', 'a']);
    expect(deplacer(b, 2, 0).feutres).toEqual(['c', 'a', 'b']);
    expect(deplacer(b, 0, 3)).toBe(b);
    expect(deplacer(b, 3, 0)).toBe(b);
    expect(deplacer(b, 0, -1)).toBe(b);
  });

  it('ajoute puis retire un feutre, six au plus, toutes gammes mélangées', () => {
    expect(avec('ohuhu:B111', 'decotime:64')).toEqual(['ohuhu:B111', 'decotime:64']);
    expect(avec('ohuhu:B111', 'ohuhu:B111')).toEqual([]);
    expect(avec(...six, 'decotime:64')).toEqual(six);
  });

  it('propose « Palette N » comme nom, et le rend à un nom vidé', () => {
    expect(vide.nom).toBe('Palette 1');
    const une = sauvegarder([], vide);
    expect(nouveauBrouillon(une.palettes).nom).toBe('Palette 2');
    expect(sauvegarder(une.palettes, { ...vide, nom: ' ' }).palettes[0].nom).toBe('Palette 2');
  });

  it('met la nouvelle palette en tête et garde la place d’une modifiée', () => {
    const une = sauvegarder([], vide);
    const deux = sauvegarder(une.palettes, { ...vide, nom: ' Ciel ' });
    expect(deux.palettes.map((p) => [p.numero, p.nom])).toEqual([
      [2, 'Ciel'],
      [1, 'Palette 1'],
    ]);
    const modifiee = sauvegarder(deux.palettes, { ...deux.palettes[1], nom: 'Mer' });
    expect(modifiee.palettes.map((p) => p.nom)).toEqual(['Ciel', 'Mer']);
  });

  it('relit ce qu’elle écrit et ignore ce qui est illisible', () => {
    const palette: Palette = { numero: 1, nom: 'Ciel', feutres: ['ohuhu:B111'] };
    expect(lirePalettes(ecrirePalettes([palette]))).toEqual([palette]);
    for (const texte of [null, '', 'x{', '{}', '{"palettes":[null,{"numero":"1"}]}']) {
      expect(lirePalettes(texte)).toEqual([]);
    }
    const abime = { ...palette, feutres: ['ohuhu:B111', 'ohuhu:ZZZ'] };
    expect(lirePalettes(ecrirePalettes([abime]))).toEqual([palette]);
  });

  it('importe en ajoutant, sans effacer ni doubler', () => {
    const ciel: Palette = { numero: 1, nom: 'Ciel', feutres: ['ohuhu:B111'] };
    const mer: Palette = { numero: 1, nom: 'Mer', feutres: ['ohuhu:B015', 'ohuhu:B015'] };
    const vide: Palette = { numero: 2, nom: 'Vide', feutres: ['ohuhu:ZZZ'] };

    const { palettes, ajoutees } = importerPalettes([ciel], ecrirePalettes([mer, ciel, vide]))!;
    expect(ajoutees).toBe(1);
    expect(palettes).toEqual([{ numero: 2, nom: 'Mer', feutres: ['ohuhu:B015'] }, ciel]);
    expect(importerPalettes(palettes, ecrirePalettes([mer]))!.ajoutees).toBe(0);
  });

  it('refuse un fichier sans aucune palette lisible', () => {
    for (const texte of ['', 'x{', '{}', '{"palettes":[]}']) {
      expect(importerPalettes([], texte)).toBeNull();
    }
  });

  it('ne remplace un gris que par un gris de même température', () => {
    for (const temperature of ['chaud', 'froid'] as const) {
      for (const gris of GRIS[temperature]) {
        for (const gamme of GAMMES) {
          const proche = approchant(gris, gamme);
          if (!proche) continue;
          expect(proche.temperature).toBe(temperature);
          expect(ecart(proche, gris)).toBeLessThan(ECART_APPROCHANT);
        }
      }
    }
  });
});
