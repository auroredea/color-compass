import { describe, expect, it } from 'vitest';
import { CASES, couleurDuFeutre, COULEURS, FEUTRES, FEUTRES_DE_COULEUR, GRIS } from './catalogue';
import { ECART_APPROCHANT, ECART_FUSION, GAMMES, SATURATION_MIN_NOM } from './constantes';
import { lireFeutre } from './feutre';
import { composer, disponibilites, nuances, temperatureAssortie } from './fiche';
import { fusionner } from './fusion';
import {
  analogue,
  approchant,
  couleursAssociees,
  HARMONIES,
  ton,
  type Harmonie,
} from './harmonies';
import { anglePeintre, mesurer } from './mesure';
import { nomHtml, NOMS_HTML, separerMots } from './noms';
import { differenceAngle, ecart } from './outils';
import { chercherFeutres, rechercher } from './recherche';
import { caseSuivante, casesDeLaRoue } from './roue';
import type { Couleur, Gamme } from './types';

const toutes = Object.keys(HARMONIES) as Harmonie[];
const analogues = COULEURS.flatMap((base) =>
  ([-1, 1] as const).map((sens) => ({ base, sens, voisine: analogue(base, sens) })),
);
const codes = (c: Couleur | null | undefined) =>
  c?.feutres.map((f) => `${f.gamme} ${f.code}`) ?? null;

describe('couleur d’un feutre', () => {
  it('place les teintes sur la roue des peintres', () => {
    expect(anglePeintre(25)).toBeCloseTo(0);
    expect(anglePeintre(58)).toBeCloseTo(60);
    expect(anglePeintre(102)).toBeCloseTo(120);
    expect(anglePeintre(148)).toBeCloseTo(180);
    expect(anglePeintre(250)).toBeCloseTo(240);
    expect(anglePeintre(305)).toBeCloseTo(300);
    expect(anglePeintre(355)).toBeCloseTo(anglePeintre(-5));
  });

  it('mesure la clarté et la saturation dans OKLab', () => {
    expect(mesurer('#FFFFFF').L).toBeCloseTo(1);
    expect(mesurer('#000000').L).toBeCloseTo(0);
    expect(mesurer('#808080').C).toBeCloseTo(0);
  });

  it('range par secteur et par anneau', () => {
    for (const c of COULEURS) {
      expect(c.secteur).toBe(Math.round(c.angle / 30) % 12);
      expect(c.anneau).toBe([0.86, 0.75, 0.64, 0.52, -1].findIndex((s) => c.L > s));
    }
  });
});

describe('données écartées et neutres', () => {
  const lire = (gamme: Gamme, code: string, hex = '#C03030') => lireFeutre(gamme, { code, hex });

  it('ignore tout feutre blanc pur', () => {
    expect(FEUTRES.filter((f) => f.hex === '#FFFFFF')).toEqual([]);
    expect(FEUTRES.map((f) => f.id)).not.toContain('decotime:CG2');
    expect(FEUTRES.map((f) => f.id)).not.toContain('decotime:CG3');
  });

  it('reconnaît les neutres à leur code', () => {
    for (const code of ['WG1', 'CG1', 'GG1', 'YGY1', 'BGY1', '120', 'BK']) {
      expect(lire('crafty', code).neutre, code).toBe(true);
    }
    expect(lire('decotime', 'BG1').neutre).toBe(true);
    expect(lire('ohuhu', 'BG1').neutre).toBe(false);
    expect(lire('crafty', 'BK1').neutre).toBe(false);
    expect(lire('crafty', '1200').neutre).toBe(false);
  });

  it('reconnaît les neutres à leur saturation, en épargnant les pastels pâles', () => {
    expect(lire('ohuhu', 'R1', '#808080').neutre).toBe(true);
    const pastel = lire('ohuhu', 'R2', '#F8E8E6');
    expect(pastel.L).toBeGreaterThan(0.85);
    expect(pastel.C).toBeGreaterThanOrEqual(0.012);
    expect(pastel.C).toBeLessThan(0.028);
    expect(pastel.neutre).toBe(false);
  });

  it('les exclut de la roue et de la recherche', () => {
    const neutres = new Set(FEUTRES.filter((f) => f.neutre).map((f) => f.id));
    const surLaRoue = [...CASES.values()].flat().flatMap((c) => c.feutres);
    expect(surLaRoue.filter((f) => neutres.has(f.id))).toEqual([]);
    for (const f of FEUTRES.filter((f) => f.neutre)) {
      const trouves = rechercher(f.code).flatMap((c) => c.feutres);
      expect(trouves.filter((t) => neutres.has(t.id))).toEqual([]);
    }
    // aucun nom ne contient ces codes de gris
    expect(rechercher('CG4')).toEqual([]);
    expect(rechercher('WG2')).toEqual([]);
  });
});

