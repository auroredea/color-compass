// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { tick } from 'svelte';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App.svelte';
import { couleurDuFeutre, COULEURS } from '$lib/couleur/catalogue';
import { composer, libelle } from '$lib/couleur/fiche';
import { CLE } from '$lib/stockage';

const region = (name: string) => within(screen.getByRole('region', { name }));
const titreFiche = () => region('Couleur choisie').getByRole('heading', { level: 2 }).textContent;
const LOUPE = 'Chercher un feutre par code ou par nom';
/** Ouvre la loupe de la roue si besoin, puis saisit. */
async function chercher(value: string) {
  const loupe = screen.getByRole('button', { name: LOUPE });
  if (loupe.getAttribute('aria-expanded') === 'false') await fireEvent.click(loupe);
  await fireEvent.input(screen.getByRole('textbox', { name: LOUPE }), { target: { value } });
}

// jsdom ne sait pas ouvrir une fenêtre modale
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

describe('application', () => {
  it('part de Ohuhu B111, en complémentaire, recherche fermée', () => {
    render(App);
    expect(titreFiche()).toBe('Steel Blue');
    expect(screen.getByRole('radio', { name: 'Complémentaire' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(
      screen.getByRole('group', { name: '18 nuances dans cette zone de la roue' }),
    ).toBeTruthy();
  });

  it('choisit une case de la roue', async () => {
    render(App);
    const cases = region('Roue des couleurs').getAllByRole('button');
    expect(cases).toHaveLength(59);
    const autre = cases.find((c) => !c.hasAttribute('aria-current'))!;
    const libelleChoisi = autre.getAttribute('aria-label')!;
    await fireEvent.click(autre);
    expect(autre.getAttribute('aria-current')).toBe('true');
    expect(libelleChoisi.startsWith(`${titreFiche()}, `)).toBe(true);
  });

  it('change d’harmonie en gardant la base', async () => {
    render(App);
    await fireEvent.click(screen.getByRole('radio', { name: 'Triade' }));
    expect(screen.getByRole('group', { name: 'Accent' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Support' })).toBeTruthy();
    expect(titreFiche()).toBe('Steel Blue');

    // retoucher l'option choisie ne la désélectionne pas
    await fireEvent.click(screen.getByRole('radio', { name: 'Triade' }));
    expect(screen.getByRole('radio', { name: 'Triade' }).getAttribute('aria-checked')).toBe('true');
  });

  it('recherche un feutre, puis en fait la base', async () => {
    render(App);
    await chercher('yr015');
    await fireEvent.click(region('Résultats de la recherche').getAllByRole('button')[0]);
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Résultats de la recherche' })).toBeNull();
    expect(titreFiche()).toBe(couleurDuFeutre('ohuhu:YR015')!.nom);
  });

  it('dit quand aucun feutre ne correspond', async () => {
    render(App);
    await chercher('CG4');
    expect(screen.getByText('Aucun feutre de couleur ne correspond.')).toBeTruthy();
  });

  it('montre une vignette « Aucun feutre » non cliquable', async () => {
    const sansVoisine = COULEURS.find((c) =>
      composer(c, 'analogues').groupes.some((g) => g.vignettes[1].couleur === null),
    )!;
    render(App);
    await chercher(sansVoisine.feutres[0].code);
    await fireEvent.click(
      region('Résultats de la recherche').getByRole('button', { name: libelle(sansVoisine) }),
    );
    await fireEvent.click(screen.getByRole('radio', { name: 'Analogue' }));
    const vides = region('Couleurs associées').getAllByText(/Aucun feutre/);
    expect(vides.length).toBeGreaterThanOrEqual(3);
    expect(vides.every((v) => v.closest('button') === null)).toBe(true);
  });

  it('laisse les gris en lecture seule', () => {
    render(App);
    const gris = screen.getByRole('group', { name: 'Gris assorti' });
    expect(within(gris).getByText('gris froids')).toBeTruthy();
    expect(within(gris).queryAllByRole('button')).toEqual([]);
    expect(within(gris).getByRole('img', { name: /^Lumière, .*Ohuhu CG24/ })).toBeTruthy();
  });

  it('donne les codes d’un rang en dépliant son accordéon', async () => {
    render(App);
    const rang = within(screen.getByRole('group', { name: 'Gris assorti' }));
    expect(rang.queryByRole('list')).toBeNull();
    await fireEvent.click(rang.getByText('Codes des feutres'));
    await vi.waitFor(() =>
      expect(rang.getByRole('list', { name: 'Codes, Lumière' }).textContent).toContain('CG24'),
    );
  });

  it('n’écrit aucun code de feutre sur la roue', () => {
    const { container } = render(App);
    expect(container.querySelector('main')!.textContent).not.toMatch(/B111|Ohuhu|Decotime/);
  });

  it('ferme la recherche avec Échap', async () => {
    render(App);
    await chercher('yr015');
    await fireEvent.keyDown(screen.getByRole('textbox', { name: LOUPE }), { key: 'Escape' });
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('region', { name: 'Résultats de la recherche' })).toBeNull();
  });

  it('ne compte la roue que pour un arrêt de tabulation, parcouru aux flèches', async () => {
    render(App);
    const cases = region('Roue des couleurs').getAllByRole('button');
    const arrets = () => cases.filter((c) => c.tabIndex === 0);
    expect(arrets()).toHaveLength(1);
    const depart = arrets()[0];
    expect(depart.getAttribute('aria-current')).toBe('true');

    depart.focus();
    await fireEvent.keyDown(depart, { key: 'ArrowRight' });
    const voisine = document.activeElement as HTMLElement;
    expect(voisine.dataset.case).toBe('9-3');
    expect(arrets()).toEqual([voisine]);
    expect(titreFiche()).toBe('Steel Blue');

    voisine.blur();
    await tick();
    expect(arrets()).toEqual([depart]);
  });

  it('annonce la couleur choisie et le nombre de résultats', async () => {
    render(App);
    const annonce = screen.getByRole('status');
    expect(annonce.textContent).toBe('');
    await chercher('yr015');
    expect(annonce.textContent).toBe('1 résultat affiché');
    await fireEvent.click(region('Résultats de la recherche').getByRole('button'));
    expect(annonce.textContent).toContain('Couleur choisie : ');
    expect(annonce.textContent).toContain('Ohuhu YR015');
  });

  it.each([
    ['sortie de l’écran', -600, 1],
    ['visible', 60, 0],
  ])('après une couleur associée, roue %s : remonte %i → %i fois', async (_, top, fois) => {
    const remonter = vi.fn();
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    Element.prototype.scrollIntoView = remonter;
    render(App);
    const roue = screen.getByRole('region', { name: 'Roue des couleurs' });
    roue.getBoundingClientRect = () => ({ top }) as DOMRect;
    await fireEvent.click(region('Couleurs associées').getAllByRole('button')[1]);
    expect(remonter).toHaveBeenCalledTimes(fois);
    vi.unstubAllGlobals();
  });
});

describe('palettes', () => {
  const bouton = (name: string | RegExp) => screen.getByRole('button', { name });
  const feuille = () => within(screen.getByRole('dialog'));
  const options = () => within(feuille().getByRole('group', { name: 'Feutres de la couleur' }));
  const choisirFeutre = (name: string) => fireEvent.click(options().getByRole('button', { name }));
  const LOUPE_FEUILLE = 'Chercher un feutre par numéro ou nom';
  const loupe = () =>
    feuille()
      .getAllByRole('button', { name: LOUPE_FEUILLE })
      .find((b) => b.hasAttribute('aria-expanded'))!;
  const parCode = async (saisie: string) => {
    await parRoue();
    if (loupe().getAttribute('aria-expanded') === 'false') await fireEvent.click(loupe());
    await fireEvent.input(feuille().getByRole('textbox', { name: LOUPE_FEUILLE }), {
      target: { value: saisie },
    });
  };
  const nom = () => feuille().getByRole('textbox', { name: 'Nom de la palette' });

  beforeEach(() => localStorage.clear());

  /** La modification n'a pas d'onglets : elle montre déjà la roue. */
  const parRoue = async () => {
    const onglet = feuille().queryByRole('radio', { name: 'Roue' });
    if (onglet) await fireEvent.click(onglet);
  };

  async function creer(saisi = '') {
    await fireEvent.click(bouton('Créer une palette'));
    if (saisi) await fireEvent.input(nom(), { target: { value: saisi } });
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    await fireEvent.click(feuille().getByRole('button', { name: 'Sauvegarder' }));
    await tick();
  }
  const ouvrir = () => fireEvent.click(bouton(/, 1 feutre, Ohuhu B111$/));

  it('arrive sur la liste des palettes après la sauvegarde d’une création', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    await fireEvent.click(feuille().getByRole('button', { name: 'Sauvegarder' }));
    await tick();
    expect(screen.getByRole('heading', { name: 'Mes palettes' })).toBeTruthy();
    expect(bouton('Palette 1, 1 feutre, Ohuhu B111')).toBeTruthy();
  });

  it('ne sauvegarde pas une palette sans feutre, et « Fermer » l’abandonne', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    expect(feuille().getByRole('button', { name: 'Sauvegarder' })).toHaveProperty('disabled', true);
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    await fireEvent.click(feuille().getByRole('button', { name: 'Fermer' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(bouton('Palettes (0)')).toBeTruthy();
  });

  it('ajoute et retire un feutre de l’harmonie de la page', async () => {
    render(App);
    await fireEvent.click(screen.getByRole('radio', { name: 'Triade' }));
    await fireEvent.click(bouton('Créer une palette'));
    for (const name of ['Couleur choisie', 'Accent', 'Support', 'Gris assorti']) {
      const groupe = within(feuille().getByRole('group', { name }));
      for (const role of ['Lumière', 'Base', 'Ombre']) {
        expect(groupe.getByRole('group', { name: role })).toBeTruthy();
      }
    }
    const base = within(
      within(feuille().getByRole('group', { name: 'Couleur choisie' })).getByRole('group', {
        name: 'Base',
      }),
    );
    const option = base.getByRole('button', { name: 'Ohuhu B111 Pool Blue' });
    await fireEvent.click(option);
    expect(option.getAttribute('aria-pressed')).toBe('true');
    expect(feuille().getByRole('button', { name: 'Retirer Ohuhu B111' })).toBeTruthy();
    await fireEvent.click(option);
    expect(option.getAttribute('aria-pressed')).toBe('false');
    expect(feuille().queryByRole('button', { name: 'Retirer Ohuhu B111' })).toBeNull();
  });

  it('n’a pas d’onglets à la modification', async () => {
    render(App);
    await creer('Ciel');
    await ouvrir();
    expect(feuille().queryByRole('group', { name: 'Manière d’ajouter' })).toBeNull();
  });

  it('s’ouvre sur « Harmonie », à gauche, à la création, et sur la roue à la modification', async () => {
    render(App);
    const coche = (name: string) =>
      feuille().getByRole('radio', { name }).getAttribute('aria-checked');
    await fireEvent.click(bouton('Créer une palette'));
    expect(coche('Harmonie')).toBe('true');
    const onglets = within(feuille().getByRole('group', { name: 'Manière d’ajouter' }));
    expect(onglets.getAllByRole('radio').map((o) => o.textContent!.trim())).toEqual([
      'Harmonie',
      'Roue',
    ]);
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    await fireEvent.click(feuille().getByRole('button', { name: 'Sauvegarder' }));
    await tick();
    await ouvrir();
    expect(feuille().getByRole('region', { name: 'Roue des couleurs' })).toBeTruthy();
  });

  it('montre à la roue la couleur de la page, sans accords', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parRoue();
    expect(options().getByRole('button', { name: /^Crafty Co 63 .*, approchant$/ })).toBeTruthy();
    expect(feuille().queryByRole('group', { name: 'Accent' })).toBeNull();
    expect(feuille().queryByRole('group', { name: 'Gris assorti' })).toBeNull();
  });

  it('ajoute aussitôt un gris trouvé par son numéro', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parCode('CG4');
    await fireEvent.click(feuille().getByRole('button', { name: /^Decotime CG4, / }));
    expect(feuille().getByRole('button', { name: 'Retirer Decotime CG4' })).toBeTruthy();
    expect(loupe().getAttribute('aria-expanded')).toBe('true');
  });

  it('montre sur la roue un feutre de couleur trouvé, sans l’ajouter', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parCode('YR015');
    await fireEvent.click(feuille().getByRole('button', { name: /^Ohuhu YR015, / }));
    expect(loupe().getAttribute('aria-expanded')).toBe('false');
    expect(options().getByRole('button', { name: /^Ohuhu YR015 / })).toBeTruthy();
    expect(feuille().queryByRole('button', { name: /^Retirer / })).toBeNull();
  });

  it('montre les emplacements libres sans en faire des boutons, ni compter les feutres', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    const dialogue = screen.getByRole('dialog');
    expect(dialogue.querySelectorAll('[data-vide]')).toHaveLength(6);
    expect(dialogue.textContent).not.toMatch(/sur 6 feutres/);
    // seule la loupe de la roue porte ce nom
    await parRoue();
    expect(feuille().getAllByRole('button', { name: LOUPE_FEUILLE })).toHaveLength(1);
  });

  it('refuse un septième feutre et permet d’en retirer un', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    // les gris s'ajoutent depuis les résultats, sans les refermer
    await parCode('CG');
    const libres = () =>
      within(feuille().getByRole('list', { name: 'Feutres trouvés' })).getAllByRole('button', {
        pressed: false,
      });
    for (let i = 0; i < 6; i++) await fireEvent.click(libres()[0]);
    const compte = () => feuille().getByRole('status').textContent;
    expect(compte()?.trim()).toBe('');
    await fireEvent.click(libres()[0]);
    expect(compte()).toContain('Palette pleine');
    await fireEvent.click(feuille().getAllByRole('button', { name: /^Retirer / })[0]);
    expect(compte()?.trim()).toBe('');
    expect(feuille().getAllByRole('button', { name: /^Retirer / })).toHaveLength(5);
  });

  it('réordonne par glisser-déposer, sans aller sur un emplacement libre', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parCode('CG');
    const resultats = within(feuille().getByRole('list', { name: 'Feutres trouvés' }));
    for (const b of resultats.getAllByRole('button').slice(0, 3)) await fireEvent.click(b);
    const places = () => feuille().getAllByRole('button', { name: /^Retirer / });
    const ordre = () => places().map((p) => p.getAttribute('aria-label'));
    const [a, b, c] = ordre();

    // jsdom ne place rien : six emplacements de 50 px côte à côte
    const grille = places()[0].parentElement!;
    [...grille.children].forEach((place, i) => {
      place.getBoundingClientRect = () =>
        ({ left: i * 50, right: i * 50 + 49, top: 0, bottom: 90 }) as DOMRect;
    });
    // jsdom ne connaît pas le pointeur d'un événement fabriqué
    places().forEach((p) => (p.setPointerCapture = () => {}));
    const pointeur = (type: string, cible: Element, x: number) =>
      fireEvent(cible, new MouseEvent(type, { bubbles: true, button: 0, clientX: x, clientY: 40 }));
    const glisser = async (de: number, x: number) => {
      const cible = places()[de];
      await pointeur('pointerdown', cible, de * 50 + 20);
      await pointeur('pointermove', cible, x);
      await pointeur('pointerup', cible, x);
      await fireEvent.click(cible);
    };

    // en cours de geste, les voisins s'écartent déjà pour montrer la place visée
    const [premier, second, troisieme] = places();
    await pointeur('pointerdown', premier, 20);
    await pointeur('pointermove', premier, 70);
    expect(second.style.transform).toBe('translateX(-50px)');
    expect(troisieme.style.transform).toBe('');
    expect(ordre()).toEqual([a, b, c]);
    await pointeur('pointercancel', premier, 70);
    expect(second.style.transform).toBe('');

    await glisser(0, 120);
    expect(ordre()).toEqual([b, c, a]);
    // sur un emplacement libre : rien ne bouge, et rien n'est retiré
    await glisser(0, 220);
    expect(ordre()).toEqual([b, c, a]);

    await fireEvent.keyDown(places()[2], { key: 'ArrowLeft' });
    expect(ordre()).toEqual([b, a, c]);
    await fireEvent.keyDown(places()[2], { key: 'ArrowRight' });
    expect(ordre()).toEqual([b, a, c]);
  });

  it('au toucher, retire un feutre en deux touchers', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    const place = () => feuille().queryByRole('button', { name: 'Retirer Ohuhu B111' });
    const doigt = async (cible: Element) => {
      const appui = new MouseEvent('pointerdown', { bubbles: true, button: 0 });
      Object.defineProperty(appui, 'pointerType', { value: 'touch' });
      await fireEvent(cible, appui);
      await fireEvent.click(cible);
    };
    const corbeille = () => place()!.querySelector('[data-corbeille]');

    await doigt(place()!);
    expect(corbeille()).toBeTruthy();
    expect(place()).toBeTruthy();
    // toucher ailleurs range la corbeille
    await fireEvent.pointerDown(feuille().getByRole('textbox', { name: 'Nom de la palette' }));
    expect(corbeille()).toBeNull();

    await doigt(place()!);
    await doigt(place()!);
    expect(place()).toBeNull();
  });

  it('à la souris, seule la croix retire un feutre', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    const place = () => feuille().queryByRole('button', { name: 'Retirer Ohuhu B111' });
    const souris = async (cible: Element) => {
      const appui = new MouseEvent('pointerdown', { bubbles: true, button: 0 });
      Object.defineProperty(appui, 'pointerType', { value: 'mouse' });
      await fireEvent(cible, appui);
      await fireEvent.click(place()!, { detail: 1 });
    };

    await souris(place()!);
    expect(place()).toBeTruthy();
    await souris(place()!.querySelector('[data-croix]')!);
    expect(place()).toBeNull();
  });

  it('retrouve la palette au rechargement et l’ouvre dans la feuille', async () => {
    const premiere = render(App);
    await creer('Ciel');
    premiere.unmount();

    render(App);
    await fireEvent.click(bouton('Palettes (1)'));
    await fireEvent.click(bouton('Ciel, 1 feutre, Ohuhu B111'));
    expect(screen.getByRole('dialog', { name: 'Modifier la palette' })).toBeTruthy();
    expect(nom()).toHaveProperty('value', 'Ciel');
    expect(feuille().getByRole('button', { name: 'Retirer Ohuhu B111' })).toBeTruthy();
  });

  it('renomme, et rend le nom par défaut à un nom vidé', async () => {
    render(App);
    await creer('Ciel');
    await ouvrir();
    await fireEvent.input(nom(), { target: { value: '  ' } });
    await fireEvent.click(feuille().getByRole('button', { name: 'Modifier' }));
    expect(bouton('Palette 1, 1 feutre, Ohuhu B111')).toBeTruthy();
  });

  it('supprime, puis annule', async () => {
    render(App);
    await creer('Ciel');
    await fireEvent.click(bouton('Supprimer la palette Ciel'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Aucune palette pour l’instant.')).toBeTruthy();
    await fireEvent.click(bouton('Annuler'));
    expect(bouton('Ciel, 1 feutre, Ohuhu B111')).toBeTruthy();
    expect(localStorage.getItem(CLE)).toContain('Ciel');
  });

  it('propose « Palette N » comme nom dès la création', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    expect(nom()).toHaveProperty('value', 'Palette 1');
  });

  it('modifie en ajoutant n’importe quelle couleur de la roue', async () => {
    render(App);
    await creer('Ciel');
    await ouvrir();
    const roue = within(feuille().getByRole('region', { name: 'Roue des couleurs' }));
    const autre = roue.getAllByRole('button').find((c) => !c.hasAttribute('aria-current'))!;
    await fireEvent.click(autre);
    const feutres = within(feuille().getByRole('group', { name: 'Feutres de la couleur' }));
    const libre = feutres
      .getAllByRole('button', { pressed: false })
      .find((b) => !(b as HTMLButtonElement).disabled)!;
    await fireEvent.click(libre);
    await fireEvent.click(feuille().getByRole('button', { name: 'Modifier' }));
    expect(bouton(/^Ciel, 2 feutres, /)).toBeTruthy();
  });

  it('« Fermer » laisse la palette modifiée telle qu’elle était', async () => {
    render(App);
    await creer('Ciel');
    await ouvrir();
    await fireEvent.input(nom(), { target: { value: 'Mer' } });
    await fireEvent.click(feuille().getByRole('button', { name: 'Fermer' }));
    expect(bouton('Ciel, 1 feutre, Ohuhu B111')).toBeTruthy();
  });

  const importer = async (texte: string) => {
    const fichier = screen.getByLabelText('Fichier de palettes à importer');
    const files = [new File([texte], 'palettes.json', { type: 'application/json' })];
    await fireEvent.change(fichier, { target: { files } });
  };

  it('exporte toutes les palettes dans un fichier JSON', async () => {
    let fichier: Blob | undefined;
    URL.createObjectURL = vi.fn((blob: Blob) => ((fichier = blob), 'blob:palettes'));
    URL.revokeObjectURL = vi.fn();
    const clic = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(App);
    await creer('Ciel');
    await fireEvent.click(bouton('Exporter'));
    expect(clic).toHaveBeenCalledOnce();
    expect(await fichier!.text()).toBe(localStorage.getItem(CLE));
    clic.mockRestore();
  });

  it('importe les palettes d’un fichier, ou dit qu’il est illisible', async () => {
    render(App);
    await fireEvent.click(bouton('Palettes (0)'));
    expect(screen.queryByRole('button', { name: 'Exporter' })).toBeNull();

    await importer('x{');
    await vi.waitFor(() => expect(screen.getByText(/Aucune palette lisible/)).toBeTruthy());

    const ciel = { numero: 1, nom: 'Ciel', feutres: ['ohuhu:B111'] };
    await importer(JSON.stringify({ version: 1, palettes: [ciel] }));
    await vi.waitFor(() => expect(bouton('Ciel, 1 feutre, Ohuhu B111')).toBeTruthy());
    expect(screen.getByText('1 palette importée.')).toBeTruthy();
    expect(localStorage.getItem(CLE)).toContain('Ciel');
  });

  it('prévient si l’appareil refuse d’enregistrer', async () => {
    const refus = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    render(App);
    await creer('Ciel');
    expect(screen.getByText('Impossible d’enregistrer sur cet appareil.')).toBeTruthy();
    refus.mockRestore();
  });
});

