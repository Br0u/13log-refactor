import React from "react";
import Link from "next/link";
import AlbumImage from "./AlbumImage";
import BlogRail from "../../components/blog/BlogRail";
import SiteAtmosphere from "../components/SiteAtmosphere";
import { resolveAlbumCopy } from "../../lib/photo-album-copy";
import { getPublicPhotoAlbums } from "../../lib/public-photos";

export const metadata = {
  title: "杂乱无章的册子 | 我的小小世界",
};

export default async function PhotosPage() {
  const albums = await getPublicPhotoAlbums();

  return (
    <div className="blog-layout blog-layout--photos-index">
      <SiteAtmosphere scene="photos" />
      <BlogRail variant="photos" />
      <section className="blog-layout__main">
        <header className="page-header page-header--photos">
          <h1>Photos</h1>
          <div className="post-description">杂乱无章的册子</div>
        </header>

        <div className="photo-mobile-intro">
          <p>用镜头记录一些无意义的瞬间。</p>
        </div>

        <div className="photo-album-grid">
          {albums.map((album, index) => {
            const copy = resolveAlbumCopy(album);
            const href = `/photos/${encodeURIComponent(album.slug)}`;

            return (
              <article className="photo-album-card" key={album.id}>
                <div className="photo-album-card__body">
                  {album.albumAnnotation ? (
                    <p className="photo-album-card__annotation">{album.albumAnnotation}</p>
                  ) : null}
                  <h2 className="photo-album-card__title">
                    <Link href={href}>
                      {copy.coverTitleLines.map((line, i) => <span key={i}>{line}</span>)}
                    </Link>
                  </h2>
                  <p className="photo-album-card__description">
                    {copy.indexDescriptionLines.map((line, i) => <span key={i}>{line}</span>)}
                  </p>
                </div>
                <Link className="photo-album-card__cover" href={href}>
                  <AlbumImage
                    cover
                    first={index === 0}
                    src={album.coverImageUrl}
                    alt={album.fallbackCoverTitle || copy.displayName}
                  />
                </Link>
              </article>
            );
          })}
        </div>

        <section className="photo-page-note" aria-label="关于这些照片">
          <p>
            大多是零散散落在朋友圈里的影像，懒于归档，索性一并收拢于此。
          </p>
          <p>
            我始终觉得，后期并非修饰，而是另一种创作
            会依着当下的情绪，对画面做些带有私心的改动。
          </p>
          <p className="photo-page-note__gear">
            拍摄设备：手机与相机。
            <img className="pencil-art" src="/images/pencil/camera.svg" alt="" width="184" height="126" loading="lazy" />
          </p>
        </section>
      </section>
    </div>
  );
}