describe('fusion des gammes', () => {
  it('garde des groupes proches deux à deux, au plus un feutre par gamme', () => {
    for (const c of [...COULEURS, ...GRIS.chaud, ...GRIS.froid]) {
      const gammes = c.feutres.map((f) => f.gamme);
      expect(new Set(gammes).size).toBe(gammes.length);
      expect(gammes).toEqual(GAMMES.filter((g) => gammes.includes(g)));
      expect(c.hex).toBe(c.feutres[0].hex);
      for (const x of c.feutres) {
        for (const y of c.feutres) expect(ecart(x, y)).toBeLessThan(ECART_FUSION);
      }
    }
  });

  it('réunit les paires les plus proches d’abord', () => {
    const f = (gamme: Gamme, hex: string) => lireFeutre(gamme, { code: 'R1', hex });
    const couleurs = fusionner([
      f('ohuhu', '#C03030'),
      f('decotime', '#C63434'),
      f('decotime', '#C13030'),
    ]);
    expect(couleurs.map((c) => c.feutres.map((x) => x.hex))).toContainEqual(['#C03030', '#C13030']);
  });

  it('ne mélange pas gris chauds et gris froids', () => {
    for (const ton of ['chaud', 'froid'] as const) {
      expect(GRIS[ton].flatMap((c) => c.feutres).every((f) => f.temperature === ton)).toBe(true);
    }
  });
});

describe('noms', () => {
  it('écrit le nom CSS en mots séparés', () => {
    expect(separerMots('SteelBlue')).toBe('Steel Blue');
    expect(separerMots('LightGoldenrodYellow')).toBe('Light Goldenrod Yellow');
  });

  it('exclut les noms sans saturation', () => {
    const noms = NOMS_HTML.map((n) => n.nom);
    for (const gris of ['Gray', 'Silver', 'White', 'Black']) expect(noms).not.toContain(gris);
    expect(NOMS_HTML.every((n) => n.C > SATURATION_MIN_NOM)).toBe(true);
    expect(nomHtml(mesurer('#808080'))).not.toBe('Gray');
  });

  it('nomme les seuls feutres Ohuhu relevés dans le coffret Honolulu', () => {
    const noms = new Map(FEUTRES.filter((f) => f.gamme === 'ohuhu').map((f) => [f.code, f.nom]));
    expect(noms.get('B111')).toBe('Pool Blue');
    expect(noms.get('R012')).toBe('Pale Coral Pink');
    expect(noms.get('B010')).toBe('');
    expect([...noms.values()].filter(Boolean)).toHaveLength(314);
  });
});

describe('approchant', () => {
  it('propose le feutre non neutre le plus proche, sous 0,1', () => {
    for (const c of COULEURS) {
      for (const d of disponibilites(c)) {
        if (d.etat === 'presente') continue;
        const ecarts = FEUTRES_DE_COULEUR.filter((f) => f.gamme === d.gamme).map((f) =>
          ecart(f, c),
        );
        const minimum = Math.min(...ecarts);
        if (d.etat === 'absente') expect(minimum).toBeGreaterThanOrEqual(ECART_APPROCHANT);
        else {
          expect(d.feutre.neutre).toBe(false);
          expect(ecart(d.feutre, c)).toBe(minimum);
          expect(minimum).toBeLessThan(ECART_APPROCHANT);
        }
      }
    }
  });
});

