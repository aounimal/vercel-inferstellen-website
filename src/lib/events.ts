/*
  Window events shared between components.

  Kept in its own module (not in LoadingScreen) so that components which only
  need the name, such as HeroLetterStack, do not pull the preloader and its
  asset manifest into the build-time server bundle.
*/

/** Fired once the loader has finished and the hero may start. */
export const LOADED_EVENT = 'inferstellen:loaded';
