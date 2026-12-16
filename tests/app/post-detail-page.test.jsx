import React from "react";
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../app/components/HtmlContent", () => ({
  default: function HtmlContent({ html, className }) {
    return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
  },
}));

vi.mock("../../components/blog/PostComments", () => ({
  default: function PostComments() {
    return <div>comments</div>;
  },
}));

vi.mock("../../components/blog/PostLikeButton", () => ({
  default: function PostLikeButton() {
    return <div>likes</div>;
  },
}));

vi.mock("../../lib/content", () => ({
  buildTocHtml: () => "",
  formatPostMeta: () => "2026-03-15 | Notes",
  renderMarkdown: vi.fn(async () => "<p>本文内容由AI协助完成</p><hr><h1>Example Post</h1><p>Body copy.</p>"),
  withHeadingAnchors: (html) => html,
}));

vi.mock("../../lib/public-content", () => ({
  getPublicPostBySlug: vi.fn(async () => ({
    slug: "example-post",
    title: "Example Post",
    content: "Body copy.",
    tags: ["notes"],
    likeCount: 0,
  })),
  getPublicPosts: vi.fn(async () => [
    {
      slug: "another-post",
      title: "Another Post",
      urlSlug: "another-post",
      tags: ["notes"],
      date: "2026-03-16",
    },
  ]),
}));

vi.mock("../../lib/repositories/comments", () => ({
  getApprovedCommentsBySlug: vi.fn(async () => []),
}));

import { renderMarkdown } from "../../lib/content";
import PostDetailPage from "../../app/posts/[slug]/page";

describe("post detail page", () => {
  it("renders the post detail with the blended layout class", async () => {
    const element = await PostDetailPage({
      params: Promise.resolve({ slug: "example-post" }),
    });
    const markup = renderToStaticMarkup(element);

    expect(markup).toContain("post-single post-single--blended");
    expect(markup).toContain("blog-layout blog-layout--post-detail");
    expect(markup).toContain("blog-rail blog-rail--detail");
    expect(markup).toMatch(/<a [^>]*class="blog-rail__back-link"[^>]*href="\/posts"[^>]*><svg.*?<\/svg>返回 Posts<\/a>/s);
    expect(markup).toMatch(/<a [^>]*class="post-header__back"[^>]*href="\/posts"[^>]*><svg.*?<\/svg>Posts<\/a>/s);
    expect(markup).not.toContain("pencil-art");
    expect(markup).toContain("Example Post");
    expect(markup).toContain("相关文章");
    expect(markup.indexOf("blog-rail blog-rail--detail")).toBeLessThan(markup.indexOf("post-single post-single--blended"));
  });

  it("drops a markdown h1 when it duplicates the page title", async () => {
    const element = await PostDetailPage({
      params: Promise.resolve({ slug: "example-post" }),
    });
    const markup = renderToStaticMarkup(element);

    expect(markup).not.toContain("<h1>Example Post</h1><p>Body copy.</p>");
    expect(markup).toContain('<div class="post-content"><p>本文内容由AI协助完成</p><hr><p>Body copy.</p></div>');
  });

  it("nests a Markdown outline under the title without losing anchors or inline markup", async () => {
    renderMarkdown.mockResolvedValueOnce(
      '<h1>Example Post</h1><h1 id="chapter">除夕</h1><h2><em>记忆</em></h2><h6>尾注</h6>'
    );
    const markup = renderToStaticMarkup(await PostDetailPage({ params: { slug: "example-post" } }));
    expect(markup.match(/<h1\b/g)).toHaveLength(1);
    expect(markup).toContain('<h2 id="chapter">除夕</h2><h3><em>记忆</em></h3><h6>尾注</h6>');
  });

  it("leaves an existing H2 outline alone after stripping a duplicate title", async () => {
    renderMarkdown.mockResolvedValueOnce("<h1>Example Post</h1><h2>开篇</h2><h3>小节</h3>");
    const markup = renderToStaticMarkup(await PostDetailPage({ params: { slug: "example-post" } }));
    expect(markup).toContain("<h2>开篇</h2><h3>小节</h3>");
  });
});