describe('tous les feutres', () => {
  async function ouvrir() {
    render(App);
    await fireEvent.click(screen.getByRole('button', { name: 'Feutres' }));
    await tick();
  }

  it('a son onglet, marqué comme actif', async () => {
    await ouvrir();
    const onglet = (name: string) => screen.getByRole('button', { name });
    expect(screen.getByRole('heading', { name: 'Tous les feutres' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Créer une palette' })).toBeNull();
    expect(onglet('Feutres').getAttribute('aria-current')).toBe('page');
    expect(onglet('Roue').hasAttribute('aria-current')).toBe(false);
    await fireEvent.click(onglet('Roue'));
    expect(titreFiche()).toBe('Steel Blue');
  });

  it('cherche, puis fait d’un feutre la base de la roue', async () => {
    await ouvrir();
    await fireEvent.click(screen.getByRole('radio', { name: 'Decotime' }));
    const libelle = 'Chercher un feutre de cette gamme par code ou par nom';
    await fireEvent.click(screen.getByRole('button', { name: libelle }));
    await fireEvent.input(screen.getByRole('textbox', { name: libelle }), {
      target: { value: 'indian red' },
    });
    expect(screen.getByText(/^\d+ sur \d+ feutres$/)).toBeTruthy();
    await fireEvent.keyDown(screen.getByRole('application'), { key: 'ArrowRight' });
    const attendue = screen.getByRole('button', { name: 'Voir ses accords' });
    await fireEvent.click(attendue);
    await tick();
    expect(screen.getByRole('region', { name: 'Couleur choisie' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Tous les feutres' })).toBeNull();
  });

  it('montre un gris sans proposer d’accords', async () => {
    await ouvrir();
    const gris = region('Gris et neutres').getAllByRole('button')[0];
    await fireEvent.click(gris);
    expect(gris.getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Voir ses accords' })).toBeNull();
  });

  it('montre la roue entière, puis l’agrandit au pincement', async () => {
    await ouvrir();
    const roue = screen.getByRole('application');
    const doigts = (ecart: number) => ({
      touches: [
        { clientX: 0, clientY: 0 },
        { clientX: ecart, clientY: 0 },
      ],
    });
    const pincer = async (de: number, a: number) => {
      await fireEvent.touchStart(roue, doigts(de));
      await fireEvent.touchMove(roue, doigts(a));
    };

    expect(roue.style.width).toBe('100%');
    await pincer(50, 100);
    expect(roue.style.width).toBe('200%');
    await pincer(50, 500);
    expect(roue.style.width).toBe('400%');
    await pincer(500, 50);
    expect(roue.style.width).toBe('100%');

    await pincer(50, 100);
    await fireEvent.click(screen.getByRole('radio', { name: 'Crafty Co' }));
    expect(screen.getByRole('application').style.width).toBe('100%');
  });
});
