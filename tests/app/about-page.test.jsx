import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
vi.mock('../../app/components/HtmlContent', () => ({ default: ({html}) => <div dangerouslySetInnerHTML={{__html: html}} /> }));
vi.mock('../../components/ui/expand-map', () => ({ LocationMap: () => <div data-map>Toronto, Ontario</div> }));
vi.mock('../../components/about/AboutGuestbook', () => ({ default: () => <section>Guestbook</section> }));
vi.mock('../../lib/content', () => ({ getAboutPage: () => ({content: 'About body.\n<!-- photos -->\nAbout blog.'}), renderMarkdown: async s => `<p>${s}</p>` }));
vi.mock('../../lib/public-photos', () => ({
  getPublicPhotoAlbumBySlug: vi.fn(async () => ({
    photos: [
      { id: 'sunset', title: 'Sunset', imageUrl: '/images/gallery/IMG_4256.jpg' },
      { id: 'cat', title: 'Cat', imageUrl: '/images/gallery/IMG_8441.jpg' },
    ],
  })),
}));
import AboutPage from '../../app/about/page';
import { getPublicPhotoAlbumBySlug } from '../../lib/public-photos';
describe('About paper journal', () => {
  it('keeps the reading order, one map, selected photo links and guestbook', async () => {
    const html = renderToStaticMarkup(await AboutPage());
    expect(html).toContain('<h1');
    expect(html).toContain('Brou');
    expect(html).toContain('这个人很懒，什么也没有留下');
    expect(decodeURIComponent(html)).toContain('/pics/about/tx.jpg');
    expect(html.indexOf('id="about-body"')).toBeLessThan(html.indexOf('<h1'));
    expect(html).not.toContain('竹影潭下绿');
    expect(html).not.toContain('data-atmosphere-frame="scroll"');
    expect(html).not.toContain('href="#about-body"');
    expect(html).toContain('id="about-body"');
    expect(html).not.toMatch(/<article[^>]*tabindex/i);
    for (const copy of ['关于 / ABOUT', '向下展卷', '一些关于我的事', '这一方小天地', '此刻所在', '见字如面 / A LETTER', '未完，待续。']) {
      expect(html).not.toContain(copy);
    }
    expect((html.match(/data-map/g)||[])).toHaveLength(1);
    expect(html.indexOf('About body.')).toBeLessThan(html.indexOf('照片小记'));
    expect(html.indexOf('照片小记')).toBeLessThan(html.indexOf('About blog.'));
    expect(html.indexOf('About blog.')).toBeLessThan(html.indexOf('data-map'));
    expect(html.indexOf('data-map')).toBeLessThan(html.indexOf('Guestbook'));
    expect(html).toContain('href="/photos/random"');
    expect(html).toContain('data-format="wide"');
    expect(html).toContain('data-format="group"');
    expect(html).toContain('/images/about/diary/IMG_4256.webp');
    expect(html).toContain('/images/about/diary/IMG_8441.webp');
    expect(html).not.toContain('/images/about/diary/R0001640.webp');
    expect(html).not.toContain('/images/gallery/');
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain('about-note-layout');
  });
  it('omits missing or unpublished photographs without losing the note', async () => {
    getPublicPhotoAlbumBySlug.mockResolvedValueOnce(null);
    const html = renderToStaticMarkup(await AboutPage());
    expect(html).not.toContain('aria-label="照片小记"');
    expect(html).toContain('About body.');
    expect(html).toContain('Guestbook');
  });
});