describe('harmonies', () => {
  it('ne lève aucune exception et ne produit aucun NaN, pour toutes les couleurs', () => {
    for (const base of COULEURS) {
      for (const harmonie of toutes) {
        const fiche = composer(base, harmonie);
        const affichees = [...fiche.marques, ...fiche.tons];
        for (const c of affichees) {
          expect([c.L, c.A, c.B, c.C, c.angle].every(Number.isFinite)).toBe(true);
        }
        expect(JSON.stringify(casesDeLaRoue(fiche.marques).map((c) => c.style))).not.toContain(
          'NaN',
        );
      }
    }
  });

  it('vise 180° pour l’opposée, ±30° pour les analogues, 120° et 240° pour la triade', () => {
    expect(toutes.map((h) => HARMONIES[h].groupes.map((g) => g.decalage))).toEqual([
      [180],
      [-30, 30],
      [120, 240],
    ]);
  });

  it('place toute analogue dans le secteur voisin, à 0,05 de clarté au plus', () => {
    for (const { base, sens, voisine } of analogues) {
      if (!voisine) continue;
      expect(voisine.secteur).toBe((base.secteur + sens + 12) % 12);
      expect(Math.abs(voisine.L - base.L)).toBeLessThanOrEqual(0.05);
    }
  });

  it('ne donne ni lumière ni ombre à une analogue absente', () => {
    const { base, sens } = analogues.find((a) => !a.voisine)!;
    const groupe = composer(base, 'analogues').groupes[sens === -1 ? 0 : 1];
    expect(groupe.vignettes.map((v) => v.couleur)).toEqual([null, null, null]);
  });

  it('garde la même teinte pour la lumière et l’ombre, à 0,05 de clarté au moins', () => {
    for (const base of COULEURS) {
      for (const sens of [-1, 1] as const) {
        const t = ton(base, sens);
        if (!t) continue;
        expect((t.L - base.L) * sens).toBeGreaterThan(0.05);
        expect(Math.abs(differenceAngle(t.angle, base.angle))).toBeLessThan(20);
      }
    }
  });

  it('choisit le gris chaud ou froid selon l’angle de la base', () => {
    const a = (angle: number) => temperatureAssortie({ angle } as Couleur);
    expect([a(0), a(149), a(150), a(315), a(316)]).toEqual([
      'chaud',
      'chaud',
      'froid',
      'froid',
      'chaud',
    ]);
  });
});

describe('recherche', () => {
  it('cherche le début du code, le nom du feutre ou le nom HTML', () => {
    expect(rechercher('b111').map((c) => c.id)).toContain('ohuhu:B111');
    expect(rechercher('  STEEL BLUE ').map((c) => c.nom)).toContain('Steel Blue');
    expect(rechercher('steelblue')).toEqual(rechercher('steel blue'));
    expect(rechercher('wine r').length).toBeGreaterThan(0);
    expect(rechercher('a')).toHaveLength(8);
    expect(rechercher('   ')).toEqual([]);
    expect(rechercher('zzzz')).toEqual([]);
  });
});

