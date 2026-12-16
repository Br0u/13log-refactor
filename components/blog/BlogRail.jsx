import React from "react";
import Image from "next/image";
import Link from "next/link";
import RailWordmark from "./RailWordmark";
import { PencilBackArrow, ShortcutIcon } from "../../app/components/PencilIcons";
import { NAV_ITEMS } from "../../app/components/site-navigation";

export default function BlogRail({
  variant = "posts",
  section = variant === "detail" ? "posts" : variant,
  introTitle = "",
  introBody = "",
  hideIntroCard = false,
  meta = "",
  tocHtml = "",
  relatedPosts = [],
  backHref = "/posts",
  backLabel = "返回 Posts",
}) {
  const showIntro = !hideIntroCard && (introTitle || introBody);
  const pencilBrand = section === "posts" || section === "photos";
  const portrait = pencilBrand ? "/images/pencil/brou.webp" : "/logo-avatar-transparent.png";

  return (
    <aside className={`blog-rail blog-rail--${variant}`}>
      <div className="blog-rail__brand">
        <Link className="blog-rail__brand-home" href="/" aria-label="13log home">
          <Image className="blog-rail__brand-logo" src={portrait} alt="" aria-hidden="true" width={72} height={72} />
          <span className="blog-rail__brand-text">
            {pencilBrand ? <RailWordmark /> : <span className="blog-rail__brand-kicker">/ MY LITTLE WORLD /</span>}
            <span className="blog-rail__brand-mark">13log</span>
          </span>
        </Link>
      </div>

      <nav className="blog-rail__nav" aria-label="博客导览" data-pencil={pencilBrand || undefined}>
        {NAV_ITEMS.map(({ href, label, icon }) => {
          const active = href === `/${section}`;
          return (
            <Link key={href} href={href} className={`blog-rail__nav-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}>
              {pencilBrand && <ShortcutIcon name={icon} className="blog-rail__nav-icon" />}
              <span>{pencilBrand ? label : `/ ${label}`}</span>
            </Link>
          );
        })}
      </nav>

      {variant === "detail" ? (
        <>
          <section className="blog-rail__section blog-rail__section--context">
            <Link className="blog-rail__back-link" href={backHref}>
              {section === "posts" && <PencilBackArrow />}
              {backLabel}
            </Link>
            <h2 className="blog-rail__heading">{introTitle}</h2>
            {meta ? <p className="blog-rail__meta">{meta}</p> : null}
          </section>

          {tocHtml ? (
            <section className="blog-rail__section">
              <div className="blog-rail__section-title">文章目录</div>
              <div className="blog-rail__toc" dangerouslySetInnerHTML={{ __html: tocHtml }} />
            </section>
          ) : null}

          {relatedPosts.length ? (
            <section className="blog-rail__section">
              <div className="blog-rail__section-title">相关文章</div>
              <div className="blog-rail__related">
                {relatedPosts.map((item) => (
                  <Link className="blog-rail__related-link" href={`/posts/${encodeURIComponent(item.urlSlug || item.slug)}`} key={item.slug}>
                    {item.title}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : showIntro ? (
        <section className="blog-rail__section blog-rail__section--intro">
          <div className="blog-rail__intro-card">
            {variant === "posts" && (
              <img className="pencil-art" src="/images/pencil/watching-clouds.svg" alt="" width="165" height="132" />
            )}
            {introTitle ? <h2 className="blog-rail__heading">{introTitle}</h2> : null}
            {introBody ? (
              <p className="blog-rail__intro-text">
                <span>你，</span>
                <span>一会看我，</span>
                <span>一会看云。</span>
                <span>我觉得你看我时很远，</span>
                <span>你看云时很近。</span>
              </p>
            ) : null}
          </div>
        </section>
      ) : null}
    </aside>
  );
}
