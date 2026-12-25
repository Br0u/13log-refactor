import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { mediaBlockContaining } from "../helpers/css-rules";

describe("mobile surface styles", () => {
  it("clips the skip link until keyboard focus even when the browser shows offscreen content", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");

    expect(stylesheet).toMatch(/\.skip-link\s*\{[^}]*clip-path:\s*inset\(50%\);/);
    expect(stylesheet).toMatch(/\.skip-link:focus-visible\s*\{[^}]*clip-path:\s*none;/);
  });

  it("blends every mobile scene into the page behind both toolbars in both themes", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/site-atmosphere.css"), "utf8");
    const mobile = mediaBlockContaining(stylesheet, "max-width:\\s*960px", "--atmosphere-edge");

    expect(mobile).toMatch(/html:has\(\.site-atmosphere\)\s*\{[^}]*--atmosphere-edge:\s*var\(--edge-day,/);
    expect(mobile).toMatch(/html:has\(\.site-atmosphere\):has\(body.dark\)\s*\{[^}]*--atmosphere-edge:\s*var\(--edge-night,/);
    expect(mobile).toMatch(/html:has\(\.site-atmosphere\),\s*body\.list:has\(\.site-atmosphere[^)]*\),\s*\.site-atmosphere\s*\{[^}]*background-color:\s*var\(--atmosphere-edge\)/);
    expect(mobile).toMatch(/^\s*\.site-atmosphere\s*\{[^}]*mask-image:\s*linear-gradient\(transparent,[^;]+transparent\)/m);
  });

  it("keeps the mobile return arrow in the margin and the footer clear of fixed navigation", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");
    const mobile = mediaBlockContaining(stylesheet, "max-width:\\s*960px", ".top-link__label");

    expect(mobile).toMatch(/^\s*\.top-link__label\s*\{\s*display:\s*none;/m);
    expect(mobile).toMatch(/^\s*\.top-link svg\s*\{\s*display:\s*block;/m);
    expect(mobile).toMatch(/\.list \.top-link\s*\{[^}]*bottom:\s*var\(--mobile-nav-space,/);
    expect(mobile).toMatch(/\.footer\s*\{[^}]*padding-bottom:[^;]*var\(--mobile-nav-space\)/);
  });

  it("keeps shading inside the floating menu and only pins it for keyboard focus", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");
    const layoutSource = fs.readFileSync(path.join(process.cwd(), "app/layout.js"), "utf8");

    const menus = stylesheet.matchAll(/#menu\s*\{[^}]*position:\s*fixed;[^}]*box-shadow:\s*([^;]+);/g);
    for (const [, shadow] of menus) {
      expect(shadow).toMatch(/^inset [^,]*rgba\([^)]+\)$/);
    }
    expect(stylesheet).not.toContain(".mobile-nav-scrim");
    expect(stylesheet).toMatch(/#menu\[data-mobile-nav-state="hidden"\]:not\(:has\(:focus-visible\)\)\s*\{[^}]*opacity:\s*0;[^}]*transform:\s*translate3d\([^}]*pointer-events:\s*none;/s);
    expect(stylesheet).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*#menu\s*\{[^}]*transition:\s*none/);
    expect(layoutSource).toContain('viewportFit: "cover"');
  });

  it("restores page-specific ink backgrounds after the mobile body reset", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");
    const resetIndex = stylesheet.indexOf("html,\n  body {\n    overflow-x: hidden;\n    background: var(--theme);");
    const mobileBackgroundIndex = stylesheet.indexOf("@media (max-width: 960px)", stylesheet.indexOf("/* Mobile surface polish */"));
    const homeMobile = mediaBlockContaining(
      stylesheet,
      "max-width:\\s*960px",
      "body.list:has(.profile--atmosphere)",
    );

    expect(resetIndex).toBeGreaterThan(-1);
    expect(mobileBackgroundIndex).toBeGreaterThan(resetIndex);
    expect(stylesheet).toMatch(/body\.list:has\(\.profile--atmosphere\)\s*\{[^}]*home-ink-landscape\.png[^}]*fixed,/s);
    expect(homeMobile).toMatch(/body\.list:has\(\.profile--atmosphere\)\s*\{[^}]*home-mobile-ink-bg\.png[^}]*no-repeat,/s);
    expect(homeMobile).toMatch(/body\.dark\.list:has\(\.profile--atmosphere\)\s*\{[^}]*home-night-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/body:has\(\.blog-layout--posts-index\),\s*body:has\(\.blog-layout--post-detail\)\s*\{[^}]*posts-ink-bg\.png[^}]*fixed,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--posts-index\),\s*body:has\(\.blog-layout--post-detail\)\s*\{[^}]*posts-mobile-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body\.dark:has\(\.blog-layout--posts-index\),\s*body\.dark:has\(\.blog-layout--post-detail\)\s*\{[^}]*posts-mobile-night-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--link-index:not\(\.playzone-layout\)\)\s*\{[^}]*link-mobile-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body\.dark:has\(\.blog-layout--link-index:not\(\.playzone-layout\)\)\s*\{[^}]*link-mobile-night-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.playzone-layout\)\s*\{[^}]*playzone-mobile-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body\.dark:has\(\.playzone-layout\)\s*\{[^}]*playzone-mobile-night-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--photos-index\),\s*body:has\(\.blog-layout--photo-album\)\s*\{[^}]*photos-mobile-ink-bg\.png[^}]*no-repeat,/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body\.dark:has\(\.blog-layout--photos-index\),\s*body\.dark:has\(\.blog-layout--photo-album\)\s*\{[^}]*photos-mobile-night-ink-bg\.png[^}]*no-repeat,/s);
  });

  it("tightens the home hero controls for narrow screens", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");

    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*\.profile-avatar\s*\{[^}]*width:\s*min\(16\.8rem,\s*72vw\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*768px\)\s*\{\s*\.profile-avatar\s*\{[^}]*transform:\s*scale\(0\.85\);[^}]*transform-origin:\s*center bottom;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*\.profile\s+\.buttons\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
  });

  it("uses mobile depth artwork, masks, and restrained parallax offsets", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");
    const depthMobile = mediaBlockContaining(
      stylesheet,
      "max-width:\\s*960px",
      ".home-depth-background",
    );
    const darkDepthMobile = mediaBlockContaining(
      stylesheet,
      "max-width:\\s*960px",
      "body.dark.list:has(.profile--atmosphere) .home-depth-background",
    );

    expect(depthMobile).toMatch(/\.home-depth-background\s*\{[^}]*--home-depth-layer-scale:\s*1\.035;[^}]*--home-depth-middle-mask:\s*linear-gradient\(to bottom, transparent 24%, rgba\(0,0,0,0?\.34\) 48%, #000 72%\);[^}]*--home-depth-front-mask:\s*radial-gradient\(ellipse 58% 74% at 0% 72%, #000 34%, transparent 74%\),\s*radial-gradient\(ellipse 56% 72% at 100% 74%, #000 32%, transparent 72%\),\s*linear-gradient\(to top, #000 0%, transparent 27%\);/s);
    expect(depthMobile).toMatch(/\.home-depth-background__layer\s*\{[^}]*inset:\s*-3vmax;[^}]*background-image:\s*url\("\/images\/backgrounds\/home-mobile-ink-bg\.webp"\);[^}]*background-image:\s*image-set\(url\("\/images\/backgrounds\/home-mobile-ink-bg\.webp"\) type\("image\/webp"\), url\("\/images\/backgrounds\/home-mobile-ink-bg\.png"\) type\("image\/png"\)\);[^}]*center top/s);
    expect(depthMobile).toMatch(/\.home-depth-background__layer--middle\s*\{[^}]*\* 5px[^}]*\* 4px[^}]*scale\(var\(--home-depth-layer-scale\)\)/s);
    expect(depthMobile).toMatch(/\.home-depth-background__layer--front\s*\{[^}]*\* 8px[^}]*\* 6px[^}]*scale\(var\(--home-depth-layer-scale\)\)/s);
    expect(depthMobile).toMatch(/\.home-depth-background\s*\{[^}]*transparent 27%/s);
    expect(darkDepthMobile).toMatch(/body\.dark\.list:has\(\.profile--atmosphere\) \.home-depth-background\s*\{[^}]*--home-depth-middle-mask:\s*linear-gradient\(to bottom, transparent 26%, rgba\(0,0,0,0?\.38\) 50%, #000 74%\);[^}]*--home-depth-front-mask:\s*radial-gradient\(ellipse 60% 76% at 0% 73%, #000 36%, transparent 75%\),\s*radial-gradient\(ellipse 58% 74% at 100% 75%, #000 34%, transparent 73%\),\s*linear-gradient\(to top, #000 0%, transparent 29%\);/s);
    expect(darkDepthMobile).toMatch(/body\.dark\.list:has\(\.profile--atmosphere\) \.home-depth-background__layer\s*\{[^}]*background-image:\s*url\("\/images\/backgrounds\/home-night-ink-bg\.webp"\);[^}]*background-image:\s*image-set\(url\("\/images\/backgrounds\/home-night-ink-bg\.webp"\) type\("image\/webp"\), url\("\/images\/backgrounds\/home-night-ink-bg\.png"\) type\("image\/png"\)\);[^}]*center top/s);
  });

  it("keeps shared content cards and long-form articles inside the mobile viewport", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");

    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*\.main:has\(\.blog-layout\)\s*\{[^}]*max-width:\s*min\(100%,\s*calc\(100vw\s*-\s*1\.25rem\)\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*\.posts-masonry--posts-list\s+\.post-preview-card--post,[\s\S]*\.link-essay-entry\s*\{[^}]*box-shadow:\s*var\(--frame-shadow\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*\.photo-album-card__title\s*\{[^}]*width:\s*min\(100%,\s*16rem\);[^}]*min-height:\s*0;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*\.post-single\s+\.post-content\s*\{[^}]*font-size:\s*1\.06rem;[^}]*line-height:\s*1\.82;/s);
  });

  it("uses the posts night mobile artwork and glass treatment on narrow dark posts pages", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");

    expect(fs.existsSync(path.join(process.cwd(), "public/images/backgrounds/posts-mobile-rail-bg.png"))).toBe(true);
    expect(fs.existsSync(path.join(process.cwd(), "public/images/backgrounds/posts-mobile-night-rail-bg.png"))).toBe(true);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+#menu\s*\{[^}]*position:\s*fixed;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+#menu\s+\.site-nav-icon\s*\{[^}]*display:\s*block;/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail__nav\s*\{[^}]*display:\s*none;/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail\s*\{[^}]*grid-template-columns:\s*minmax\(10\.4rem,\s*0\.82fr\)\s+minmax\(0,\s*1\.18fr\);[^}]*posts-mobile-night-rail-bg\.png[^}]*center\s*\/\s*106%\s+106%\s+no-repeat,/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail__brand\s*\{[^}]*min-height:\s*0;[^}]*border:\s*none;/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail__brand-home\s*\{[^}]*width:\s*100%;[^}]*min-height:\s*0;/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail__section--intro\s*\{[^}]*position:\s*relative;[^}]*min-width:\s*0;[^}]*width:\s*100%;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*540px\)\s*\{[\s\S]*body:has\(\.blog-layout--posts-index\)\s+\.blog-rail,[\s\S]*body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail\s*\{[^}]*grid-template-columns:\s*1fr;[^}]*min-height:\s*0;/s);
    expect(stylesheet).toMatch(/\.posts-filter__toggle\[aria-expanded="false"\] \+ \.posts-filter__extra\s*\{[^}]*display:\s*none;/);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail__intro-text\s*\{[^}]*font-size:\s*clamp\(0\.78rem,\s*1\.8vw,\s*0\.94rem\);[^}]*overflow-wrap:\s*anywhere;/s);
    expect(stylesheet).toMatch(/body\.dark:has\(\.blog-layout--posts-index\)\s+\.blog-rail__intro-text\s+span\s*\{[^}]*display:\s*block;[^}]*white-space:\s*normal;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*body\.dark:has\(\.blog-layout--posts-index\)\s+\.posts-masonry--posts-list\s+\.post-preview-card--post,[\s\S]*\.post-preview-card__micro-surface\s*\{[^}]*backdrop-filter:\s*blur\(10px\);/s);
  });

  it("aligns day mobile layouts with their night mobile structure for posts about link playzone and photos", () => {
    const stylesheet = fs.readFileSync(path.join(process.cwd(), "app/papermod-custom.css"), "utf8");

    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--posts-index\)\s+#menu\s*\{[^}]*position:\s*fixed;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
    expect(stylesheet).toMatch(/body:has\(\.blog-layout--posts-index\)\s+\.blog-rail\s*\{[^}]*grid-template-columns:\s*minmax\(10\.4rem,\s*0\.82fr\)\s+minmax\(0,\s*1\.18fr\);[^}]*posts-mobile-rail-bg\.png[^}]*center\s*\/\s*106%\s+106%\s+no-repeat,/s);
    expect(stylesheet).toMatch(/body:has\(\.blog-layout--posts-index\)\s+\.blog-rail__brand\s*\{[^}]*min-height:\s*0;[^}]*border:\s*none;/s);
    expect(stylesheet).toMatch(/body:has\(\.blog-layout--posts-index\)\s+\.blog-rail__brand-home\s*\{[^}]*width:\s*100%;[^}]*min-height:\s*0;/s);
    expect(stylesheet).toMatch(/body:has\(\.blog-layout--posts-index\)\s+\.blog-rail__intro-text\s*\{[^}]*font-size:\s*clamp\(0\.78rem,\s*1\.8vw,\s*0\.94rem\);[^}]*overflow-wrap:\s*anywhere;/s);
    expect(stylesheet).toMatch(/body:has\(\.blog-layout--posts-index\)\s+\.blog-rail__intro-text\s+span\s*\{[^}]*display:\s*block;[^}]*white-space:\s*normal;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--photos-index\)\s+#menu,[\s\S]*\{[^}]*position:\s*fixed;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--photos-index\)\s+#menu\s+\.site-nav-icon,[\s\S]*\{[^}]*display:\s*block;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*960px\)\s*\{[\s\S]*body:has\(\.blog-layout--posts-index\)\s+\.blog-rail__nav\s*\{[^}]*display:\s*none;/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*body:has\(\.blog-layout--link-index:not\(\.playzone-layout\)\)\s+#menu\s*\{[^}]*position:\s*fixed;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*body:has\(\.blog-layout--link-index:not\(\.playzone-layout\)\)\s+\.link-essay-entry__layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+minmax\(5\.4rem,\s*8\.7rem\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*body:has\(\.playzone-layout\)\s+#menu\s*\{[^}]*position:\s*fixed;[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
    expect(stylesheet).toMatch(/@media\s*\(max-width:\s*720px\)\s*\{[\s\S]*body:has\(\.playzone-layout\)\s+\.playzone-filter\s*\{[^}]*display:\s*flex;[^}]*overflow-x:\s*auto;/s);
  });
});