describe('valeurs de contrôle', () => {
  it('compte les feutres, les couleurs et les cases', () => {
    expect(FEUTRES_DE_COULEUR).toHaveLength(928);
    expect(COULEURS).toHaveLength(599);
    expect([1, 2, 3].map((n) => COULEURS.filter((c) => c.feutres.length === n).length)).toEqual([
      317, 235, 47,
    ]);
    expect(CASES.size).toBe(59);
  });

  it('compte les gammes absentes et les analogues sans feutre', () => {
    const absentes = COULEURS.flatMap((c) =>
      GAMMES.filter((g) => !c.feutres.some((f) => f.gamme === g) && !approchant(c, g)),
    );
    expect(absentes).toHaveLength(21);
    expect(analogues).toHaveLength(1198);
    expect(analogues.filter((a) => !a.voisine)).toHaveLength(20);
  });

  describe('Ohuhu B111', () => {
    const base = couleurDuFeutre('ohuhu:B111')!;

    it('fiche', () => {
      expect(base.nom).toBe('Steel Blue');
      expect(
        disponibilites(base).map((d) => [d.gamme, d.etat, d.feutre?.code, d.feutre?.nom]),
      ).toEqual([
        ['ohuhu', 'presente', 'B111', 'Pool Blue'],
        ['decotime', 'presente', '64', 'Indian Blue'],
        ['crafty', 'approchant', '63', 'Cerulean Blue'],
      ]);
      expect(nuances(base)).toHaveLength(18);
    });

    it('lumière et ombre', () => {
      expect(codes(ton(base, 1))).toEqual(['decotime 144', 'crafty 76']);
      expect(codes(ton(base, -1))).toEqual(['ohuhu B015']);
    });

    it('opposée', () => {
      expect(couleursAssociees(base, 'opposee').map((g) => codes(g.couleur))).toEqual([
        ['ohuhu YR015', 'decotime 103', 'crafty BK42'],
      ]);
    });

    it('analogues', () => {
      expect(couleursAssociees(base, 'analogues').map((g) => codes(g.couleur))).toEqual([
        ['decotime 60', 'crafty 55'],
        ['ohuhu BV28', 'decotime 274'],
      ]);
    });

    it('gris froids', () => {
      const { gris } = composer(base, 'opposee');
      expect(gris.temperature).toBe('froid');
      expect(gris.vignettes.map((v) => codes(v.couleur))).toEqual([
        ['ohuhu CG24', 'crafty CG2'],
        ['decotime CG4'],
        ['decotime CG9'],
      ]);
    });
  });
});

describe('parcours de la roue au clavier', () => {
  it('saute la case vide du jaune très foncé et s’arrête aux bords', () => {
    expect(caseSuivante({ secteur: 3, anneau: 4 }, 'ArrowRight')).toEqual({
      secteur: 5,
      anneau: 4,
    });
    expect(caseSuivante({ secteur: 5, anneau: 4 }, 'ArrowLeft')).toEqual({ secteur: 3, anneau: 4 });
    expect(caseSuivante({ secteur: 4, anneau: 3 }, 'ArrowUp')).toBeNull();
    expect(caseSuivante({ secteur: 0, anneau: 0 }, 'ArrowDown')).toBeNull();
    expect(caseSuivante({ secteur: 0, anneau: 0 }, 'ArrowLeft')).toEqual({
      secteur: 11,
      anneau: 0,
    });
  });
});

describe('recherche d’un feutre à ajouter', () => {
  const trouver = (saisie: string, gamme: Parameters<typeof chercherFeutres>[1] = null) =>
    chercherFeutres(saisie, gamme).map((t) => t.feutre.id);

  it('trouve les gris et les neutres, dans toutes les gammes ou une seule', () => {
    expect(trouver('CG4')).toEqual(expect.arrayContaining(['decotime:CG4', 'crafty:CG4']));
    expect(trouver('cg4', 'decotime')).toContain('decotime:CG4');
    expect(trouver('cg4', 'decotime').every((id) => id.startsWith('decotime:'))).toBe(true);
  });

  it('met les codes exacts en tête', () => {
    expect(trouver('b11', 'ohuhu').length).toBeGreaterThan(1);
    expect(trouver('64', 'decotime')[0]).toBe('decotime:64');
  });

  it('cherche dans le nom du catalogue et dans le nom HTML, avec ou sans espaces', () => {
    expect(trouver('indian red', 'decotime').length).toBeGreaterThan(0);
    expect(trouver('steelblue')).toContain('ohuhu:B111');
    expect(trouver('steel blue')).toEqual(trouver('steelblue'));
  });

  it('ne rend rien sans saisie', () => {
    expect(trouver('  ')).toEqual([]);
  });
});
