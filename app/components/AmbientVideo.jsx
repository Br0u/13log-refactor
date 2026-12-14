"use client";

import React, { useEffect, useRef, useState } from "react";
import { atmosphereAssetName, atmosphereBreakpoints, atmosphereDirectory } from "../../lib/site-atmosphere.mjs";

export default function AmbientVideo({ scene, enabled = true }) {
  const ref = useRef(null);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    if (!enabled || !window.matchMedia) return;

    const video = ref.current;
    const connection = navigator.connection;
    const media = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const breakpoint = atmosphereBreakpoints[scene];
    const mobile = breakpoint ? window.matchMedia(`(max-width: ${breakpoint}px)`) : null;
    let inView = typeof IntersectionObserver === "undefined";

    function syncPlayback() {
      if (!inView || document.hidden) {
        if (!video.paused) video.pause();
        return;
      }

      if (!media.matches || connection?.saveData) {
        if (!video.paused) video.pause();
        if (video.hasAttribute("src")) {
          setFrameReady(false);
          video.removeAttribute("src");
          video.load();
        }
        return;
      }

      const expectedSource = `${atmosphereDirectory}/${atmosphereAssetName(scene, {
        dark: document.body.classList.contains("dark"),
        mobile: mobile?.matches,
      })}`;
      if (video.getAttribute("src") !== expectedSource) {
        setFrameReady(false);
        video.src = expectedSource;
      } else if (!video.paused || video.error) {
        return;
      }
      video.play().catch(() => {
        // The static artwork is shown if playback is unavailable.
      });
    }

    const viewport = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncPlayback();
    });
    viewport?.observe(video);
    const theme = new MutationObserver(syncPlayback);
    theme.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    connection?.addEventListener?.("change", syncPlayback);
    media.addEventListener?.("change", syncPlayback);
    mobile?.addEventListener?.("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    syncPlayback();

    return () => {
      viewport?.disconnect();
      theme.disconnect();
      connection?.removeEventListener?.("change", syncPlayback);
      media.removeEventListener?.("change", syncPlayback);
      mobile?.removeEventListener?.("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      if (!video.paused) video.pause();
    };
  }, [enabled, scene]);

  return (
    <video
      ref={ref}
      className="site-atmosphere__video"
      aria-hidden="true"
      data-atmosphere={scene}
      data-frame-ready={frameReady ? "" : undefined}
      loop
      muted
      playsInline
      preload="none"
      onPlaying={() => setFrameReady(true)}
      onError={() => setFrameReady(false)}
    />
  );
}
