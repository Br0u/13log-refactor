import React from "react";

// Hand-lettered at a slight incline. Short, lighter strokes retrace the downstrokes.
export default function RailWordmark() {
  return (
    <svg
      className="blog-rail__wordmark"
      viewBox="0 -2 221 50"
      width="141"
      height="32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <title>My little world</title>
      <g transform="rotate(-3 105 24)">
        {/* My */}
        <path d="M3.5 30Q5 21 8 8C9 5 10 20 13 26C15 24 21 10 25 7Q25 13 23 22Q22 29 25 30" />
        <path d="M31 17C29 24 29 30 32 30Q36 30 42 17C41 25 39 40 32 41C26 41 31 34 44.5 28" />
        {/* little */}
        <path d="M53 25C59 20 66 6 61 6C56 6 50 42 64 26M66 18Q62 37 73 25M68 11l.3-1" />
        <path d="M78 10C75 22 70 39 83 26M89 9C85 21 81 38 94 25M70 19Q82 17 94 17" />
        <path d="M94 25C101 18 106 5 102 5C97 5 90 41 105 25C114 25 117 15 111 17C105 18 101 39 119 26" />
        {/* world */}
        <path d="M127 17C125 34 128 34 135 20Q135 38 145 18" />
        <path d="M155 18C149 15 143 29 149 30C156 32 160 15 154 18Q154 23 163 19" />
        <path d="M163 17L161 30Q165 16 171 18M172 25C179 18 184 5 180 5C175 5 168 40 182 25" />
        <path d="M192 20C187 13 178 27 183 30C189 32 194 17 196 8Q190 37 199 27" />
        <path
          strokeWidth="1.1"
          opacity=".52"
          d="M5 29L9 10M22 19l-1 8M40 22q-1 9-5 14M55 18l-1 9M75 14l-3 13M88 10l-4 16M98 12l-3 12M106 23l-1 4M128 20l.4 7M150 20l-2 5M176 14l-3 10M194 10l-3 16"
        />
        <path className="pencil-accent" strokeWidth="2" d="M210 8l2 5 5 .3-4 3.5 1.3 5-4.7-2.8-4 3 1.5-5-3.7-3 5-.7Z" />
      </g>
    </svg>
  );
}
