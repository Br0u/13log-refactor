"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import styles from "./linjian.module.css";

const media = "/media/living-ascii/linjian";
const modes = [
  { id: "original", label: "原片" },
  { id: "flow", label: "流动", animated: true },
  { id: "ascii", label: "ASCII", animated: true },
];
const scene = "深色树枝围着远处一片被照亮的针叶林";

function ForestMotion({ mode }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const poster = `${media}-${mode.id}.webp`;

  useEffect(() => {
    const video = ref.current;
    return () => {
      if (!video.paused) video.pause();
    };
  }, []);

  async function togglePlayback() {
    const video = ref.current;
    if (!video.paused) {
      video.pause();
      return;
    }

    if (video.error || !video.hasAttribute("src")) video.src = `${media}-${mode.id}.mp4`;
    setError(false);
    try {
      await video.play();
    } catch (reason) {
      if (ref.current === video && reason?.name !== "AbortError") setError(true);
    }
  }

  return (
    <>
      <div className={styles.frame}>
        <video
          ref={ref}
          poster={poster}
          aria-label={`${scene}，${mode.label}版`}
          preload="none"
          muted
          playsInline
          loop
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => {
            setPlaying(false);
            setError(true);
          }}
        />
        <button type="button" className={styles.play} onClick={togglePlayback}>
          {playing ? <Pause aria-hidden="true" size={16} /> : <Play aria-hidden="true" size={16} />}
          {playing ? "暂停" : "播放"}
        </button>
      </div>
      {error && <p className={styles.error} role="status">视频暂时无法播放，可以再试一次。</p>}
    </>
  );
}

export default function ForestStudy() {
  const [mode, setMode] = useState(modes[2]);

  return (
    <figure className={styles.figure}>
      <div className={styles.modes} role="group" aria-label="切换林间画面">
        {modes.map((option) => (
          <button
            type="button"
            key={option.id}
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {mode.animated ? <ForestMotion key={mode.id} mode={mode} /> : (
        <div className={styles.frame}>
          <img src={`${media}-original.webp`} width="920" height="542" alt={scene} />
        </div>
      )}
      <figcaption className={styles.caption}>
        <span>摄影 Brou</span>
        <a href="https://github.com/yusen-dev/living-ascii">字符渲染 living-ascii</a>
      </figcaption>
    </figure>
  );
}
