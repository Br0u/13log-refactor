// @vitest-environment jsdom
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { motionValue } from 'motion-dom';

vi.mock('framer-motion', () => ({
  useReducedMotion: vi.fn(),
  useMotionValue: (initial) => React.useMemo(() => motionValue(initial), []),
  useSpring: vi.fn(),
  useMotionValueEvent: (value, event, handler) =>
    React.useEffect(() => value.on(event, handler), [value, event, handler]),
  motion: { div: ({children, ...props}) => <div {...props}>{children}</div> },
}));
import {useReducedMotion, useSpring} from 'framer-motion';
import AboutScroll from '../../components/about/AboutScroll';

function scrollToY(y) {
  act(() => {
    vi.stubGlobal('scrollY', y);
    window.dispatchEvent(new Event('scroll'));
  });
}

beforeEach(() => {
  useReducedMotion.mockReturnValue(false);
  useSpring.mockImplementation(target => target);
  vi.stubGlobal('innerHeight', 900);
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({bottom: 1256 - window.scrollY}));
});
afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.aboutScrollOpened;
  vi.clearAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('About scroll', () => {
  it('shows the full note without animation when reduced motion is enabled', () => {
    useReducedMotion.mockReturnValue(true);
    render(<AboutScroll><p>卷中小记</p></AboutScroll>);
    expect(screen.getByText('卷中小记')).toBeTruthy();
    expect(document.querySelector('[data-scroll-static]')).not.toBeNull();
    expect(document.querySelector('[data-scroll-animated]')).toBeNull();
  });

  it('follows the first scroll and requests the artwork near the end', () => {
    vi.stubGlobal('matchMedia', () => ({matches: true}));
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    const {container} = render(<AboutScroll />);
    const video = container.querySelector('video');
    const target = useSpring.mock.lastCall[0];
    expect(container.firstChild.hasAttribute('data-scroll-animated')).toBe(true);
    scrollToY(178);
    expect(target.get()).toBe(.5);
    scrollToY(0);
    expect(target.get()).toBe(0);
    scrollToY(330);
    expect(video.getAttribute('src')).toBeNull();
    scrollToY(340);
    expect(video.getAttribute('src')).toBe('/media/living-ascii/site/scroll-day.mp4');
    expect(video.loop).toBe(true);
  });

  it('finishes a released spring on reversal and stays open across scrolling, resizing and navigation', () => {
    const spring = motionValue(0);
    useSpring.mockReturnValue(spring);
    const view = render(<AboutScroll />);
    const target = useSpring.mock.lastCall[0];
    scrollToY(356);
    scrollToY(0);
    expect(target.get()).toBe(1);
    act(() => spring.set(1));
    expect(view.container.firstChild.hasAttribute('data-scroll-static')).toBe(true);
    scrollToY(800);
    act(() => window.dispatchEvent(new Event('resize')));
    scrollToY(0);
    view.unmount();
    const nextVisit = render(<AboutScroll />);
    expect(nextVisit.container.firstChild.hasAttribute('data-scroll-static')).toBe(true);
    nextVisit.unmount();
    delete document.documentElement.dataset.aboutScrollOpened; // a new document on reload
    const reload = render(<AboutScroll />);
    expect(reload.container.firstChild.hasAttribute('data-scroll-animated')).toBe(true);
  });

  it('waits for a new downward scroll when reloaded at a restored position', () => {
    vi.stubGlobal('scrollY', 510);
    render(<AboutScroll />);
    const target = useSpring.mock.lastCall[0];
    expect(target.get()).toBe(0);
    scrollToY(0);
    expect(target.get()).toBe(0);
    scrollToY(178);
    expect(target.get()).toBe(.5);
  });
});
