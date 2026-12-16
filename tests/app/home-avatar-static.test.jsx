// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import HomeAvatar from "../../app/components/HomeAvatar";

vi.mock("../../public/images/home/avatar-cats-pencil-hover.webp", () => ({
  default: { src: "/hover.webp" },
}));

afterEach(() => {
  cleanup();
  document.body.classList.remove("dark");
  vi.unstubAllGlobals();
});

it("renders one accessible summon button without duplicate images", () => {
  const { container } = render(<HomeAvatar />);
  const avatar = container.querySelector(".profile-avatar");

  expect(avatar?.tagName).toBe("BUTTON");
  expect(avatar?.getAttribute("aria-label")).toBe("叫小猫出门");
  expect(container.querySelectorAll("img")).toHaveLength(0);
  const summoned = vi.fn();
  window.addEventListener("pixel-cat:summon", summoned);
  fireEvent.click(avatar);
  expect(summoned).toHaveBeenCalledTimes(1);
  window.removeEventListener("pixel-cat:summon", summoned);
});

it("loads the curious pose only on daytime interaction and waits for decoding", async () => {
  let finish;
  const decode = vi.fn(() => new Promise(resolve => { finish = resolve; }));
  vi.stubGlobal("Image", class { decode = decode; });
  const { getByRole } = render(<HomeAvatar />);
  const button = getByRole("button");
  expect(decode).not.toHaveBeenCalled();
  document.body.classList.add("dark");
  fireEvent.pointerOver(button);
  expect(decode).not.toHaveBeenCalled();
  document.body.classList.remove("dark");
  fireEvent.pointerOver(button);
  expect(decode).toHaveBeenCalledOnce();
  expect(button.style.getPropertyValue("--avatar-hover")).toBe("");
  await act(async () => finish());
  expect(button.style.getPropertyValue("--avatar-hover")).toContain("/hover.webp");
  fireEvent.pointerOver(button);
  expect(decode).toHaveBeenCalledOnce();
});
