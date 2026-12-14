import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import AlbumImage from "../../app/photos/AlbumImage";

it.each([
  "/images/gallery/gal01/R0001505.JPG",
  "https://example.public.blob.vercel-storage.com/admin-images/123-photo.jpg",
])("offers responsive previews while retaining the original %s", (src) => {
  const markup = renderToStaticMarkup(<AlbumImage src={src} alt="test" />);
  expect(markup).toContain('srcSet="/_next/image?url=');
  expect(markup).toContain('loading="lazy"');
  expect(markup).toContain('class="photo-album-image"');
  expect(markup).toContain('src="' + src + '"');
  const cover = renderToStaticMarkup(<AlbumImage src={src} alt="test" cover first />);
  expect(cover).toContain('loading="eager"');
  expect(cover).toContain("288px");
  expect(cover).not.toContain("photo-album-image");
});

it("preserves direct loading for sources outside the image optimizer", () => {
  const markup = renderToStaticMarkup(<AlbumImage src="https://example.org/photo.jpg" alt="" />);
  expect(markup).not.toContain("/_next/image");
  expect(markup).toContain('src="https://example.org/photo.jpg"');
});
