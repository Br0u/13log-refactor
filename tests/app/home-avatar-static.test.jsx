// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import React from "react";
import sharp from "sharp";
import { afterEach, expect, it, vi } from "vitest";
import HomeAvatar from "../../app/components/HomeAvatar";

vi.mock("../../public/images/home/black-cat-pencil.webp", () => ({
  default: { src: "/images/home/black-cat-pencil.webp" },
}));

afterEach(cleanup);

it("renders one inline cat and keeps the books visible when it leaves", () => {
  const { getByRole } = render(<HomeAvatar />);
  const avatar = getByRole("button", { name: "叫小猫出门" });
  expect(avatar.matches("[data-cat-home]")).toBe(true);
  expect(avatar.querySelectorAll("svg[aria-hidden=true] > .avatar-cat")).toHaveLength(1);
  expect(avatar.querySelector(".avatar-cat .avatar-head .avatar-pupils")).toBeTruthy();
  expect(avatar.querySelector(".avatar-cat .avatar-tail")).toBeTruthy();
  expect(avatar.querySelector("svg > .avatar-books")).toBeTruthy();
  expect(avatar.querySelector("#cat-gaze .avatar-eyes")).toBeTruthy();
  expect(avatar.querySelectorAll("image")).toHaveLength(1);
  expect(avatar.querySelector(".avatar-tail .avatar-tail-tip")).toBeTruthy();
});

it("waits for the pencil drawing before revealing the cat's facial features", () => {
  const { container } = render(<HomeAvatar />);
  const cat = container.querySelector(".avatar-cat");
  expect(cat.getAttribute("visibility")).toBe("hidden");
  fireEvent.load(container.querySelector("#cat-pencil"));
  expect(cat.getAttribute("visibility")).toBe("visible");
});

it("keeps each pencil layer inside the transparent 2x sheet", async () => {
  const { container } = render(<HomeAvatar />);
  const sheet = container.querySelector("#cat-pencil");
  const width = Number(sheet.getAttribute("width"));
  const height = Number(sheet.getAttribute("height"));
  const metadata = await sharp("public/images/home/black-cat-pencil.webp").metadata();
  expect(metadata).toMatchObject({ width: width * 2, height: height * 2, hasAlpha: true });
  const layers = container.querySelectorAll('svg > use[href="#cat-pencil"]');
  expect(layers.length).toBeGreaterThan(0);
  for (const layer of layers) {
    const crop = layer.parentElement;
    expect(Number(crop.getAttribute("width")) - Number(layer.getAttribute("x"))).toBeLessThanOrEqual(width);
    expect(Number(crop.getAttribute("height")) - Number(layer.getAttribute("y"))).toBeLessThanOrEqual(height);
  }
});

it("summons the existing companion once per click", () => {
  const { getByRole } = render(<HomeAvatar />);
  const summoned = vi.fn();
  window.addEventListener("pixel-cat:summon", summoned);
  fireEvent.click(getByRole("button"));
  window.removeEventListener("pixel-cat:summon", summoned);
  expect(summoned).toHaveBeenCalledOnce();
});
