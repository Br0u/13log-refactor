import { afterEach, expect, it, vi } from "vitest";
import { makeLandscapeBrush } from "../../scripts/site-atmosphere-brush.mjs";

afterEach(() => vi.unstubAllGlobals());

it("bends the photographed leaf tips, leaves the trunk fixed and returns to the same pose", () => {
  vi.stubGlobal("ImageData", class {
    constructor(width, height) {
      this.width = width;
      this.height = height;
      this.data = new Uint8ClampedArray(width * height * 4);
    }
  });
  const photo = new ImageData(120, 70);
  for (let y = 0; y < photo.height; y++) {
    for (let x = 0; x < photo.width; x++) {
      let color = [198, 191, 180];
      if (x >= 40 && x < 47) color = [82, 62, 48];
      if (x >= 57 && x < 79 && y >= 22 && y < 36) color = [32, 109, 53];
      photo.data.set([...color, 255], (y * photo.width + x) * 4);
    }
  }
  const render = makeLandscapeBrush({
    photo, anchor: photo, scene: "about", dark: false,
    crop: { x: .4, y: .2, width: .2, height: .22 },
    art: { material: "stream", strength: .5, wash: [.4, .6],
      foliage: { pigment: "needle", travel: 4.6, crowns: [[.51, .29, .07, .07]] } },
  });
  // With an identical ASCII input for every frame, only geometric motion can
  // move the silhouette. Sample out of order to check for accumulated drift.
  const rest = render(photo, 0).data.slice();
  const bent = render(photo, .8).data.slice();
  const at = (x, y) => (y * photo.width + x) * 4;
  expect(Math.abs(bent[at(57, 28)] - rest[at(57, 28)])).toBeGreaterThan(12);
  for (let y = 0; y < photo.height; y++) {
    expect(bent.slice(at(38, y), at(49, y))).toEqual(rest.slice(at(38, y), at(49, y)));
  }
  render(photo, .3);
  expect(render(photo, .8).data).toEqual(bent);
  expect(render(photo, 1).data).toEqual(rest);
});
