// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import HomeAvatar from "../../app/components/HomeAvatar";

afterEach(cleanup);

it("renders one inline cat and keeps the books visible when it leaves", () => {
  const { getByRole } = render(<HomeAvatar />);
  const avatar = getByRole("button", { name: "叫小猫出门" });
  expect(avatar.matches("[data-cat-home]")).toBe(true);
  expect(avatar.querySelectorAll("svg[aria-hidden=true] > .avatar-cat")).toHaveLength(1);
  expect(avatar.querySelector(".avatar-cat .avatar-head .avatar-eyes .avatar-pupils")).toBeTruthy();
  expect(avatar.querySelector(".avatar-cat .avatar-tail")).toBeTruthy();
  expect(avatar.querySelector("svg > .avatar-books")).toBeTruthy();
  expect(avatar.querySelector("img, image")).toBeNull();
});

it("summons the existing companion once per click", () => {
  const { getByRole } = render(<HomeAvatar />);
  const summoned = vi.fn();
  window.addEventListener("pixel-cat:summon", summoned);
  fireEvent.click(getByRole("button"));
  window.removeEventListener("pixel-cat:summon", summoned);
  expect(summoned).toHaveBeenCalledOnce();
});
