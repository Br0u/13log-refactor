"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";

interface LocationMapProps {
  location?: string;
  coordinates?: string;
  className?: string;
  center?: [number, number];
  zoom?: number;
  viewport?: "desktop" | "mobile";
}

const MOBILE_MAP_QUERY = "(max-width: 960px)";
const DEFAULT_CENTER: [number, number] = [-79.3832, 43.6532];

function subscribeMobileViewport(listener: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const query = window.matchMedia(MOBILE_MAP_QUERY);
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }

  query.addListener(listener);
  return () => query.removeListener(listener);
}

function getMobileViewportSnapshot() {
  return typeof window !== "undefined"
    && typeof window.matchMedia === "function"
    && window.matchMedia(MOBILE_MAP_QUERY).matches;
}

function getServerViewportSnapshot() {
  return false;
}

function ActiveLocationMap({
  location = "Toronto, ON",
  coordinates = "43.6532° N, 79.3832° W",
  className,
  center = DEFAULT_CENTER,
  zoom = 11.2,
}: Omit<LocationMapProps, "viewport">) {
  const [nearViewport, setNearViewport] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;
    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }

    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      visibility.disconnect();
      setNearViewport(true);
    }, { rootMargin: "400px 0px" });
    visibility.observe(container);
    return () => visibility.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport || !mapContainerRef.current || mapInstanceRef.current) return;

    let cancelled = false;
    let observer: ResizeObserver | null = null;

    const markerRoot = document.createElement("div");
    markerRoot.className = "location-map__ring absolute left-0 top-0";
    markerRoot.setAttribute("aria-hidden", "true");

    (async () => {
      const maplibre = await import("maplibre-gl");
      if (cancelled || !mapContainerRef.current || mapInstanceRef.current) return;

      const map = new maplibre.Map({
        container: mapContainerRef.current,
        style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
        center,
        zoom,
        pitch: 0,
        bearing: 0,
        fadeDuration: 0,
        attributionControl: false,
        interactive: false,
      });

      const marker = new maplibre.Marker({ element: markerRoot, anchor: "center" }).setLngLat(center).addTo(map);

      map.once("load", () => map.resize());
      observer = new ResizeObserver(() => map.resize());
      observer.observe(mapContainerRef.current);

      mapInstanceRef.current = map;
      markerRef.current = marker;
    })();

    return () => {
      cancelled = true;
      if (observer) observer.disconnect();
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [nearViewport]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.resize();
    mapInstanceRef.current.jumpTo({ center, zoom, pitch: 0, bearing: 0 });
    if (markerRef.current) {
      markerRef.current.setLngLat(center);
    }
  }, [center, zoom]);

  return (
    <figure className={className} aria-label={location}>
      <div ref={mapContainerRef} className="location-map__surface relative w-full overflow-hidden" />
      <figcaption>
        <span>{coordinates}</span>
        <span>
          © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>
          {" · "}© <a href="https://carto.com/attributions">CARTO</a>
        </span>
      </figcaption>
    </figure>
  );
}

export function LocationMap({ viewport, ...props }: LocationMapProps) {
  const isMobileViewport = useSyncExternalStore(
    subscribeMobileViewport,
    getMobileViewportSnapshot,
    getServerViewportSnapshot,
  );
  const isActive = viewport === "mobile"
    ? isMobileViewport
    : viewport === "desktop"
      ? !isMobileViewport
      : true;

  return isActive ? <ActiveLocationMap {...props} /> : null;
}
