import codexHeroArchive from './images/codex_hero_archive_1797141550097.jpg';
import plateCurioCabinet from './images/plate_curio_cabinet_1797141550382.jpg';
import plateMindPalace from './images/plate_mind_palace_1797141549766.jpg';
import plateSpeciesAtlas from './images/plate_species_atlas_1797141550813.jpg';

const IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/codex_hero_archive_1797141550097.jpg': codexHeroArchive,
  '/src/assets/images/plate_curio_cabinet_1797141550382.jpg': plateCurioCabinet,
  '/src/assets/images/plate_mind_palace_1797141549766.jpg': plateMindPalace,
  '/src/assets/images/plate_species_atlas_1797141550813.jpg': plateSpeciesAtlas,
};

export { codexHeroArchive };

export function resolveCodexImage(path?: string): string | undefined {
  if (!path) return undefined;
  return IMAGE_MAP[path] ?? path;
}
