import { Moon, Sun, List, Share2 } from 'lucide-react';
import { useThemeStore } from '../stores/themeStore';
import { useNavigationStore } from '../stores/navigationStore';
import { getCategoryById, getItemById } from '../data';

export const TopBar = () => {
    const { theme, toggleTheme } = useThemeStore();
    const { categoryId, itemId, contentType, setMasterIndex, setItemGraph } = useNavigationStore();

    const category = categoryId ? getCategoryById(categoryId) : null;
    const item = itemId ? getItemById(itemId) : null;

    const getBreadcrumb = () => {
        if (contentType === 'master-index') {
            return <span className="text-text-primary font-medium">Index</span>;
        }
        if (contentType === 'item-graph') {
            return <span className="text-text-primary font-medium">Graph</span>;
        }
        if (contentType === 'interactive-app' && category) {
            return (
                <>
                    <span className="text-text-muted">{category.name}</span>
                    <span className="text-text-muted">/</span>
                    <span className="text-text-primary font-medium">
                        {item ? `${item.name} App` : 'Interactive App'}
                    </span>
                </>
            );
        }
        if (contentType === 'category-overview' && category) {
            return (
                <>
                    <span className="text-text-muted">Categories</span>
                    <span className="text-text-muted">/</span>
                    <span className="text-text-primary font-medium">{category.name}</span>
                </>
            );
        }
        if (contentType === 'item' && category && item) {
            return (
                <>
                    <span className="text-text-muted">{category.name}</span>
                    <span className="text-text-muted">/</span>
                    <span className="text-text-primary font-medium">{item.name}</span>
                </>
            );
        }
        if (contentType === 'exploration') {
            return <span className="text-text-primary font-medium">Exploration</span>;
        }
        return <span className="text-text-muted">Browse content by category</span>;
    };

    return (
        <header className="h-12 bg-bg-secondary border-b border-border-subtle flex items-center justify-between px-4">
            {/* Left: Logo + Breadcrumb */}
            <div className="flex items-center gap-4">
                <button
                    onClick={setMasterIndex}
                    className="flex items-center gap-2 hover:opacity-80 transition-opacity group"
                    aria-label="Go to Index"
                >
                    <div className="w-7 h-7 rounded-md bg-accent-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                        <span className="text-bg-primary font-bold text-xs">CE</span>
                    </div>
                    <span className="font-bold text-text-primary text-sm group-hover:underline">Content Explorer</span>
                </button>

                <div className="w-px h-5 bg-border-subtle" />

                <div className="flex items-center gap-2 text-sm">
                    {getBreadcrumb()}
                </div>
            </div>

            {/* Center: View toggles */}
            <div className="flex items-center gap-1">
                <button
                    onClick={setMasterIndex}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                        contentType === 'master-index'
                            ? 'bg-accent-primary/20 text-accent-primary'
                            : 'hover:bg-bg-surface text-text-muted hover:text-text-primary'
                    }`}
                    title="View all items"
                >
                    <List size={14} />
                    Index
                </button>
                <button
                    onClick={setItemGraph}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                        contentType === 'item-graph'
                            ? 'bg-accent-primary/20 text-accent-primary'
                            : 'hover:bg-bg-surface text-text-muted hover:text-text-primary'
                    }`}
                    title="View relationship graph"
                >
                    <Share2 size={14} />
                    Graph
                </button>
            </div>

            {/* Right: Theme toggle */}
            <div className="flex items-center gap-2">
                <button
                    onClick={toggleTheme}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border-subtle hover:bg-bg-surface text-text-secondary hover:text-text-primary transition-colors text-sm"
                >
                    {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                    {theme === 'dark' ? 'Light' : 'Dark'}
                </button>
            </div>
        </header>
    );
};
