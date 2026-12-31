import { NEUTRE } from './constantes';
import { mesurer } from './mesure';
import type { EntreeCatalogue, Feutre, Gamme, Temperature } from './types';

export function lireFeutre(gamme: Gamme, { code, hex, name }: EntreeCatalogue): Feutre {
  const mesure = mesurer(hex);
  const prefixe = /^[A-Z]+/.exec(code)?.[0] ?? '';
  const temperature: Temperature | null =
    prefixe === 'WG' ? 'chaud' : prefixe === 'CG' ? 'froid' : null;
  const seuil = mesure.L > NEUTRE.clartePastel ? NEUTRE.saturationPastel : NEUTRE.saturation;
  const neutre =
    temperature !== null ||
    NEUTRE.codes.includes(code) ||
    NEUTRE.prefixes.includes(prefixe) ||
    // chez Ohuhu, BG signifie bleu-vert
    (prefixe === 'BG' && gamme !== 'ohuhu') ||
    mesure.C < seuil;
  return {
    ...mesure,
    id: `${gamme}:${code}`,
    gamme,
    code,
    hex,
    nom: name ?? '',
    temperature,
    neutre,
  };
}
