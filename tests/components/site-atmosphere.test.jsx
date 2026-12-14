// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import AmbientVideo from "../../app/components/AmbientVideo";
import SiteAtmosphere from "../../app/components/SiteAtmosphere";

function trackPlayback({ reduced = false } = {}) {
  const media = Object.assign(new EventTarget(), { matches: !reduced });
  const mobile = Object.assign(new EventTarget(), { matches: false });
  let intersect;
  let playing = false;

  vi.stubGlobal("matchMedia", (query) => query.startsWith("(max-width:") ? mobile : media);
  vi.stubGlobal("IntersectionObserver", class {
    constructor(callback) {
      intersect = callback;
    }
    observe() {}
    disconnect() {}
  });
  vi.spyOn(document, "hidden", "get").mockReturnValue(false);
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(() => !playing);
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async () => { playing = true; });
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => { playing = false; });
  return { media, mobile, visibility: (isIntersecting) => intersect([{ isIntersecting }]), play, pause };
}

afterEach(() => {
  cleanup();
  document.body.classList.remove("dark");
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("site atmosphere media", () => {
  it("waits for visibility and requests only the selected theme and viewport asset", async () => {
    const playback = trackPlayback();
    const { container } = render(<AmbientVideo scene="photos" />);
    const video = container.querySelector("video");

    expect(video.getAttribute("src")).toBeNull();
    act(() => playback.visibility(true));
    expect(video.getAttribute("src")).toBe("/media/living-ascii/site/photos-day.mp4");
    expect(playback.play).toHaveBeenCalledOnce();

    await act(async () => { document.body.classList.add("dark"); });
    expect(video.getAttribute("src")).toBe("/media/living-ascii/site/photos-night.mp4");

    act(() => {
      playback.mobile.matches = true;
      playback.mobile.dispatchEvent(new Event("change"));
    });
    expect(video.getAttribute("src")).toBe("/media/living-ascii/site/photos-mobile-night.mp4");
    act(() => playback.visibility(false));
    expect(playback.pause).toHaveBeenCalledOnce();
  });

  it("keeps the still image while data saver is on and responds to changes", () => {
    const playback = trackPlayback();
    const connection = Object.assign(new EventTarget(), { saveData: true });
    vi.stubGlobal("navigator", { connection });
    const { container } = render(<AmbientVideo scene="home" />);
    act(() => playback.visibility(true));
    expect(container.querySelector("video").hasAttribute("src")).toBe(false);
    connection.saveData = false;
    act(() => connection.dispatchEvent(new Event("change")));
    expect(playback.play).toHaveBeenCalledOnce();
  });

  it("selects a still of the full artwork without requesting video with reduced motion", async () => {
    const playback = trackPlayback({ reduced: true });
    const { container } = render(<SiteAtmosphere scene="paper" />);
    act(() => playback.visibility(true));
    await act(async () => { document.body.classList.add("dark"); });
    const video = container.querySelector("video");
    expect(video.getAttribute("src")).toBeNull();
    expect(video.parentElement.style.getPropertyValue("--atmosphere-night")).toBe('url("/media/living-ascii/site/paper-night.webp")');
    expect(video.parentElement.style.getPropertyValue("--atmosphere-mobile-night")).toBe('url("/media/living-ascii/site/paper-mobile-night.webp")');
    expect(playback.play).not.toHaveBeenCalled();
  });

  it("retains the displayed frame across a loop and while video is outside the viewport", () => {
    const playback = trackPlayback();
    const { container } = render(<AmbientVideo scene="home" />);
    const video = container.querySelector("video");
    expect(video.loop).toBe(true);

    act(() => playback.visibility(true));
    fireEvent.playing(video);
    fireEvent.ended(video);
    expect(video.hasAttribute("data-frame-ready")).toBe(true);

    video.currentTime = 2;
    act(() => playback.visibility(false));
    expect(playback.pause).toHaveBeenCalledOnce();
    expect(video.hasAttribute("data-frame-ready")).toBe(true);
    expect(video.currentTime).toBe(2);

    act(() => playback.visibility(true));
    expect(playback.play).toHaveBeenCalledTimes(2);
  });
});
