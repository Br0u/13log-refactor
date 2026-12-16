import React from "react";
import Link from "next/link";
import { PencilBackArrow, ShortcutIcon } from "../components/PencilIcons";
import PostsFilter from "../../components/blog/PostsFilter";
import { collectFilterCounts } from "../../lib/content";
import PostsTimeline from "../../components/blog/PostsTimeline";
import BlogRail from "../../components/blog/BlogRail";
import SiteAtmosphere from "../components/SiteAtmosphere";
import { getPublicPostsPageData } from "../../lib/public-content";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Posts | 我的小小世界",
};

export default async function PostsPage({ searchParams }) {
  const sp = await searchParams;
  const activeTag = typeof sp?.tag === "string" && sp.tag.trim() ? sp.tag.trim() : null;
  const { allEntries, filteredEntries } = await getPublicPostsPageData({ tag: activeTag });
  const tags = collectFilterCounts(allEntries);
  // Send only the fields used by the interactive cards, never full article bodies.
  const posts = filteredEntries.map((entry) => ({
    id: entry.id,
    type: entry.type,
    slug: entry.slug,
    href: entry.href,
    title: entry.title,
    date: entry.date,
    categories: entry.categories,
    tags: entry.tags,
    summary: entry.summary || entry.description || entry.content?.slice(0, 220),
    ...(entry.type === "micro" && {
      renderedContentHtml: entry.renderedContentHtml,
      hasImage: entry.hasImage,
      likeCount: entry.likeCount,
    }),
  }));

  return (
    <div className="blog-layout blog-layout--posts-index">
      <SiteAtmosphere scene="posts" />
      <BlogRail
        variant="posts"
        introBody="你看我时很远，你看云时很近。"
      />
      <section className="blog-layout__main">
        <header className="page-header">
          <h1>Posts</h1>
          <PostsFilter key={activeTag} tags={tags} activeTag={activeTag} />
        </header>

        {posts.length ? (
          <PostsTimeline entries={posts} layout="posts-list" initialVisibleCount={6} />
        ) : (
          <div className="posts-empty">
            <ShortcutIcon name="book" className="posts-empty__book" />
            <p>{activeTag ? "这个标签下还没有文章。" : "还没有发布文章。"}</p>
            {activeTag && <Link href="/posts"><PencilBackArrow />查看全部文章</Link>}
          </div>
        )}
      </section>
    </div>
  );
}
