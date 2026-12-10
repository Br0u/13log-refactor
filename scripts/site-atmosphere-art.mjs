const lake = "R0001940.jpg";
const shore = "R0001868.jpg";
const forest = "R0001505.JPG";
const stone = "R0001877.jpg";
const creek = "R0001666.jpg";
const branch = "R0001375.jpg";
const snow = "R0001732.JPG";

// Source photographs are in the April album, public/images/gallery/gal01.
// Crop positions indicate the fraction of the spare width and height to trim.
export const artwork = {
  home: { source: lake, wide: [.50, .35], strength: .42, wash: [.49, .79] },
  posts: { source: shore, wide: [.50, .31], strength: .30, wash: [.71, .73] },
  about: { source: forest, wide: [.50, .63], strength: .38, wash: [.65, .65], colors: ["#ebede7", "#202723"] },
  links: { source: stone, wide: [.49, .50], strength: .41, wash: [.63, .66] },
  playzone: { source: branch, wide: [.50, .45], strength: .50, wash: [.64, .59] },
  photos: { source: creek, wide: [.28, .41], tall: [.34, .50], strength: .38, wash: [.57, .58] },
  paper: { source: snow, wide: [.49, .43], strength: .42, wash: [.78, .83], colors: ["#f4eee0", "#171611"] },
  rail: { source: shore, wide: [.51, .36], strength: .44, wash: [.66, .63] },
  scroll: { source: forest, strength: .36, wash: [.82, .76], colors: ["#f6f5ef", "#303b34"] },
};

export const avatarSources = ["avatar-cats-ink-v2.png", "avatar-cats-ink-night-v2.png"];
