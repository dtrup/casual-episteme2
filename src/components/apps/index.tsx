import type { ComponentType } from 'react';

/**
 * Interactive App Registry
 *
 * Register interactive app components for categories or individual items.
 * Apps appear as playable simulations/tools accessible from the sidebar.
 *
 * To add an app:
 * 1. Create your component in src/components/apps/your-category/YourApp.tsx
 * 2. Import it here
 * 3. Add it to the appropriate registry below
 *
 * Example:
 *   import { MyApp } from './my-category/MyApp';
 *   categoryAppRegistry['my-category'] = MyApp;
 *   patternAppRegistry[42] = MyApp;  // for a specific item
 */

/** Registry mapping categoryId to its interactive app component */
export const categoryAppRegistry: Record<string, ComponentType> = {
    // Add category-level apps here, e.g.:
    // 'category-1': MyCategoryApp,
};

/** Registry mapping itemId to an item-specific app component */
export const patternAppRegistry: Record<number, ComponentType> = {
    // Add item-level apps here, e.g.:
    // 1: MyItemApp,
};

/** Check if a category has an interactive app */
export function hasApp(categoryId: string): boolean {
    return categoryId in categoryAppRegistry;
}

/** Check if a specific item has its own app */
export function hasPatternApp(itemId: number): boolean {
    return itemId in patternAppRegistry;
}

/** Get the app component for a category or item, or null */
export function getApp(categoryId: string, itemId?: number | null): ComponentType | null {
    if (itemId && itemId in patternAppRegistry) {
        return patternAppRegistry[itemId];
    }
    return categoryAppRegistry[categoryId] ?? null;
}
