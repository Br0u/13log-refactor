import React, { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PencilBackArrow } from "../../components/PencilIcons";
import AlbumImage from "../AlbumImage";
import BlogRail from "../../../components/blog/BlogRail";
import SiteAtmosphere from "../../components/SiteAtmosphere";
import { resolveAlbumCopy } from "../../../lib/photo-album-copy";
import { getPublicPhotoAlbumBySlug } from "../../../lib/public-photos";

const loadAlbum = cache(getPublicPhotoAlbumBySlug);

function decodeAlbumSlug(value) {
  try {
    return decodeURIComponent(String(value || ""));
  } catch {
    return String(value || "");
  }
}

export async function generateMetadata({ params }) {
  const { slug: rawSlug } = await params;
  const slug = decodeAlbumSlug(rawSlug);
  const album = await loadAlbum(slug);

  if (!album) {
    return {
      title: "Photos | 我的小小世界",
    };
  }

  const copy = resolveAlbumCopy(album);

  return {
    title: `${copy.displayName} | Photos | 我的小小世界`,
  };
}

export default async function PhotoAlbumPage({ params }) {
  const { slug: rawSlug } = await params;
  const slug = decodeAlbumSlug(rawSlug);
  const album = await loadAlbum(slug);

  if (!album) {
    notFound();
  }

  const copy = resolveAlbumCopy(album);

  return (
    <div className="blog-layout blog-layout--photo-album">
      <SiteAtmosphere scene="photos" />
      <BlogRail
        variant="detail"
        section="photos"
        introTitle={copy.displayName}
        meta={`${album.photoCount} 张照片`}
        backHref="/photos"
        backLabel="返回 Photos"
      />
      <section className="blog-layout__main">
        <header className="page-header">
          <Link className="photo-album-page__back" href="/photos" aria-label="返回 Photos">
            <PencilBackArrow />Photos
          </Link>
          <h1>{copy.displayName}</h1>
          {copy.detailDescriptionLines.length ? (
            <p className="post-description photo-album-page__description">
              {copy.detailDescriptionLines.map((line, index) => <span key={index}>{line}</span>)}
            </p>
          ) : null}
        </header>

        <div className="photo-album-stream">
          {album.photos.map((photo, index) => (
            <figure className="photo-album-frame" key={photo.id}>
              <AlbumImage
                first={index === 0}
                src={photo.imageUrl}
                alt={photo.title || `${album.name} ${index + 1}`}
              />
              <figcaption className="photo-album-caption">
                {photo.title ? (
                  <strong className="photo-album-caption__title">{photo.title}</strong>
                ) : (
                  <span className="photo-album-caption__page">
                    <span>{String(index + 1).padStart(2, "0")}</span> / {String(album.photos.length).padStart(2, "0")}
                  </span>
                )}
                {photo.caption && <span className="photo-album-caption__body">{photo.caption}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
