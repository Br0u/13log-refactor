import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BlogRail from "../../components/blog/BlogRail";

describe("BlogRail", () => {
  it("maps each rail item to its section", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "components/blog/BlogRail.jsx"), "utf8");

    expect(source).toContain('{ href: "/posts/", label: "/ POSTS", section: "posts" }');
    expect(source).toContain('{ href: "/link/", label: "/ LINK", section: "link" }');
    expect(source).toContain('{ href: "/playzone/", label: "/ PLAYZONE", section: "playzone" }');
    expect(source).toContain('{ href: "/photos/", label: "/ PHOTOS", section: "photos" }');
  });

  it("renders the avatar image in the rail brand", () => {
    const source = fs.readFileSync(path.join(process.cwd(), "components/blog/BlogRail.jsx"), "utf8");

    expect(source).toContain('className="blog-rail__brand-logo"');
    expect(source).toContain('src="/logo-avatar-transparent.png"');
    expect(source).toContain('alt="" aria-hidden="true"');
  });

  it.each([
    [{ variant: "detail" }, "posts"],
    [{ variant: "detail", section: "photos" }, "photos"],
    [{ variant: "link", section: "playzone" }, "playzone"],
  ])("marks the current section for %o", (props, section) => {
    const html = renderToStaticMarkup(React.createElement(BlogRail, props));
    const current = html.match(/<a [^>]*aria-current="page"[^>]*>/g);
    expect(current).toHaveLength(1);
    expect(current[0]).toContain('class="blog-rail__nav-link is-active"');
    expect(current[0]).toContain(`href="/${section}"`);
  });
});
