// Content Explorer Data Structure
// Replace categories and items with your own content

export interface Category {
    id: string;
    name: string;
    description: string;
    color: string;
    items: number[];
}

export interface Item {
    id: number;
    categoryId: string;
    name: string;
    description: string;
    aliases?: string[];
}

// Sample data - replace with your content
export const categories: Category[] = [
    {
        id: 'category-1',
        name: 'Category A',
        description: 'First main category',
        color: '#4a9eff',
        items: [1, 2, 3],
    },
    {
        id: 'category-2',
        name: 'Category B',
        description: 'Second main category',
        color: '#ff6b9d',
        items: [4, 5, 6],
    },
    {
        id: 'category-3',
        name: 'Category C',
        description: 'Third main category',
        color: '#ffaa33',
        items: [7, 8, 9],
    },
];

export const items: Item[] = [
    { id: 1, categoryId: 'category-1', name: 'Item 1', description: 'First item' },
    { id: 2, categoryId: 'category-1', name: 'Item 2', description: 'Second item' },
    { id: 3, categoryId: 'category-1', name: 'Item 3', description: 'Third item' },
    { id: 4, categoryId: 'category-2', name: 'Item 4', description: 'Fourth item' },
    { id: 5, categoryId: 'category-2', name: 'Item 5', description: 'Fifth item' },
    { id: 6, categoryId: 'category-2', name: 'Item 6', description: 'Sixth item' },
    { id: 7, categoryId: 'category-3', name: 'Item 7', description: 'Seventh item' },
    { id: 8, categoryId: 'category-3', name: 'Item 8', description: 'Eighth item' },
    { id: 9, categoryId: 'category-3', name: 'Item 9', description: 'Ninth item' },
];

// Helper functions
export const toSlug = (name: string): string =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const getCategoryById = (id: string) => categories.find(c => c.id === id);
export const getItemById = (id: number) => items.find(i => i.id === id);
export const getItemsByCategoryId = (categoryId: string) => items.filter(i => i.categoryId === categoryId);
export const getItemBySlug = (categoryId: string, slug: string) =>
    items.find(i => i.categoryId === categoryId && toSlug(i.name) === slug);
