import { describe, expect, it } from 'vitest';
import { items } from '../data';
import { buildUrl, parseUrl } from '../hooks/useRouteSync';

describe('route round-trips', () => {
    it('round-trips every canonical page', () => {
        for (const page of items) {
            const url = buildUrl({ contentType: 'item', categoryId: page.categoryId, itemId: page.id });
            expect(url).toBe(`/${page.categoryId}/${page.slug}`);
            expect(parseUrl(url)).toMatchObject({ contentType: 'item', categoryId: page.categoryId, itemId: page.id });
        }
    });

    it('parses atlas, graph, and field-note routes', () => {
        expect(parseUrl('/')).toEqual({ contentType: 'master-index' });
        expect(parseUrl('/graph')).toEqual({ contentType: 'item-graph' });
        expect(parseUrl('/explorations/test-note')).toEqual({ contentType: 'exploration', explorationSlug: 'test-note' });
    });
});

