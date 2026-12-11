export const atmosphereDirectory = "/media/living-ascii/site";

export const atmosphereBreakpoints = {
  home: 960,
  posts: 960,
  about: 600,
  links: 960,
  playzone: 960,
  photos: 960,
  paper: 720,
  rail: 960,
  scroll: null,
};

export function atmosphereAssetName(scene, { dark, mobile }) {
  return `${scene}-${mobile ? "mobile-" : ""}${dark ? "night" : "day"}.mp4`;
}
