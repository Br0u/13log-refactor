"use client";

import React, { useState } from "react";
import pencil from "../../public/images/home/black-cat-pencil.webp";

// Each moving part uses a different rectangle of the same double-resolution drawing.
function PencilLayer({ crop: [left, top, width, height], x, y }) {
  return (
    <svg x={x} y={y} width={width} height={height} overflow="hidden">
      <use href="#cat-pencil" x={-left} y={-top} />
    </svg>
  );
}

export default function HomeAvatar() {
  const [ready, setReady] = useState(false);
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
          <image
            id="cat-pencil"
            href={pencil.src}
            width="344"
            height="478"
            onLoad={() => setReady(true)}
            ref={image => {
              // A cached sheet may finish loading before hydration attaches onLoad.
              if (!ready) image?.decode?.().then(() => setReady(true)).catch(() => {});
            }}
          />
          <linearGradient id="cat-amber" x2="0" y2="1">
            <stop stopColor="#6c381e" />
            <stop offset=".48" stopColor="#d7924a" />
            <stop offset="1" stopColor="#ffe3a2" />
          </linearGradient>
          <path id="cat-lids" d="M155 96q17-4 39 4-18 16-39-4Zm62 6q11-7 25-4-10 16-25 4Z" />
          <clipPath id="cat-gaze">
            <use className="avatar-eyes" href="#cat-lids" />
          </clipPath>
        </defs>

        <g className="avatar-books">
          <PencilLayer crop={[0, 380, 344, 98]} x={0} y={246} />
        </g>
        <g className="avatar-cat" visibility={ready ? "visible" : "hidden"}>
          <path d="M82 263q68-14 171-5-30 6-171 5" fill="#32251d" opacity=".64" />
          <path d="M87 264l152-4m-134 5 67-2m-54-1 124-3" stroke="#211d1a" opacity=".5" />
          <g className="avatar-tail">
            <PencilLayer crop={[186, 100, 112, 106]} x={32} y={164} />
            <g className="avatar-tail-tip">
              <PencilLayer crop={[186, 208, 96, 97]} x={24} y={111} />
            </g>
          </g>
          <g className="avatar-breath">
            <PencilLayer crop={[0, 126, 184, 168]} x={80} y={104} />
            <g className="avatar-ribbon">
              <PencilLayer crop={[268, 307, 72, 72]} x={80} y={120} />
            </g>
            <PencilLayer crop={[0, 296, 120, 48]} x={116} y={120} />
          </g>
          <PencilLayer crop={[124, 307, 120, 40]} x={128} y={228} />

          <g className="avatar-head">
            <g className="avatar-ear">
              <PencilLayer crop={[176, 0, 80, 96]} x={110} y={0} />
            </g>
            <PencilLayer crop={[258, 0, 80, 96]} x={192} y={0} />
            <PencilLayer crop={[0, 0, 176, 124]} x={96} y={36} />
            <use className="avatar-eyes" href="#cat-lids" fill="none" stroke="#191516" strokeWidth="2.3" />
            <g clipPath="url(#cat-gaze)">
              <use href="#cat-lids" fill="url(#cat-amber)" />
              <g className="avatar-pupils" fill="#191617">
                <path d="M179 91q-7 8 1 17 5-11-1-17Zm53 2q-6 8 0 16 5-9 0-16Z" />
                <path d="M182 99h1m50 2h1" stroke="#fff6dc" strokeWidth="2.4" />
              </g>
            </g>
            <path d="M155 96q17-4 39 4m23 2q11-7 25-4" stroke="#161313" strokeWidth="2.4" fill="none" />
            <path d="M200 116q9-3 18 0l-8 7Z" fill="#563f38" stroke="#1b1717" strokeWidth="1.6" />
            <path d="M202 116q5-2 11 0" stroke="#dfbca1" strokeWidth="1.3" fill="none" />
            <path d="M210 122v5l-12 4m12-4 9 2" stroke="#161415" strokeWidth="2.1" fill="none" />
            <path d="M188 116h.5m5 3h.5m-9 3h.5m41-6h.5m-4 3h.5m8 1h.5" stroke="#d1b490" opacity=".64" strokeWidth="1.35" />
            <g className="avatar-whiskers" fill="none" stroke="var(--cat-whisker)">
              <path d="M190 120Q151 108 98 124m92 0q-55-8-95 19m97-16q-44 2-76 30m107-37q25-5 54 3m-53 0q27 0 58 17m-59-14q22 5 42 25" />
              <path d="M187 122q-50-9-84 9m84-4q-46 5-61 20m100-26q27-3 47 8m-86-40q-9-23-29-32m71 32q3-13 15-20" strokeWidth=".65" opacity=".75" />
            </g>
          </g>
        </g>
      </svg>
    </button>
  );
}
