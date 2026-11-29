/** Una categoria del catàleg de videojocs. */
export type VideoGameCategory =
  | 'Acció'
  | 'Arcade'
  | 'Aventura'
  | 'Curses'
  | 'Esports'
  | 'Estratègia'
  | 'Plataformes'
  | 'Puzles'
  | 'RPG'
  | 'Simulació';

/** Les categories del catàleg de videojocs, en l'ordre en què es mostren. */
export const VIDEO_GAME_CATEGORIES: readonly VideoGameCategory[] = [
  'Acció',
  'Arcade',
  'Aventura',
  'Curses',
  'Esports',
  'Estratègia',
  'Plataformes',
  'Puzles',
  'RPG',
  'Simulació',
];

/** Comprova si un valor és una categoria del catàleg de videojocs. */
export function isVideoGameCategory(value: unknown): value is VideoGameCategory {
  return VIDEO_GAME_CATEGORIES.some((videoGameCategory) => videoGameCategory === value);
}
