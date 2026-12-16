import React from "react";

// Keep the shortcut drawings legible at 20px with a second, lighter pencil line.
export function ShortcutIcon({ name, className = "button-icon" }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 28 28" width="24" height="24"
      fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {name === "book" && (
        <>
          <path d="M14 8Q9 4 2.5 5.5L3 20Q9 19 14 22Q18 19 25 19L25.5 4.5Q19 4 14 8L13.8 21" />
          <path d="M5 9l5 1m-5 3 4.5.7M2 22q7-.7 12 2 5-3 12-3" opacity=".65" strokeWidth="1.2" />
          <path d="M18 6l-.4 8 2-2 1.6 1.4.4-8.3" className="pencil-accent" />
        </>
      )}
      {name === "portrait" && (
        <>
          <path d="M8.5 9C8 1 21 1 20 10Q19 16 14 16Q9 15.5 8.5 9ZM3 24Q4 18 11 17M17 17Q23 18 25 23L5 24" />
          <path d="M7.6 9Q7 2 15 2.5Q21 3 20.5 9L16 6Q13 9 7.6 9Z" fill="currentColor" />
          <path d="M11 17l3 3 3-3" className="pencil-accent" />
          <path d="M5 22l3-3m0 3 3-3m4 6 8-.5" strokeWidth="1.2" opacity=".65" />
        </>
      )}
      {name === "camera" && (
        <>
          <path d="M3 9L9 8 11 5 17 4.5 19 7.5 25 7 26 21 3.5 23 2 9Z" />
          <path d="M14 10C21 9 21 19 15 20C8 21 7 10 14 10ZM6 6l2-.3" />
          <path d="M12 15q0-2 2-2M4 20l3-4m-1 5 2-3M8 24l12-1" strokeWidth="1.2" opacity=".7" />
          <path d="M21 11l1.2-.2" className="pencil-accent" strokeWidth="2.6" />
        </>
      )}
    </svg>
  );
}

export function PencilBackArrow() {
  return (
    <svg aria-hidden="true" width="26" height="14" viewBox="0 0 29 14" fill="none" stroke="currentColor" strokeLinecap="round">
      <path d="M26 8Q13 6 3 8M10 2 2 8l7 4" strokeWidth="1.5" />
      <path d="M26 9Q14 7 6 9" opacity=".5" />
    </svg>
  );
}

export function PencilThemeIcons() {
  return (
    <svg className="theme-sketch" aria-hidden="true" viewBox="0 0 28 28" width="25" height="25"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <g className="theme-sketch__moon">
        <path pathLength="1" d="M12.5 3Q2 6 4 16C6 26 20 28 24 16C15 20 8 12 12.5 3Z" />
        <path d="M6 16l3-5m-2 8 3-5m-1 7 3-5m0 6 2-4M3 13Q2 9 7 5" strokeWidth="1.15" opacity=".65" />
        <path className="pencil-accent" d="M19 3q0 5-4 5 4 0 4 4 1-4 5-4-5 0-5-5Z" strokeWidth="1.35" />
      </g>
      <g className="theme-sketch__sun">
        <path pathLength="1" d="M13 7C22 6 24 20 15 21C5 23 4 8 14 7" />
        <path d="M9 15l3-5m-2 8 5-8m-2 9 4-6m-1 5 2-3M6 13Q6 8 11 7" strokeWidth="1.15" opacity=".7" />
        <path className="pencil-accent" d="M13 1l.5 3M20 3l-1 2m6 2-3 2m2 5 3-.3M22 19l3 2m-6 1 1.3 3M14 24v3M9 22l-2 3m-2-6-3 2m2-7-3-.4m5-5L3 7m6-2L7 2" />
      </g>
    </svg>
  );
}
