// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import App from './App.svelte';
import { couleurDuFeutre, COULEURS } from '$lib/couleur/catalogue';
import { composer, libelle } from '$lib/couleur/fiche';

const region = (name: string) => within(screen.getByRole('region', { name }));
const titreFiche = () => region('Couleur choisie').getByRole('heading', { level: 2 }).textContent;

describe('application', () => {
  it('part de Ohuhu B111, en opposée, recherche vide', () => {
    render(App);
    expect(titreFiche()).toBe('Steel Blue');
    expect(screen.getByRole('radio', { name: 'Opposée' }).getAttribute('aria-checked')).toBe(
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
    await fireEvent.click(screen.getByRole('radio', { name: 'Triade' }));
    expect(screen.getByRole('group', { name: 'Triade, deuxième couleur' })).toBeTruthy();
    expect(screen.queryByRole('group', { name: 'Opposée' })).toBeNull();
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
    await fireEvent.click(screen.getByRole('radio', { name: 'Analogues' }));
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
    expect(ligne.textContent!.replace(/\s+/g, ' ')).toContain('approchant 63 Cerulean Blue');
  });
});
