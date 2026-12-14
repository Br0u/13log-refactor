// @vitest-environment jsdom
import React from "react";
import { cleanup, render } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import SiteFonts from "../../app/components/SiteFonts";

const route = vi.hoisted(() => ({ path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.path }));

afterEach(cleanup);

it("keeps font CSS out of the initial render and only loads fonts used by the route", () => {
  const fonts = { mono: "/mono", serif: "/serif", caption: "/caption", calligraphy: "/calligraphy" };
  const view = () => <SiteFonts fonts={fonts} />;
  const sheets = () => [...document.querySelectorAll('link[rel="stylesheet"]')].map(link => link.getAttribute("href"));
  expect(renderToStaticMarkup(view())).toBe("");
  const { rerender } = render(view());
  expect(sheets()).toEqual(["/mono", "/calligraphy"]);
  route.path = "/posts/entry";
  rerender(view());
  expect(sheets()).toEqual(["/mono", "/serif", "/caption"]);
  route.path = "/photos";
  rerender(view());
  expect(sheets()).toEqual(["/mono", "/serif"]);
});
