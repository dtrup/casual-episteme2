import { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronRight, Search, X, Play, Compass, Trash2 } from 'lucide-react';
import { cn } from '../utils/cn';
import { categories, getItemsByCategoryId, items, getItemById } from '../data';
import { useNavigationStore } from '../stores/navigationStore';
import { hasApp, hasPatternApp } from './apps';

interface Exploration {
    slug: string;
    question: string;
    date: string | null;
}

export const Sidebar = () => {
    const {
        categoryId,
        itemId,
        contentType,
        explorationSlug,
        setCategory,
        setItem,
        setCategoryOverview,
        setInteractiveApp,
        setExploration,
        setMasterIndex,
        _hasHydrated
    } = useNavigationStore();

    const [expandedCategories, setExpandedCategories] = useState<string[]>([categories[0]?.id].filter(Boolean) as string[]);
    const [searchQuery, setSearchQuery] = useState('');
    const [explorations, setExplorations] = useState<Exploration[]>([]);
    const [explorationsExpanded, setExplorationsExpanded] = useState(false);

    // Load explorations list
    useEffect(() => {
        fetch('/api/explorations')
            .then(res => res.json())
            .then(data => setExplorations(data))
            .catch(() => setExplorations([]));
    }, []);

    // Expand explorations section when viewing one
    useEffect(() => {
        if (contentType === 'exploration') {
            setExplorationsExpanded(true);
        }
    }, [contentType]);

    const handleDeleteExploration = async (slug: string, e: React.MouseEvent) => {
        e.stopPropagation();
        try {
            const res = await fetch(`/api/explorations?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' });
            if (res.ok) {
                setExplorations(prev => prev.filter(ex => ex.slug !== slug));
                if (explorationSlug === slug) {
                    setMasterIndex();
                }
            }
        } catch (err) {
            console.error('Failed to delete exploration:', err);
        }
    };

    // When an item is opened, collapse all categories except its parent
    useEffect(() => {
        if (itemId && contentType === 'item') {
            const item = getItemById(itemId);
            if (item) {
                setExpandedCategories([item.categoryId]);
            }
        }
    }, [itemId, contentType]);

    // Filter items based on search query
    const filteredData = useMemo(() => {
        const query = searchQuery.toLowerCase().trim();
        if (!query) return null;

        const matchingItems = items.filter(item =>
            item.name.toLowerCase().includes(query) ||
            item.aliases?.some(a => a.toLowerCase().includes(query))
        );

        const byCategory = new Map<string, typeof items>();
        matchingItems.forEach(item => {
            const existing = byCategory.get(item.categoryId) || [];
            byCategory.set(item.categoryId, [...existing, item]);
        });

        return byCategory;
    }, [searchQuery]);

    if (!_hasHydrated) return null;

    const toggleCategory = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setExpandedCategories(prev =>
            prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
        );
    };

    const handleCategoryClick = (id: string) => {
        setCategoryOverview(id);
        if (!expandedCategories.includes(id)) {
            setExpandedCategories(prev => [...prev, id]);
        }
    };

    return (
        <div className="p-4 flex flex-col gap-2">
            {/* Search Input */}
            <div className="relative mb-2">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter items..."
                    className="w-full pl-9 pr-8 py-2 text-sm bg-bg-surface border border-border-subtle rounded-lg text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent-primary/30"
                />
                {searchQuery && (
                    <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-1"
                    >
                        <X size={14} />
                    </button>
                )}
            </div>

            <div className="text-xs font-bold text-text-muted uppercase tracking-widest mb-2 px-2">
                {filteredData ? `Results (${Array.from(filteredData.values()).flat().length})` : 'Categories'}
            </div>

            {categories.map((category) => {
                const isExpanded = expandedCategories.includes(category.id);
                const categoryItems = filteredData
                    ? (filteredData.get(category.id) || [])
                    : getItemsByCategoryId(category.id);
                const isCategoryActive = categoryId === category.id && contentType === 'category-overview';

                if (filteredData && categoryItems.length === 0) return null;

                const shouldShowItems = filteredData ? true : isExpanded;

                return (
                    <div key={category.id} className="flex flex-col">
                        {/* Category Header */}
                        <div
                            className={cn(
                                "flex items-center gap-2 px-3 py-2.5 rounded-lg transition-all group",
                                isCategoryActive
                                    ? "bg-bg-elevated text-text-primary shadow-lg"
                                    : "text-text-secondary hover:bg-bg-surface hover:text-text-primary"
                            )}
                        >
                            <button
                                onClick={(e) => toggleCategory(category.id, e)}
                                className="text-text-muted hover:text-text-secondary transition-colors p-0.5"
                            >
                                {shouldShowItems ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                            </button>

                            <span
                                className="w-3 h-3 rounded-full flex-shrink-0"
                                style={{ backgroundColor: category.color }}
                            />

                            <button
                                onClick={() => handleCategoryClick(category.id)}
                                className="text-sm font-semibold text-left flex-1 hover:underline"
                            >
                                {category.name}
                            </button>

                            {/* Interactive app button */}
                            {hasApp(category.id) && (
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setInteractiveApp(category.id);
                                    }}
                                    className={cn(
                                        "p-1 rounded transition-colors",
                                        contentType === 'interactive-app' && categoryId === category.id
                                            ? "bg-accent-primary/20 text-accent-primary"
                                            : "text-text-muted hover:text-accent-primary hover:bg-accent-primary/10"
                                    )}
                                    title={`Interactive app for ${category.name}`}
                                >
                                    <Play size={12} />
                                </button>
                            )}

                            <span className="text-[10px] text-text-muted bg-bg-surface px-1.5 py-0.5 rounded">
                                {categoryItems.length}
                            </span>
                        </div>

                        {/* Items List */}
                        {shouldShowItems && (
                            <div className="ml-4 mt-1 flex flex-col border-l border-border-subtle pl-2 gap-1 animate-fade-in">
                                {categoryItems.map((item) => {
                                    const isActive = itemId === item.id && contentType === 'item';
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => {
                                                setCategory(category.id);
                                                setItem(item.id);
                                                if (searchQuery) setSearchQuery('');
                                            }}
                                            className={cn(
                                                "flex items-center gap-2 px-3 py-2 rounded-md text-left transition-all w-full group",
                                                isActive
                                                    ? "text-text-primary font-bold bg-accent-primary/10 border border-accent-primary/20"
                                                    : "text-text-secondary hover:text-text-primary hover:bg-bg-surface/80"
                                            )}
                                        >
                                            <span className="text-xs font-medium truncate flex-1">
                                                {item.name}
                                            </span>

                                            {/* Item-level app button */}
                                            {hasPatternApp(item.id) && (
                                                <span
                                                    role="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setInteractiveApp(category.id, item.id);
                                                    }}
                                                    className={cn(
                                                        "p-1 rounded transition-colors flex-shrink-0",
                                                        contentType === 'interactive-app' && itemId === item.id
                                                            ? "bg-accent-primary/20 text-accent-primary"
                                                            : "text-accent-primary/60 hover:text-accent-primary hover:bg-accent-primary/10"
                                                    )}
                                                    title={`Interactive app for ${item.name}`}
                                                >
                                                    <Play size={11} />
                                                </span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            })}

            {/* Explorations */}
            {explorations.length > 0 && (
                <div className="mt-4 pt-4 border-t border-border-subtle flex flex-col">
                    <div
                        className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-text-secondary hover:bg-bg-surface hover:text-text-primary transition-all cursor-pointer"
                        onClick={() => setExplorationsExpanded(prev => !prev)}
                    >
                        <button className="text-text-muted hover:text-text-secondary transition-colors p-0.5">
                            {explorationsExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </button>
                        <Compass size={14} className="text-accent-primary flex-shrink-0" />
                        <span className="text-sm font-semibold flex-1">Explorations</span>
                        <span className="text-[10px] text-text-muted bg-bg-surface px-1.5 py-0.5 rounded">
                            {explorations.length}
                        </span>
                    </div>
                    {explorationsExpanded && (
                        <div className="ml-4 mt-1 flex flex-col border-l border-border-subtle pl-2 gap-1 animate-fade-in">
                            {explorations.map(ex => {
                                const isActive = contentType === 'exploration' && explorationSlug === ex.slug;
                                return (
                                    <button
                                        key={ex.slug}
                                        onClick={() => setExploration(ex.slug)}
                                        className={cn(
                                            "flex items-center gap-2 px-3 py-2 rounded-md text-left transition-all w-full group",
                                            isActive
                                                ? "text-text-primary font-bold bg-accent-primary/10 border border-accent-primary/20"
                                                : "text-text-secondary hover:text-text-primary hover:bg-bg-surface/80"
                                        )}
                                    >
                                        <span className="text-xs font-medium truncate flex-1">
                                            {ex.question}
                                        </span>
                                        <span
                                            role="button"
                                            onClick={(e) => handleDeleteExploration(ex.slug, e)}
                                            className="p-1 rounded transition-colors flex-shrink-0 opacity-0 group-hover:opacity-100 text-text-muted hover:text-red-400 hover:bg-red-500/10"
                                            title="Delete exploration"
                                        >
                                            <Trash2 size={11} />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
