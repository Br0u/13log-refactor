"use client";

import React from "react";

export default function HomeAvatar() {
  return (
    <button
      type="button"
      className="profile-avatar pixel-cat-summon"
      data-cat-home
      aria-label="叫小猫出门"
      onClick={() => window.dispatchEvent(new CustomEvent("pixel-cat:summon"))}
    >
      <svg viewBox="0 0 344 344" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
        <defs>
          <radialGradient id="cat-fur" cx="67%" cy="19%" r="77%">
            <stop stopColor="#484544" />
            <stop offset=".58" stopColor="#2b2a2c" />
            <stop offset="1" stopColor="#1b1a1e" />
          </radialGradient>
          <linearGradient id="cat-amber" x2="0" y2="1">
            <stop stopColor="#b97937" />
            <stop offset="1" stopColor="#ffdf95" />
          </linearGradient>
          <pattern id="cat-pencil" width="13" height="17" patternUnits="userSpaceOnUse">
            <path d="M-1 13 9 0M4 15l7-10m-3 13 6-9M0 5l3-5" stroke="#f4e6ca" strokeWidth=".7" opacity=".12" />
          </pattern>
          <path id="cat-lids" d="M137 104q16-1 31 1-18 17-31-1Zm57 1q13-2 27-1-11 18-27 1Z" />
          <clipPath id="cat-gaze">
            <use href="#cat-lids" />
          </clipPath>
        </defs>

        {/* The books stay in view while the cat is out. */}
        <g className="avatar-books" stroke="#403737" strokeWidth="2">
          <path d="M44 312q113 12 255-1m-221 8 188-2m-44 6 57-4M29 308l60 4" fill="none" opacity=".48" />
          <path d="M271 283 66 285q-9 10 0 22l206 2q15-12-1-26" fill="#e6d4b3" />
          <path d="M62 281q104-3 211-1c21 0 19 33-2 32l-212-2 2-5 208 2c14 1 13-22 1-22l-209 1Z" fill="#637974" />
          <path d="M72 293l87-2m-92 9 141 1m-36-7 93-2m-56 5h49m-175 0h25" opacity=".4" strokeWidth="1" />
          <path d="m101 295 19-1-4 33-8-9-12 7Z" fill="#bc5539" />
          <path d="m88 264 174-4q-6 10-1 19l-174 5q-14-10 1-20" fill="#f2e2c2" />
          <path d="m267 257-177 3c-22 0-20 29-1 28l179-5-1-5-177 5c-13 1-12-18 0-18l177-4Z" fill="#ad593f" />
          <path d="m90 271 107-3m-96 10 153-4m-73-2 74-5" opacity=".45" strokeWidth="1" />
        </g>

        <g className="avatar-cat" transform="translate(13 0)" fill="url(#cat-fur)">
          <g className="avatar-tail">
            <path d="M142 258C80 269 39 238 57 196c8-19 35-23 26-44-4-11-18-10-19-21-2-14 21-12 33 4 23 32-9 50-17 69-9 24 14 39 62 35Z" />
            <path d="M68 127c24-4 40 33 19 54m-3-4 9-17m-23 34q-31 51 37 61m-45-32 8 13" stroke="#efe0c4" opacity=".32" fill="none" />
          </g>
          <g className="avatar-breath">
            <path d="M152 125q-24 21-38 68c-22 12-29 62 7 66l92-1c28-4 27-36 5-59q-3-47-21-73Z" />
            <path d="M114 194q21-13 31 17l-7-10q12 14 9 46l-32 6c-23-5-21-43-1-59" />
            <path d="M123 180q-9 21-6 45l2-9 8 26 15 3-1-42-9-30Z" fill="url(#cat-pencil)" />
            <path d="M149 204q4 14 3 40m29-31 1 32m28-42q4 19 1 40m-91-50q14-5 21 14m-34 25 7 10-2-7 8 8" fill="none" stroke="#807771" strokeWidth="1.6" opacity=".6" />
            <path d="M136 146q38 19 71-6l3 10q-37 27-79 6Z" fill="#85362c" stroke="#652d23" strokeWidth="2" />
            <path d="M140 153q-13 3-32 28l14-6-1 10q15-10 22-28Z" fill="#9e4133" stroke="#6d3226" strokeWidth="1.8" />
            <path d="m119 174 17-17m12-2q31 11 57-6" fill="none" stroke="#c88761" strokeWidth="2" />
            <path d="M136 145q-11 7-1 17l11-3-1-11Z" fill="#ba583f" stroke="#6d3226" strokeWidth="1.5" />
          </g>
          <path d="M119 256c-2-12 24-18 32-10 5-13 29-10 30 3 5-15 30-15 32 1q1 12-14 11l-65 2q-16 1-15-7" stroke="#16161a" strokeWidth="2" />
          <path d="M152 247q-4 7-1 13m31-12q-3 6-1 12m-51-7-1 6m8-6v7m22-8-1 7m8-7v7m24-8-1 7m8-7v7" fill="none" stroke="#81766c" strokeWidth="1.5" opacity=".68" />

          <g className="avatar-head" transform="translate(23 -3) rotate(5 170 110) scale(.91 .94)">
            <g className="avatar-ear">
              <path d="M111 106q-14-34-3-71 3-7 12 1l38 34Z" fill="#2b292b" />
              <path d="M117 88q-7-19-4-43l29 28Z" fill="#98665a" />
              <path d="m114 60 8 18-2-14 12 11-3-9" fill="none" stroke="#e5b38c" strokeWidth="1.5" />
            </g>
            <path d="M184 63q32-41 39-39 10 1 6 66Z" fill="#353235" />
            <path d="m198 63 23-27q4 11 0 43Z" fill="#a86d57" />
            <path d="m207 63 9-13-4 14 8-7-2 12" fill="none" stroke="#f6c298" strokeWidth="1.5" />
            <path id="cat-cheeks" d="M105 104Q107 69 156 59l-6-4 17 3-4-5 18 5q46-3 54 37l6 7-5-1 9 14-8-2 5 10-9-2q-15 31-58 36l-19 4 4-4q-36 0-51-21l-11 1 6-7-12-1 11-10-8 1Z" />
            <use href="#cat-cheeks" fill="url(#cat-pencil)" />
            <g fill="none" stroke="#e8d8bd">
              <path d="m112 88 18-15-7 10 18-14m6 26 7-5m42-5 8-1m-80 51 8 5-4-5 10 5m82-66 8 12-1-6 6 13" opacity=".43" strokeWidth="1.5" />
              <path d="M147 126q-26-7-58-1m59 6q-31-1-57 12m58-7-42 15m107-32q25-15 45-14m-43 19q29-9 48-5m-49 10 36 4" stroke="var(--cat-whisker)" strokeWidth="1.4" />
            </g>
            <g transform="rotate(-6 181 106)">
              <g className="avatar-eyes">
                <use href="#cat-lids" fill="url(#cat-amber)" stroke="#141316" strokeWidth="2.6" />
                <g clipPath="url(#cat-gaze)">
                  <g className="avatar-pupils" fill="#161518">
                    <ellipse cx="157" cy="107" rx="3.2" ry="11" />
                    <ellipse cx="211" cy="107" rx="3.2" ry="11" />
                    <path d="M159 106h1m52 0h1" stroke="#fff5d3" strokeWidth="2.5" />
                  </g>
                </g>
              </g>
            </g>
            <path d="M177 116q6-3 12-1l-5 5Z" fill="#ba8374" />
            <path d="M184 120v4l-9 3m9-3 8 1" stroke="#c6b5a4" strokeWidth="1.5" fill="none" />
          </g>
        </g>
      </svg>
    </button>
  );
}
