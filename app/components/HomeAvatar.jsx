"use client";

import React, { useEffect, useState } from "react";
import { decodedImage } from "./client-enhancements/decodedImage";
import hover from "../../public/images/home/avatar-cats-pencil-hover.webp";

function currentPose() {
  return document.body.classList.contains("dark") ? "night" : "day";
}

export default function HomeAvatar({ images, largeQuery }) {
  const [pose, setPose] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // CSS handles the initial paint, including a saved dark preference.
    let visible = currentPose();
    setPose(visible);
    let requested = visible;
    let disposed = false;
    const observer = new MutationObserver(() => {
      const next = currentPose();
      if (requested === next) return;
      requested = next;
      if (visible === next) return;

      const size = window.matchMedia(largeQuery).matches ? "large" : "small";
      decodedImage(images[next][size]).then(() => {
        if (disposed || requested !== next) return;
        visible = next;
        setPose(next);
      }).catch(() => {
        // Leave the previous pose in place. A later toggle can retry.
      });
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [images, largeQuery]);

  function prepareHover(event) {
    if (ready || document.body.classList.contains("dark")) return;
    if (event.pointerType === "touch") return;
    if (event.type === "focus" && !event.currentTarget.matches(":focus-visible")) return;
    decodedImage(hover.src).then(() => setReady(true)).catch(() => {
      // A later pointer entry can retry the optional pose.
    });
  }

  return (
    <button
      type="button"
      className="profile-avatar pixel-cat-summon"
      data-cat-home
      data-pose={pose}
      aria-label="叫小猫出门"
      style={ready ? { "--avatar-hover": `url("${hover.src}")` } : undefined}
      onPointerEnter={prepareHover}
      onFocus={prepareHover}
      onClick={() => window.dispatchEvent(new CustomEvent("pixel-cat:summon"))}
    />
  );
}
