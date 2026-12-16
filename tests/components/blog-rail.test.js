import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BlogRail from "../../components/blog/BlogRail";

describe("BlogRail", () => {
  it.each(["posts", "photos", "detail", "link"])("exposes only public destinations on %s", (variant) => {
    const html = renderToStaticMarkup(React.createElement(BlogRail, { variant }));
    const nav = html.match(/<nav [^>]*>(.*?)<\/nav>/s)[1];
    expect(nav.match(/href="[^"]+"/g)).toEqual(['href="/posts"', 'href="/about"', 'href="/photos"']);
    if (["posts", "photos"].includes(variant)) {
      expect(nav.match(/class="blog-rail__nav-icon"/g)).toHaveLength(3);
    }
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
  ])("marks the current section for %o", (props, section) => {
    const html = renderToStaticMarkup(React.createElement(BlogRail, props));
    if (section === "photos") {
      expect(decodeURIComponent(html)).toContain("/images/pencil/brou.webp");
      expect(html).toContain("<title>My little world</title>");
    } else {
      expect(html).toContain("/ MY LITTLE WORLD /");
    }
    const current = html.match(/<a [^>]*aria-current="page"[^>]*>/g);
    expect(current).toHaveLength(1);
    expect(current[0]).toContain('class="blog-rail__nav-link is-active"');
    expect(current[0]).toContain(`href="/${section}"`);
  });
});
