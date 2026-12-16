"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

export default function PostsFilter({ tags, activeTag }) {
  const [expanded, setExpanded] = useState(false);
  if (!tags.length) return null;

  // Keep the selected tag visible even when it isn't one of the common topics.
  const common = [...tags].sort((a, b) => b.count - a.count).slice(0, 3);
  if (activeTag && !common.some(({ tag }) => tag === activeTag)) {
    const selected = tags.find(({ tag }) => tag === activeTag);
    if (selected) common[common.length - 1] = selected;
  }
  const remaining = tags.filter(item => !common.includes(item));

  function chip({ tag }) {
    const current = tag === activeTag;
    return (
      <Link
        key={tag}
        className={`posts-filter__chip${current ? " is-active" : ""}`}
        href={tag ? `/posts?tag=${encodeURIComponent(tag)}` : "/posts"}
        aria-current={current ? "page" : undefined}
      >
        /{tag || "全部"}
        {current && (
          <svg className="posts-filter__stroke" aria-hidden="true" viewBox="0 0 56 8" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeLinecap="round">
            <path d="M1 5Q21 1.5 54 3.3" strokeWidth="1.65" />
            <path d="M5 6Q18 4.5 42 4.5" opacity=".6" />
          </svg>
        )}
      </Link>
    );
  }

  return (
    <nav className="posts-filter" aria-label="文章筛选">
      {chip({ tag: null })}
      {common.map(chip)}
      {remaining.length > 0 && (
        <>
          <button
            type="button"
            className="posts-filter__chip posts-filter__toggle"
            aria-expanded={expanded}
            aria-controls="extra-post-tags"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "收起" : "更多"}
            <ChevronDown size={14} aria-hidden="true" />
          </button>
          <div id="extra-post-tags" className="posts-filter__extra">
            {remaining.map(chip)}
          </div>
        </>
      )}
    </nav>
  );
}
