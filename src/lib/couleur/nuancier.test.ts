import { describe, expect, it } from 'vitest';
import { FEUTRES } from './catalogue';
import { GAMMES } from './constantes';
import { auPlusPres, correspond, nuancier } from './nuancier';

describe('nuancier', () => {
  it('place chaque feutre une fois, sur la roue ou parmi les gris', () => {
    for (const gamme of GAMMES) {
      const { couleurs, neutres } = nuancier(gamme);
      expect(couleurs.length + neutres.length).toBe(
        FEUTRES.filter((f) => f.gamme === gamme).length,
      );
      expect(couleurs.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y))).toBe(true);
      expect(neutres.every((f) => f.neutre)).toBe(true);
    }
  });

  it('choisit le point touché, rien loin de la roue', () => {
    const { couleurs } = nuancier('ohuhu');
    const p = couleurs[0];
    expect(auPlusPres(couleurs, p.x + 1, p.y)).toBe(p.feutre);
    expect(auPlusPres(couleurs, 0, 0)).toBeNull();
  });

  it('cherche par début de code ou partie du nom', () => {
    const feutre = FEUTRES.find((f) => f.id === 'decotime:64')!;
    expect(correspond(feutre, ' 6')).toBe(true);
    expect(correspond(feutre, 'indian')).toBe(true);
    expect(correspond(feutre, '4')).toBe(false);
  });
});
