import React from "react";
import Image from "next/image";
import HtmlContent from "../components/HtmlContent";
import SiteAtmosphere from "../components/SiteAtmosphere";
import AboutGuestbook from "../../components/about/AboutGuestbook";
import AboutInkProgress from "../../components/about/AboutInkProgress";
import HangingPhoto from "../../components/about/HangingPhoto";
import { LocationMap } from "../../components/ui/expand-map";
import { getAboutPage, renderMarkdown } from "../../lib/content";
import { getPublicPhotoAlbumBySlug } from "../../lib/public-photos";
import styles from "./about.module.css";

export const metadata = { title: "About | 我的小小世界" };

// Fixed selections from the published Random album; unpublished items disappear.
const selections = [
  { name: "R0001640", caption: "林间", width: 840, height: 560 },
  { name: "IMG_4256", caption: "暮色", width: 840, height: 560 },
  { name: "IMG_8441", caption: "猫与窗", width: 720, height: 576 },
  { name: "R0002247", caption: "月色", width: 480, height: 600 },
  { name: "IMG_4023", caption: "夕照", width: 480, height: 600 },
];

export default async function AboutPage() {
  const about = getAboutPage();
  const [me, blog = ""] = (about.content || "").split("<!-- photos -->");
  const [meHtml, blogHtml, album] = await Promise.all([
    renderMarkdown(me), renderMarkdown(blog), getPublicPhotoAlbumBySlug("random"),
  ]);
  const photos = selections.flatMap(({ name, ...sketch }, index) => {
    const photo = album?.photos.find((item) => item.imageUrl === `/images/gallery/${name}.jpg`);
    return photo ? [{ ...sketch, id: photo.id, index, imageUrl: `/images/about/diary/${name}.webp` }] : [];
  });

  return (
    <section className={styles.note} aria-label="关于 Brou">
      <SiteAtmosphere scene="about" />
      <AboutInkProgress />
      <article id="about-body" className={styles.body}>
        <div className={styles.diary}>
          <header className={styles.intro}>
            <h1>Brou<span aria-hidden="true">.</span></h1>
            <div className={styles.authorNote}>
              <Image src="/pics/about/tx.jpg" alt="Brou 的头像" width={44} height={44} />
              <p>这个人很懒，什么也没有留下</p>
            </div>
          </header>
          <section className={styles.entry} data-ink-node="about-me">
            <HtmlContent html={meHtml} className={styles.prose} />
            <div className={styles.drawings} aria-hidden="true">
              <i className={styles.sea} />
              <i className={styles.camera} />
              <i className={styles.cat} />
            </div>
          </section>
          {photos.length > 0 && (
            <section className={styles.album} aria-label="照片小记" data-ink-node="photos">
              <div className={styles.photos}>
                {photos.map((photo) => (
                  <HangingPhoto photo={photo} index={photo.index} key={photo.id} />
                ))}
              </div>
              <p className={styles.photoNote}>用镜头记录一些无意义的瞬间。<a href="/photos">翻翻相册 ↗</a></p>
            </section>
          )}
        </div>
        <div className={styles.diary}>
          <section className={styles.blog} data-ink-node="blog">
            <HtmlContent html={blogHtml} className={styles.prose} />
          </section>
          <section className={styles.location} aria-labelledby="about-location" data-ink-node="location">
            <h2 id="about-location">Toronto, Ontario</h2>
            <LocationMap className={styles.map} location="Toronto, Ontario" coordinates="43.6532° N, 79.3832° W" />
          </section>
          <footer className={styles.letter} data-ink-node="guestbook">
            <AboutGuestbook />
          </footer>
        </div>
      </article>
    </section>
  );
}
