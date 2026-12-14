// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PostsFilter from "../../components/blog/PostsFilter";

afterEach(cleanup);

const tags = [
  { tag: "A&B", count: 1 },
  { tag: "周记", count: 8 },
  { tag: "摄影", count: 3 },
  { tag: "日记", count: 5 },
  { tag: "随想", count: 4 },
];

describe("PostsFilter", () => {
  it("keeps popular topics in reach and exposes the rest through a reversible disclosure", () => {
    render(<PostsFilter tags={tags} activeTag={null} />);
    const toggle = screen.getByRole("button", { name: "更多" });
    const extra = document.getElementById(toggle.getAttribute("aria-controls"));
    expect(screen.getByText("/全部").getAttribute("aria-current")).toBe("page");
    expect(extra.textContent).toBe("/A&B/摄影");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "收起" }).getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("promotes a selected uncommon tag and keeps each link unique and encoded", () => {
    render(<PostsFilter tags={tags} activeTag="A&B" />);
    const active = screen.getByText("/A&B");
    expect(active.closest("#extra-post-tags")).toBeNull();
    expect(active.getAttribute("href")).toBe("/posts?tag=A%26B");
    expect(active.getAttribute("aria-current")).toBe("page");
    expect(screen.getAllByRole("link")).toHaveLength(tags.length + 1);
  });

  it("does not show an empty toggle for a short list", () => {
    render(<PostsFilter tags={tags.slice(0, 3)} activeTag={null} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
