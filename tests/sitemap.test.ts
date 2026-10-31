import { describe, expect, test } from 'bun:test';
import { isSitemapRouteIncluded, sitemapXML } from '../src/lib/sitemap';
import type { AnyRoute } from '@tanstack/react-router';

describe('Public discovery boundaries', () => {
  test('private subtrees cannot be advertised by a child route', () => {
    const parent = { options: { staticData: { sitemap: 'exclude-subtree' } } } as unknown as AnyRoute;
    const child = { options: { staticData: { sitemap: true } }, parentRoute: parent } as unknown as AnyRoute;
    expect(isSitemapRouteIncluded(child)).toBe(false);
  });
  test('noindex routes stay out of discovery', () => {
    const route = { options: { staticData: { sitemap: false } } } as unknown as AnyRoute;
    expect(isSitemapRouteIncluded(route)).toBe(false);
  });
  test('XML uses the published origin without invented change dates', () => {
    const xml = sitemapXML('https://naatsi.lovable.app', [{ path: '/' }, { path: '/sobre' }]);
    expect(xml).toContain('<loc>https://naatsi.lovable.app/sobre</loc>');
    expect(xml).not.toContain('<lastmod>');
    expect(() => sitemapXML('https://naatsi.lovable.app', [{ path: '/buscar?q=private' }])).toThrow();
  });
});