import React from "react";
import Image from "next/image";
import Link from "next/link";
import RailWordmark from "./RailWordmark";

const DEFAULT_NAV_ITEMS = [
  { href: "/posts/", label: "/ POSTS", section: "posts" },
  { href: "/about/", label: "/ ABOUT", section: "about" },
  { href: "/link/", label: "/ LINK", section: "link" },
  { href: "/playzone/", label: "/ PLAYZONE", section: "playzone" },
  { href: "/photos/", label: "/ PHOTOS", section: "photos" },
];

function RailLink({ activeSection, item }) {
  const isActive = item.section === activeSection;
  const className = `blog-rail__nav-link${isActive ? " is-active" : ""}`;

  if (item.external) {
    return (
      <a
        className={className}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-current={isActive ? "page" : undefined}
      >
        {item.label}
      </a>
    );
  }

  return (
    <Link className={className} href={item.href} aria-current={isActive ? "page" : undefined}>
      {item.label}
    </Link>
  );
}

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
  const pencilBrand = variant === "posts" || variant === "photos";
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

      <nav className="blog-rail__nav" aria-label="博客导览">
        {DEFAULT_NAV_ITEMS.map((item) => <RailLink activeSection={section} item={item} key={item.href} />)}
      </nav>

      {variant === "detail" ? (
        <>
          <section className="blog-rail__section blog-rail__section--context">
            <Link className="blog-rail__back-link" href={backHref}>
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
