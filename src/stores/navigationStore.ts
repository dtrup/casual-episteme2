import { create } from 'zustand';

export type ContentType = 'item' | 'category-overview' | 'master-index' | 'item-graph' | 'interactive-app' | 'exploration';

interface NavigationState {
    categoryId: string | null;
    itemId: number | null;
    explorationSlug: string | null;
    contentType: ContentType;
    _hasHydrated: boolean;
    setCategory: (id: string) => void;
    setItem: (id: number) => void;
    setCategoryOverview: (categoryId: string) => void;
    setMasterIndex: () => void;
    setItemGraph: () => void;
    setInteractiveApp: (categoryId: string, itemId?: number) => void;
    setExploration: (slug: string) => void;
    setHasHydrated: (hasHydrated: boolean) => void;
}

export const useNavigationStore = create<NavigationState>()(
    (set) => ({
        categoryId: null,
        itemId: null,
        explorationSlug: null,
        contentType: 'master-index',
        _hasHydrated: false,
        setCategory: (id) => set({ categoryId: id }),
        setItem: (id) => set({
            itemId: id,
            contentType: 'item'
        }),
        setCategoryOverview: (categoryId) => set({
            categoryId,
            itemId: null,
            contentType: 'category-overview'
        }),
        setMasterIndex: () => set({
            categoryId: null,
            itemId: null,
            contentType: 'master-index'
        }),
        setItemGraph: () => set({
            categoryId: null,
            itemId: null,
            contentType: 'item-graph'
        }),
        setInteractiveApp: (categoryId, itemId) => set({
            categoryId,
            itemId: itemId ?? null,
            explorationSlug: null,
            contentType: 'interactive-app'
        }),
        setExploration: (slug) => set({
            categoryId: null,
            itemId: null,
            explorationSlug: slug,
            contentType: 'exploration'
        }),
        setHasHydrated: (hasHydrated) => set({ _hasHydrated: hasHydrated }),
    })
);
