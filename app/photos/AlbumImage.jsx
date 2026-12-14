import React from "react";
import { getImageProps } from "next/image";

const galleryPhoto = /^\/images\/gallery\/.+\.(?:jpe?g|png|webp|avif)$/i;
const uploadedPhoto = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/admin-images\/[\w.-]+\.(?:jpe?g|png|webp|avif)$/i;

export default function AlbumImage({ src, alt, cover = false, first = false }) {
  const sizes = cover
    ? "(max-width: 720px) 288px, (max-width: 960px) 55vw, 420px"
    : "(max-width: 680px) 94vw, 640px";
  // Keep the original in src for zoom. The browser selects a preview from srcset.
  const { props } = getImageProps({
    src, alt, sizes, fill: true,
    unoptimized: !galleryPhoto.test(src) && !uploadedPhoto.test(src),
  });

  return (
    <img
      className={cover ? undefined : "photo-album-image"}
      alt={alt}
      loading={first ? "eager" : "lazy"}
      decoding="async"
      sizes={props.sizes}
      srcSet={props.srcSet}
      src={src}
    />
  );
}
