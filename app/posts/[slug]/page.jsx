import React, { cache } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { PencilBackArrow } from "../../components/PencilIcons";
import HtmlContent from "../../components/HtmlContent";
import PostComments from "../../../components/blog/PostComments";
import PostLikeButton from "../../../components/blog/PostLikeButton";
import BlogRail from "../../../components/blog/BlogRail";
import SiteAtmosphere from "../../components/SiteAtmosphere";
import { buildTocHtml, formatPostMeta, renderMarkdown, withHeadingAnchors } from "../../../lib/content";
import { getPublicPostBySlug, getPublicPosts } from "../../../lib/public-content";
import { getApprovedCommentsBySlug } from "../../../lib/repositories/comments";

export const dynamic = "force-dynamic";

const loadPost = cache(getPublicPostBySlug);

function resolveSlug(raw) {
  if (!raw) return "";
  if (Array.isArray(raw)) raw = raw[0];
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function pickRelatedPosts(currentPost, allPosts, limit = 6) {
  const currentTags = new Set(currentPost.tags || []);

  return allPosts
    .filter((item) => item.slug !== currentPost.slug)
    .map((item) => {
      const overlap = (item.tags || []).reduce((count, tag) => (currentTags.has(tag) ? count + 1 : count), 0);
      return { item, overlap };
    })
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      if (!a.item.date && !b.item.date) return a.item.title.localeCompare(b.item.title);
      if (!a.item.date) return 1;
      if (!b.item.date) return -1;
      return b.item.date.localeCompare(a.item.date);
    })
    .slice(0, limit)
    .map((entry) => entry.item);
}

function normalizeHeadingText(text = "") {
  return String(text)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function removeDuplicateTitleH1(html = "", title = "") {
  const normalizedTitle = normalizeHeadingText(title);
  if (!normalizedTitle) return html || "";

  let removed = false;
  return String(html || "").replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>\s*/gi, (full, inner) => {
    if (removed || normalizeHeadingText(inner) !== normalizedTitle) return full;
    removed = true;
    return "";
  });
}

export async function generateMetadata({ params }) {
  const p = await params;
  const slug = resolveSlug(p?.slug);
  const post = await loadPost(slug);
  if (!post) return { title: "Post Not Found" };
  return {
    title: `${post.title} | 我的小小世界`,
    description: post.description || "",
  };
}

export default async function PostDetailPage({ params }) {
  const p = await params;
  const slug = resolveSlug(p?.slug);
  const post = await loadPost(slug);
  if (!post) notFound();

  const [renderedHtml, posts, comments] = await Promise.all([
    renderMarkdown(post.content),
    getPublicPosts(),
    post.id ? getApprovedCommentsBySlug(post.slug) : [],
  ]);
  const anchored = withHeadingAnchors(removeDuplicateTitleH1(renderedHtml, post.title));
  // Keep the original TOC depth and anchor IDs when nesting a Markdown outline under the page title.
  const tocHtml = buildTocHtml(anchored);
  const html = /<h1\b/i.test(anchored)
    ? anchored.replace(/<h([1-5])(\b[^>]*)>([\s\S]*?)<\/h\1>/gi, (_, level, attrs, body) => {
        const nested = Number(level) + 1;
        return `<h${nested}${attrs}>${body}</h${nested}>`;
      })
    : anchored;
  const relatedPosts = pickRelatedPosts(post, posts);

  return (
    <div className="blog-layout blog-layout--post-detail">
      <SiteAtmosphere scene="posts" />
      <BlogRail
        variant="detail"
        introTitle={post.title}
        meta={formatPostMeta(post)}
        relatedPosts={relatedPosts}
      />
      <article className="post-single post-single--blended blog-layout__main">
        <header className="post-header">
          <Link className="post-header__back" href="/posts" aria-label="返回 Posts">
            <PencilBackArrow />Posts
          </Link>
          <h1 className="post-title">{post.title}</h1>
          <div className="post-meta">{formatPostMeta(post)}</div>
        </header>
        {tocHtml ? <div dangerouslySetInnerHTML={{ __html: tocHtml }} /> : null}
        <HtmlContent html={html} className="post-content" />
        <footer className="post-footer">
          {post.tags?.length ? (
            <ul className="post-tags">
              {post.tags.map((tag) => (
                <li key={tag}><span>{tag}</span></li>
              ))}
            </ul>
          ) : null}
        </footer>
        <section className="post-interactions">
          <PostLikeButton slug={post.slug} initialCount={post.likeCount || 0} />
          <PostComments slug={post.slug} initialComments={comments} />
        </section>
      </article>
    </div>
  );
}
