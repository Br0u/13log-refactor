"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { atmosphereAssetName, atmosphereBreakpoints, atmosphereDirectory } from "../../lib/site-atmosphere.mjs";
import AmbientVideo from "./AmbientVideo";

export default function SiteAtmosphere({ scene, placement, enabled = true }) {
  const pathname = usePathname();
  const breakpoint = atmosphereBreakpoints[scene];
  const still = (dark, mobile) => `url("${atmosphereDirectory}/${atmosphereAssetName(scene, { dark, mobile }).replace(/\.mp4$/, ".webp")}")`;
  const style = {
    "--atmosphere-day": still(false, false),
    "--atmosphere-night": still(true, false),
    ...(breakpoint && {
      "--atmosphere-mobile-day": still(false, true),
      "--atmosphere-mobile-night": still(true, true),
    }),
  };
  return (
    <div
      className={placement ? `site-atmosphere site-atmosphere--${placement}` : "site-atmosphere"}
      data-atmosphere-frame={scene}
      data-atmosphere-breakpoint={breakpoint || undefined}
      aria-hidden="true"
      style={style}
    >
      <AmbientVideo key={pathname} scene={scene} enabled={enabled} />
    </div>
  );
}
