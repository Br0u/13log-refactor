"use client";

import React, { useState } from "react";
import hover from "../../public/images/home/avatar-cats-pencil-hover.webp";

export default function HomeAvatar() {
  const [ready, setReady] = useState(false);

  // Keep the resting cats visible until the second pose has decoded.
  function prepareHover(event) {
    if (ready || document.body.classList.contains("dark")) return;
    if (event.pointerType === "touch") return;
    if (event.type === "focus" && !event.currentTarget.matches(":focus-visible")) return;
    const image = new Image();
    if (!image.decode) image.onload = () => setReady(true);
    image.src = hover.src;
    image.decode?.().then(() => setReady(true)).catch(() => {
      // A later pointer entry can retry the optional pose.
    });
  }

  return (
    <button
      type="button"
      className="profile-avatar pixel-cat-summon"
      data-cat-home
      aria-label="叫小猫出门"
      style={ready ? { "--avatar-hover": `url("${hover.src}")` } : undefined}
      onPointerEnter={prepareHover}
      onFocus={prepareHover}
      onClick={() => window.dispatchEvent(new CustomEvent("pixel-cat:summon"))}
    />
  );
}
