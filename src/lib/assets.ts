/*
  Asset paths
  -----------
  Single source of truth for every file under `public/assets/`.
  Components import from here instead of hard-coding URLs, so moving a
  file only ever touches this module.

  Layout of public/assets/:
    brand/              logo, favicon, loader logo layers
    brand/hero/         INFERSTELLEN letter PNGs + ray glyphs (homepage hero)
    icons/              social icons
    logos/clients/      client / partner logos
    images/             page media (banners, backgrounds, placeholders)
    gallery/projects/   project gallery images
    gallery/services/   service gallery images
    videos/projects/    project video files
    videos/services/    service video files
*/

export const ASSET_ROOT = '/assets';

export const asset = (path: string): string => `${ASSET_ROOT}/${path}`;

export const BRAND = {
  logo:             asset('brand/inferstellen-logo.png'),
  icon:             asset('brand/icon.png'),
  loadingLogoBase:  asset('brand/inferstellen-loading-logo-i.png'),
  loadingLogoPulse: asset('brand/inferstellen-loading-logo-o.png'),
} as const;

/** Hero letter PNG, e.g. heroLetter('1-i') → /assets/brand/hero/inferstellen-1-i.png */
export const heroLetter = (slug: string): string =>
  asset(`brand/hero/inferstellen-${slug}.png`);

/** Ray glyphs attached to letters 9 and 10 of the hero. */
export const HERO_RAYS = [
  asset('brand/hero/inferstellen-ray-1.png'),
  asset('brand/hero/inferstellen-ray-2.png'),
] as const;
