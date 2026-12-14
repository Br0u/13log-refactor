import fs from "node:fs";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

vi.mock("../../public/images/home/avatar-cats-ascii-day.webp", () => ({
  default: { src: "/_next/static/media/avatar-cats-ascii-day.1234.webp", width: 660, height: 660 },
}));
vi.mock("../../public/images/home/avatar-cats-ascii-night.webp", () => ({
  default: { src: "/_next/static/media/avatar-cats-ascii-night.5678.webp", width: 660, height: 660 },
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
  expect(link.href).toContain("avatar-cats-ascii-" + expected);
  if (dense) expect(link.href).toMatch(/^\/_next\/static\/media\//);
  else expect(link.href).toContain("&w=384&");
});

it("uses the same density breakpoint for preloading and rendering", () => {
  expect(fs.readFileSync("app/papermod-custom.css", "utf8")).toContain("@media " + largeAvatarQuery);
});
