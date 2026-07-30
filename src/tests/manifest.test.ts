import { describe, expect, it } from 'vitest';
import { categories, getItemById, items } from '../data';
import { relationships } from '../data/relationships';

describe('atlas manifest', () => {
    it('has eight ordered categories and a populated 55-page spine', () => {
        expect(categories).toHaveLength(8);
        expect(items).toHaveLength(55);
        expect(categories.map((category) => category.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
        expect(items.every((page) => page.summary.length > 20 && page.contentPath.endsWith('.md'))).toBe(true);
    });

    it('has unique stable IDs and slugs with valid ownership', () => {
        expect(new Set(items.map((page) => page.id)).size).toBe(items.length);
        expect(new Set(items.map((page) => `${page.categoryId}/${page.slug}`)).size).toBe(items.length);
        const categoryIds = new Set(categories.map((category) => category.id));
        expect(items.every((page) => categoryIds.has(page.categoryId))).toBe(true);
        expect(categories.every((category) => category.items.every((id) => getItemById(id)))).toBe(true);
    });

    it('keeps every typed relation resolvable', () => {
        expect(relationships.length).toBeGreaterThan(12);
        expect(relationships.every((edge) => getItemById(edge.source) && getItemById(edge.target))).toBe(true);
    });
});

