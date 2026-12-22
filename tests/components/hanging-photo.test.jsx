// @vitest-environment jsdom
import React from 'react';
import { expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import HangingPhoto from '../../components/about/HangingPhoto';

it('keeps the print fixed during scroll and pointer gestures and leaves the album link usable', () => {
  const photo = { caption: '林间', imageUrl: '/forest.webp', width: 840, height: 560 };
  render(<HangingPhoto photo={photo} index={0} />);
  const link = screen.getByRole('link', { name: '林间，查看相册' });
  expect(link.getAttribute('href')).toBe('/photos/random');
  expect(link.draggable).toBe(false);
  expect(screen.getByRole('img').draggable).toBe(false);

  fireEvent.scroll(window);
  fireEvent.pointerEnter(link, { pointerType: 'mouse' });
  fireEvent.pointerDown(link, { clientX: 0 });
  fireEvent.pointerMove(link, { clientX: 50 });
  fireEvent.pointerUp(link);
  expect(link.style.transform).toBe('');
  link.setAttribute('href', '#album');
  expect(fireEvent.click(link, { detail: 1 })).toBe(true);
  expect(fireEvent.click(link, { detail: 0 })).toBe(true);
});
