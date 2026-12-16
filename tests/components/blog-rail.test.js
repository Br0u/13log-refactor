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

  it.each([
    ["posts", "/images/pencil/brou.webp"],
    ["photos", "/images/pencil/brou.webp"],
    ["detail", "/logo-avatar-transparent.png"],
    ["link", "/logo-avatar-transparent.png"],
  ])("uses the appropriate portrait on the %s rail", (variant, asset) => {
    const html = renderToStaticMarkup(React.createElement(BlogRail, { variant }));
    const logo = html.match(/<img [^>]*class="blog-rail__brand-logo"[^>]*>/)[0];
    expect(decodeURIComponent(logo)).toContain(asset);
    expect(logo).toContain('alt=""');
    expect(logo).toContain('aria-hidden="true"');
  });

  it.each(["posts", "photos"])("pairs the handwritten wordmark with the original 13log home link on %s", (variant) => {
    const html = renderToStaticMarkup(React.createElement(BlogRail, { variant }));
    const home = html.match(/<a [^>]*aria-label="13log home"[^>]*>.*?<\/a>/s)[0];
    expect(home).toContain('href="/"');
    expect(home).toContain("<title>My little world</title>");
    expect(home).toContain('class="blog-rail__brand-mark">13log</span>');
    expect(home).not.toContain("/ MY LITTLE WORLD /");
  });

  it.each([
    [{ variant: "detail" }, "posts"],
    [{ variant: "detail", section: "photos" }, "photos"],
    [{ variant: "link" }, "link"],
    [{ variant: "link", section: "playzone" }, "playzone"],
  ])("marks the current section for %o", (props, section) => {
    const html = renderToStaticMarkup(React.createElement(BlogRail, props));
    expect(html).not.toContain("/images/pencil/");
    expect(html).toContain("/ MY LITTLE WORLD /");
    const current = html.match(/<a [^>]*aria-current="page"[^>]*>/g);
    expect(current).toHaveLength(1);
    expect(current[0]).toContain('class="blog-rail__nav-link is-active"');
    expect(current[0]).toContain(`href="/${section}"`);
  });
});
