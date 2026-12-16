import fs from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

vi.mock("../../public/images/home/avatar-cats-pencil-day.webp", () => ({
  default: { src: "/_next/static/media/avatar-cats-pencil-day.1234.webp", width: 720, height: 720 },
}));
vi.mock("../../public/images/home/avatar-cats-pencil-night.webp", () => ({
  default: { src: "/_next/static/media/avatar-cats-pencil-night.5678.webp", width: 720, height: 720 },
}));

import { avatarPreload, largeAvatarQuery } from "../../app/components/home-avatar-assets";

it.each([
  [null, false, false, "day"],
  [null, true, true, "night"],
  ["light", true, true, "day"],
  ["dark", false, false, "night"],
])("preloads one avatar for preference %s, dark system %s, dense screen %s", (preference, dark, dense, expected) => {
  const appendChild = vi.fn();
  runInNewContext(decodeURIComponent(avatarPreload.split(",")[1]), {
    location: { pathname: "/" },
    localStorage: { getItem: () => preference },
    matchMedia: query => ({ matches: query === largeAvatarQuery ? dense : dark }),
    document: { createElement: () => ({}), head: { appendChild } },
  });
  expect(appendChild).toHaveBeenCalledOnce();
  const [link] = appendChild.mock.calls[0];
  expect(link).toMatchObject({ rel: "preload", as: "image", fetchPriority: "high" });
  expect(link.href).toContain("avatar-cats-pencil-" + expected);
  if (dense) expect(link.href).toMatch(/^\/_next\/static\/media\//);
  else expect(link.href).toContain("&w=384&");
});

it("uses the same density breakpoint for preloading and rendering", () => {
  expect(fs.readFileSync("app/papermod-custom.css", "utf8")).toContain("@media " + largeAvatarQuery);
});
