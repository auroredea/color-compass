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
  it('part de Ohuhu B111, en complémentaire, recherche vide', () => {
    render(App);
    expect(titreFiche()).toBe('Steel Blue');
    expect(screen.getByRole('radio', { name: 'Complémentaire' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(screen.getByRole('textbox')).toHaveProperty('value', '');
    expect(screen.getByText('18 nuances dans cette zone de la roue')).toBeTruthy();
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
    expect(screen.getByText(/en ajoutant peu de l’accent/)).toBeTruthy();
    await fireEvent.click(screen.getByRole('radio', { name: 'Triade' }));
    expect(screen.getByRole('group', { name: 'Accent' })).toBeTruthy();
    expect(screen.getByRole('group', { name: 'Support' })).toBeTruthy();
    expect(screen.getByText(/peu du support/)).toBeTruthy();
    expect(titreFiche()).toBe('Steel Blue');

    // retoucher l'option choisie ne la désélectionne pas
    await fireEvent.click(screen.getByRole('radio', { name: 'Triade' }));
    expect(screen.getByRole('radio', { name: 'Triade' }).getAttribute('aria-checked')).toBe('true');
  });

  it('recherche un feutre, puis en fait la base', async () => {
    render(App);
    const champ = screen.getByRole('textbox');
    await fireEvent.input(champ, { target: { value: 'yr015' } });
    await fireEvent.click(region('Résultats de la recherche').getAllByRole('button')[0]);
    expect(champ).toHaveProperty('value', '');
    expect(screen.queryByRole('region', { name: 'Résultats de la recherche' })).toBeNull();
    expect(titreFiche()).toBe(couleurDuFeutre('ohuhu:YR015')!.nom);
  });

  it('dit quand aucun feutre ne correspond', async () => {
    render(App);
    await fireEvent.input(screen.getByRole('textbox'), { target: { value: 'CG4' } });
    expect(screen.getByText('Aucun feutre de couleur ne correspond.')).toBeTruthy();
  });

  it('montre une vignette « Aucun feutre » non cliquable', async () => {
    const sansVoisine = COULEURS.find((c) =>
      composer(c, 'analogues').groupes.some((g) => g.vignettes[1].couleur === null),
    )!;
    render(App);
    await fireEvent.input(screen.getByRole('textbox'), {
      target: { value: sansVoisine.feutres[0].code },
    });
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
    expect(within(gris).getByText('gris froids, pour ombrer sans salir')).toBeTruthy();
    expect(within(gris).queryAllByRole('button')).toEqual([]);
    expect(gris.textContent).toContain('CG24');
  });

  it('met en italique l’approchant', () => {
    const { container } = render(App);
    const ligne = container.querySelector('[data-gamme="crafty"]')!;
    expect(ligne.classList.contains('italic')).toBe(true);
    expect(ligne.textContent!.replace(/\s+/g, ' ')).toContain('≈approchant 63 Cerulean Blue');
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
    await fireEvent.input(screen.getByRole('textbox'), { target: { value: 'yr015' } });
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
  const parCode = async (saisie: string) => {
    await fireEvent.click(feuille().getByRole('radio', { name: 'Code ou nom' }));
    await fireEvent.input(feuille().getByRole('textbox', { name: 'Numéro ou nom du feutre' }), {
      target: { value: saisie },
    });
  };
  const nom = () => feuille().getByRole('textbox', { name: 'Nom de la palette' });

  beforeEach(() => localStorage.clear());

  const parRoue = () => fireEvent.click(feuille().getByRole('radio', { name: 'Roue' }));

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

  it('ne propose pas l’onglet « Harmonie » à la modification', async () => {
    render(App);
    await creer('Ciel');
    await ouvrir();
    expect(feuille().queryByRole('radio', { name: 'Harmonie' })).toBeNull();
  });

  it('s’ouvre sur « Harmonie » à la création, sur la roue à la modification', async () => {
    render(App);
    const coche = (name: string) =>
      feuille().getByRole('radio', { name }).getAttribute('aria-checked');
    await fireEvent.click(bouton('Créer une palette'));
    expect(coche('Harmonie')).toBe('true');
    await parRoue();
    await choisirFeutre('Ohuhu B111 Pool Blue');
    await fireEvent.click(feuille().getByRole('button', { name: 'Sauvegarder' }));
    await tick();
    await ouvrir();
    expect(coche('Roue')).toBe('true');
  });

  it('montre à la roue la couleur de la page, sans accords', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parRoue();
    expect(options().getByRole('button', { name: /^Crafty Co 63 .*, approchant$/ })).toBeTruthy();
    expect(feuille().queryByRole('group', { name: 'Accent' })).toBeNull();
    expect(feuille().queryByRole('group', { name: 'Gris assorti' })).toBeNull();
  });

  it('ajoute un feutre par son numéro, gris compris', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parCode('CG4');
    await fireEvent.click(feuille().getByRole('button', { name: /^Decotime CG4, / }));
    expect(feuille().getByRole('button', { name: 'Retirer Decotime CG4' })).toBeTruthy();

    // la saisie reste quand on passe par la roue
    await fireEvent.click(feuille().getByRole('radio', { name: 'Roue' }));
    await fireEvent.click(
      feuille().getAllByRole('button', { name: 'Chercher un feutre par numéro ou nom' })[0],
    );
    expect(feuille().getByRole('textbox', { name: 'Numéro ou nom du feutre' })).toHaveProperty(
      'value',
      'CG4',
    );
  });

  it('refuse un septième feutre et permet d’en retirer un', async () => {
    render(App);
    await fireEvent.click(bouton('Créer une palette'));
    await parCode('b');
    const libres = () =>
      within(feuille().getByRole('list', { name: 'Feutres trouvés' })).getAllByRole('button', {
        pressed: false,
      });
    for (let i = 0; i < 6; i++) await fireEvent.click(libres()[0]);
    const compte = () => feuille().getByRole('status').textContent;
    expect(compte()).toContain('6 sur 6 feutres');
    await fireEvent.click(libres()[0]);
    expect(compte()).toContain('Palette pleine');
    await fireEvent.click(feuille().getAllByRole('button', { name: /^Retirer / })[0]);
    expect(compte()).toContain('5 sur 6 feutres');
  });

  it('retrouve la palette au rechargement et l’ouvre dans la feuille', async () => {
    const premiere = render(App);
    await creer('Ciel');
    premiere.unmount();

    render(App);
    await fireEvent.click(bouton('Palettes (1)'));
    await fireEvent.click(bouton('Ciel, 1 feutre, Ohuhu B111'));
    expect(feuille().getByRole('heading', { name: 'Modifier la palette' })).toBeTruthy();
    expect(nom()).toHaveProperty('value', 'Ciel');
    expect(feuille().getByRole('button', { name: 'Retirer Ohuhu B111' })).toBeTruthy();
  });

  it('renomme, et rend le nom par défaut à un nom vidé', async () => {
    render(App);
    await creer('Ciel');
    await ouvrir();
    await fireEvent.input(nom(), { target: { value: '  ' } });
    await fireEvent.click(feuille().getByRole('button', { name: 'Sauvegarder' }));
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
    await fireEvent.click(feuille().getByRole('button', { name: 'Sauvegarder' }));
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
    await fireEvent.input(screen.getByRole('textbox'), { target: { value: 'indian red' } });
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
