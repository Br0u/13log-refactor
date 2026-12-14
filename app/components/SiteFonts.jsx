"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function SiteFonts({ fonts }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Inserting the styles after hydration lets the browser paint with local fallbacks.
  if (!mounted) return null;
  const calligraphy = ["/", "/about", "/playzone/linjian"].includes(pathname);
  return (
    <>
      <link rel="stylesheet" href={fonts.mono} />
      {pathname !== "/" && <link rel="stylesheet" href={fonts.serif} />}
      {calligraphy && <link rel="stylesheet" href={fonts.calligraphy} />}
      {pathname.startsWith("/posts/") && <link rel="stylesheet" href={fonts.caption} />}
    </>
  );
}
