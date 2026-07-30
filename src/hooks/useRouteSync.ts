import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNavigationStore } from '../stores/navigationStore';
import { getCategoryById, getItemById, getItemBySlug, toSlug } from '../data';

/** Reserved top-level path segments that are NOT category IDs */
const RESERVED = new Set(['graph', 'app', 'explorations']);

/** Parse a URL pathname into navigation state */
function parseUrl(pathname: string) {
    const parts = pathname.split('/').filter(Boolean);

    if (parts.length === 0) return { contentType: 'master-index' as const };

    // Reserved single-segment routes
    if (parts[0] === 'graph') return { contentType: 'item-graph' as const };

    // /explorations/:slug
    if (parts[0] === 'explorations') {
        if (parts[1]) {
            return { contentType: 'exploration' as const, explorationSlug: parts[1] };
        }
        return { contentType: 'master-index' as const };
    }

    // /app/:categoryId or /app/:categoryId/:slug
    if (parts[0] === 'app' && parts[1]) {
        if (parts[2]) {
            const item = getItemBySlug(parts[1], parts[2]);
            if (item) {
                return { contentType: 'interactive-app' as const, categoryId: parts[1], itemId: item.id };
            }
        }
        return { contentType: 'interactive-app' as const, categoryId: parts[1] };
    }

    // /:categoryId/:slug → item
    if (parts.length >= 2 && !RESERVED.has(parts[0])) {
        const category = getCategoryById(parts[0]);
        if (category) {
            const item = getItemBySlug(parts[0], parts[1]);
            if (item) {
                return {
                    contentType: 'item' as const,
                    itemId: item.id,
                    categoryId: parts[0],
                };
            }
        }
    }

    // /:categoryId → category overview
    if (parts.length === 1 && !RESERVED.has(parts[0])) {
        const category = getCategoryById(parts[0]);
        if (category) {
            return { contentType: 'category-overview' as const, categoryId: parts[0] };
        }
    }

    // Unknown route → master index
    return { contentType: 'master-index' as const };
}

/** Build a URL pathname from navigation state */
export function buildUrl(state: {
    contentType: string;
    categoryId?: string | null;
    itemId?: number | null;
    explorationSlug?: string | null;
}): string {
    switch (state.contentType) {
        case 'category-overview':
            return state.categoryId ? `/${state.categoryId}` : '/';
        case 'item': {
            if (!state.itemId) return '/';
            const item = getItemById(state.itemId);
            if (!item) return '/';
            return `/${item.categoryId}/${toSlug(item.name)}`;
        }
        case 'interactive-app': {
            if (!state.categoryId) return '/';
            if (state.itemId) {
                const appItem = getItemById(state.itemId);
                if (appItem) return `/app/${state.categoryId}/${toSlug(appItem.name)}`;
            }
            return `/app/${state.categoryId}`;
        }
        case 'exploration':
            return state.explorationSlug ? `/explorations/${state.explorationSlug}` : '/';
        case 'item-graph':
            return '/graph';
        case 'master-index':
        default:
            return '/';
    }
}

/**
 * Bidirectional sync between react-router URL and Zustand navigation store.
 *
 * - On URL change (including popstate/back/forward): parse URL → update Zustand
 * - On Zustand change (from component clicks): build URL → push to history
 */
export function useRouteSync() {
    const location = useLocation();
    const navigate = useNavigate();
    const store = useNavigationStore();

    // Guard against infinite loops
    const suppressUrlPush = useRef(false);
    const lastPushedUrl = useRef(location.pathname);

    // URL → Zustand
    useEffect(() => {
        const parsed = parseUrl(location.pathname);
        suppressUrlPush.current = true;

        switch (parsed.contentType) {
            case 'master-index':
                store.setMasterIndex();
                break;
            case 'category-overview':
                if (parsed.categoryId) store.setCategoryOverview(parsed.categoryId);
                break;
            case 'item':
                if (parsed.itemId) {
                    if (parsed.categoryId) store.setCategory(parsed.categoryId);
                    store.setItem(parsed.itemId);
                }
                break;
            case 'item-graph':
                store.setItemGraph();
                break;
            case 'interactive-app':
                if (parsed.categoryId) store.setInteractiveApp(parsed.categoryId, parsed.itemId);
                break;
            case 'exploration':
                if (parsed.explorationSlug) store.setExploration(parsed.explorationSlug);
                break;
        }

        lastPushedUrl.current = location.pathname;

        // Release the guard after microtask (let Zustand effects settle)
        queueMicrotask(() => {
            suppressUrlPush.current = false;
        });
    }, [location.pathname]);

    // Zustand → URL
    useEffect(() => {
        if (suppressUrlPush.current) return;

        const newUrl = buildUrl({
            contentType: store.contentType,
            categoryId: store.categoryId,
            itemId: store.itemId,
            explorationSlug: store.explorationSlug,
        });

        if (newUrl !== lastPushedUrl.current) {
            lastPushedUrl.current = newUrl;
            navigate(newUrl);
        }
    }, [store.contentType, store.categoryId, store.itemId, store.explorationSlug, navigate]);

    // Mark as hydrated once initial URL is parsed
    useEffect(() => {
        if (!store._hasHydrated) {
            store.setHasHydrated(true);
        }
    }, []);
}
