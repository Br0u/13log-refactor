import React from "react";
import Image from "next/image";
import HtmlContent from "../components/HtmlContent";
import SiteAtmosphere from "../components/SiteAtmosphere";
import AboutGuestbook from "../../components/about/AboutGuestbook";
import AboutScroll from "../../components/about/AboutScroll";
import AboutInkProgress from "../../components/about/AboutInkProgress";
import HangingPhoto from "../../components/about/HangingPhoto";
import { LocationMap } from "../../components/ui/expand-map";
import { getAboutPage, renderMarkdown } from "../../lib/content";
import { getPublicPhotoAlbumBySlug } from "../../lib/public-photos";
import styles from "./about.module.css";

export const metadata = { title: "About | 我的小小世界" };

// Fixed selections from the published Random album; unpublished items disappear.
const selections = [
  { imageUrl: "/images/gallery/R0001640.jpg", caption: "林间" },
  { imageUrl: "/images/gallery/IMG_4256.jpg", caption: "暮色" },
  { imageUrl: "/images/gallery/IMG_8441.jpg", caption: "猫与窗" },
  { imageUrl: "/images/gallery/R0002247.jpg", caption: "月色" },
  { imageUrl: "/images/gallery/IMG_4023.jpg", caption: "夕照" },
];

export default async function AboutPage() {
  const about = getAboutPage();
  const [me, blog = ""] = (about.content || "").split("<!-- photos -->");
  const [meHtml, blogHtml, album] = await Promise.all([
    renderMarkdown(me), renderMarkdown(blog), getPublicPhotoAlbumBySlug("random"),
  ]);
  const photos = selections.flatMap(({ imageUrl, caption }, index) => {
    const photo = album?.photos.find((item) => item.imageUrl === imageUrl);
    return photo ? [{ ...photo, caption, index }] : [];
  });

  return (
    <section className={styles.note} aria-label="关于 Brou">
      <SiteAtmosphere scene="about" />
      <AboutInkProgress />
      <noscript><style>{`.${styles.scrollTrack}{height:auto;margin-bottom:60px}.${styles.scrollStage}{position:static;height:auto}.${styles.paper}{clip-path:none!important}.${styles.bottomRod}{top:100%!important}.${styles.paperEdge},.${styles.scrollFrame}::before{display:none!important}`}</style></noscript>
      <div className={styles.opening}>
        <header className={styles.intro}>
          <div className={styles.identity}>
            <h1>Brou<span aria-hidden="true">.</span></h1>
          </div>
          <div className={styles.authorNote}>
            <Image src="/pics/about/tx.jpg" alt="Brou 的头像" width={44} height={44} />
            <p>写字、摄影，也写代码。<br />在这里留下一些生活的痕迹。</p>
          </div>
        </header>

        <AboutScroll>
          <div className={styles.inscription}>
            <p><span>竹影潭下绿</span><span>荷花镜里香</span></p>
            <span className={styles.smallSeal} aria-hidden="true">小记</span>
          </div>
        </AboutScroll>
      </div>

      <article id="about-body" tabIndex={-1} className={styles.body}>
        <section data-ink-node="about-me">
          <HtmlContent html={meHtml} className={styles.prose} />
        </section>
        {photos.length > 0 && (
          <section aria-label="照片小记" data-ink-node="photos">
            <div className={styles.photos}>
              {photos.map((photo) => (
                <HangingPhoto photo={photo} index={photo.index} key={photo.id} />
              ))}
            </div>
            <p className={styles.photoNote}>用镜头记录一些无意义的瞬间。<a href="/photos">翻翻相册 ↗</a></p>
          </section>
        )}
        <section data-ink-node="blog">
          <HtmlContent html={blogHtml} className={styles.prose} />
        </section>
        <section className={styles.location} aria-labelledby="about-location" data-ink-node="location">
          <h2 id="about-location">Toronto, Ontario</h2>
          <LocationMap className={styles.map} location="Toronto, Ontario" coordinates="43.6532° N, 79.3832° W" />
        </section>
        <footer className={styles.letter} data-ink-node="guestbook">
          <AboutGuestbook />
        </footer>
      </article>
    </section>
  );
}
