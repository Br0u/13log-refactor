const lake = "R0001940.jpg";
const shore = "R0001868.jpg";
const forest = "R0001505.JPG";
const stone = "R0001877.jpg";
const creek = "R0001666.jpg";
const branch = "R0001375.jpg";
const snow = "R0001732.JPG";

// Ellipses around crowns and branch tips in the original photograph (x, y, rx, ry).
// Travel is in pixels at 800 px across the full photograph.
const lakePines = { pigment: "silhouette", travel: 1.6, crowns: [
  [.35, .535, .050, .015], [.925, .530, .031, .020],
] };
const autumnTrees = { pigment: "amber", travel: 2.5, crowns: [
  [.49, .459, .094, .033], [.17, .381, .16, .028], [.85, .389, .16, .034],
] };
const cedar = { pigment: "needle", travel: 4.6, crowns: [
  [.13, .653, .15, .129], [.15, .426, .11, .048],
  [.66, .481, .21, .102], [.78, .262, .12, .097], [.58, .110, .19, .092],
] };
const pathTrees = { pigment: "needle", travel: 3.1, crowns: [
  [.35, .126, .25, .084], [.16, .233, .15, .074],
  [.67, .239, .12, .071], [.86, .230, .13, .068],
] };
const winterPines = { pigment: "silhouette", travel: 1.8, crowns: [
  [.13, .490, .13, .032], [.51, .450, .10, .030], [.64, .426, .065, .030], [.88, .410, .11, .025],
] };

// Source photographs are in the April album, public/images/gallery/gal01.
// Crop positions indicate the fraction of the spare width and height to trim.
export const artwork = {
  home: { source: lake, material: "lake", foliage: lakePines, wide: [.50, .35] },
  posts: { source: shore, material: "shore", foliage: autumnTrees, wide: [.50, .31], strength: .32, wash: [.71, .76] },
  about: { source: forest, material: "stream", foliage: cedar, wide: [.50, .63], strength: .56, wash: [.64, .68], colors: ["#eceee7", "#19251f"] },
  links: { source: stone, material: "quartz", wide: [.49, .50], strength: .40, wash: [.67, .73] },
  playzone: { source: branch, material: "moss", wide: [.50, .45], strength: .64, wash: [.57, .65] },
  photos: { source: creek, material: "thaw", foliage: pathTrees, wide: [.28, .41], tall: [.34, .50], strength: .33, wash: [.69, .76] },
  paper: { source: snow, material: "cloud", foliage: winterPines, wide: [.49, .43], strength: .30, wash: [.78, .84], colors: ["#f4eee0", "#171c20"] },
  rail: { source: shore, material: "shore", foliage: autumnTrees, wide: [.51, .36], strength: .46, wash: [.66, .69] },
  scroll: { source: forest, material: "stream", foliage: cedar, strength: .39, wash: [.80, .79], colors: ["#f6f5ef", "#28362f"] },
};

export const avatarSources = ["avatar-cats-ink-v2.png", "avatar-cats-ink-night-v2.png"];
