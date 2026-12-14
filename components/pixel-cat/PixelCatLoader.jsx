"use client";

import React, { lazy, Suspense, useEffect, useState } from "react";
import { storageGet } from "../../lib/pixel-cat/catalog.mjs";

const PixelCat = lazy(() => import("./PixelCat"));

export default function PixelCatLoader() {
  const [start, setStart] = useState(null);

  useEffect(() => {
    if (start) return;
    if (storageGet()) {
      setStart("resume");
      return;
    }
    const summon = () => setStart("summon");
    window.addEventListener("pixel-cat:summon", summon);
    return () => window.removeEventListener("pixel-cat:summon", summon);
  }, [start]);

  if (!start) return null;
  return (
    <Suspense fallback={null}>
      <PixelCat summonOnMount={start === "summon"} />
    </Suspense>
  );
}
