"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "framer-motion";
import SiteAtmosphere from "../../app/components/SiteAtmosphere";
import styles from "../../app/about/about.module.css";

export default function AboutScroll({ children }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [completed, setCompleted] = useState(false);
  const target = useMotionValue(0);
  const progress = useSpring(target, { stiffness: 150, damping: 32, mass: .85 });
  useMotionValueEvent(progress, "change", (value) => {
    setOpen(value >= .94);
    if (value >= 1 && target.get() === 1) {
      // Client-side navigation keeps the document; a reload creates a fresh one.
      document.documentElement.dataset.aboutScrollOpened = "true";
      setCompleted(true);
    }
  });
  useEffect(() => {
    setReady(true);
    if (document.documentElement.dataset.aboutScrollOpened) {
      setCompleted(true);
      return;
    }
    if (reduceMotion || completed) return;
    const track = ref.current;
    // Reloading halfway down the page must not count the restored offset as a gesture.
    let startY = Math.max(0, window.scrollY);
    let distance;
    const measure = () => {
      distance = Math.max(1, track.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
    };
    const onScroll = () => {
      // Once the bottom rod is released, let the spring finish even on a quick reversal.
      if (target.get() === 1) return;
      const y = Math.max(0, window.scrollY);
      startY = Math.min(startY, y);
      target.set(Math.min(1, (y - startY) / distance));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    observer.observe(track.parentElement);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
    };
  }, [completed, reduceMotion, target]);
  const fullyOpen = completed || reduceMotion;
  const animated = ready && !fullyOpen;

  return (
    <div ref={ref} className={styles.scrollTrack} data-scroll-animated={animated || undefined} data-scroll-static={(ready && fullyOpen) || undefined}>
      <svg className={styles.cord} viewBox="0 0 320 48" fill="none" aria-hidden="true">
        <path d="M44 48Q95 33 157 6Q160 4 163 6Q225 33 276 48" stroke="currentColor" strokeWidth="2" />
        <circle cx="160" cy="6" r="5" fill="#584433" stroke="#c6a565" />
        <circle cx="159" cy="5" r="2" fill="#efd5a0" />
      </svg>
      <motion.div className={styles.scrollFrame} style={animated ? { "--unroll": progress } : undefined}>
        <div className={styles.batten} aria-hidden="true" />
        <div className={styles.silk}>
          <div className={styles.painting}>
            <SiteAtmosphere scene="scroll" placement="scroll" enabled={ready && (fullyOpen || open)} />
            {children}
          </div>
        </div>
        <div className={styles.roller} aria-hidden="true">
          <div className={styles.spindle} />
        </div>
      </motion.div>
    </div>
  );
}
