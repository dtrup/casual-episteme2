import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search, X, NotebookPen, Trash2 } from 'lucide-react';
import { categories, getItemById, getItemsByCategoryId, items } from '../data';
import { useNavigationStore } from '../stores/navigationStore';
import { cn } from '../utils/cn';

interface FieldNote {
    slug: string;
    question: string;
    date: string | null;
}

export const Sidebar = ({ onNavigate }: { onNavigate?: () => void }) => {
    const nav = useNavigationStore();
    const [query, setQuery] = useState('');
    const [expanded, setExpanded] = useState<string[]>(['orientation']);
    const [notes, setNotes] = useState<FieldNote[]>([]);
    const [notesOpen, setNotesOpen] = useState(false);

    const loadNotes = () => fetch('/api/explorations')
        .then((response) => response.ok ? response.json() : [])
        .then(setNotes)
        .catch(() => setNotes([]));

    useEffect(() => {
        loadNotes();
        const listener = () => loadNotes();
        window.addEventListener('fieldNotesChanged', listener);
        return () => window.removeEventListener('fieldNotesChanged', listener);
    }, []);

    useEffect(() => {
        if (!nav.itemId) return;
        const page = getItemById(nav.itemId);
        if (page) setExpanded((current) => current.includes(page.categoryId) ? current : [...current, page.categoryId]);
    }, [nav.itemId]);

    const filtered = useMemo(() => {
        const needle = query.trim().toLowerCase();
        if (!needle) return null;
        return items.filter((page) =>
            `${page.title} ${page.summary} ${page.tags.join(' ')}`.toLowerCase().includes(needle),
        );
    }, [query]);

    const navigatePage = (id: string) => {
        const page = getItemById(id);
        if (!page) return;
        nav.setCategory(page.categoryId);
        nav.setItem(page.id);
        setQuery('');
        onNavigate?.();
    };

    const deleteNote = async (slug: string) => {
        await fetch(`/api/explorations?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' });
        if (nav.explorationSlug === slug) nav.setMasterIndex();
        loadNotes();
    };

    return (
        <div className="h-full flex flex-col">
            <div className="p-4 border-b border-border-subtle">
                <p className="text-[10px] uppercase tracking-[0.22em] text-accent-tertiary mb-2">Epistemic atlas</p>
                <button onClick={() => { nav.setMasterIndex(); onNavigate?.(); }} className="text-left">
                    <h1 className="font-serif text-xl leading-tight text-text-primary">The available world</h1>
                    <p className="text-xs text-text-muted mt-1">A local-first studio for tracing purposive systems.</p>
                </button>
                <div className="relative mt-4">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                    <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search concepts and cases"
                        className="w-full rounded-full bg-bg-surface border border-border-subtle pl-9 pr-8 py-2 text-xs outline-none focus:border-accent-primary/50"
                        aria-label="Search atlas"
                    />
                    {query && <button onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 p-1"><X size={13} /></button>}
                </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-2" aria-label="Atlas contents">
                {categories.map((category) => {
                    const categoryPages = filtered?.filter((page) => page.categoryId === category.id) ?? getItemsByCategoryId(category.id);
                    if (filtered && categoryPages.length === 0) return null;
                    const isOpen = !!filtered || expanded.includes(category.id);
                    return (
                        <section key={category.id} className="mb-1">
                            <div className={cn('flex rounded-lg group', nav.contentType === 'category-overview' && nav.categoryId === category.id && 'bg-bg-elevated')}>
                                <button
                                    onClick={() => setExpanded((current) => current.includes(category.id) ? current.filter((id) => id !== category.id) : [...current, category.id])}
                                    className="p-2 text-text-muted"
                                    aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${category.name}`}
                                >
                                    {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                </button>
                                <button
                                    onClick={() => { nav.setCategoryOverview(category.id); onNavigate?.(); }}
                                    className="flex-1 py-2 pr-2 flex items-center text-left gap-2"
                                >
                                    <span className="h-2 w-2 rounded-full" style={{ background: category.color }} />
                                    <span className="text-xs font-semibold flex-1">{category.order}. {category.name}</span>
                                    <span className="text-[10px] text-text-muted">{categoryPages.length}</span>
                                </button>
                            </div>
                            {isOpen && (
                                <div className="ml-[18px] border-l border-border-subtle pl-2 py-1">
                                    {categoryPages.map((page) => (
                                        <button
                                            key={page.id}
                                            onClick={() => navigatePage(page.id)}
                                            className={cn(
                                                'w-full text-left rounded-md px-2 py-1.5 text-[11px] leading-snug transition-colors',
                                                nav.itemId === page.id && nav.contentType === 'item'
                                                    ? 'bg-accent-primary/10 text-text-primary'
                                                    : 'text-text-secondary hover:bg-bg-surface hover:text-text-primary',
                                            )}
                                        >
                                            {page.title}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </section>
                    );
                })}
            </nav>

            {import.meta.env.DEV && <section className="border-t border-border-subtle p-2">
                <button onClick={() => setNotesOpen(!notesOpen)} className="w-full flex items-center gap-2 px-2 py-2 text-xs text-text-secondary">
                    {notesOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    <NotebookPen size={14} className="text-accent-tertiary" />
                    <span className="font-semibold flex-1 text-left">Field Notes</span>
                    <span>{notes.length}</span>
                </button>
                {notesOpen && (
                    <div className="max-h-40 overflow-y-auto">
                        {notes.length === 0 && <p className="px-8 py-2 text-[11px] text-text-muted">Provisional expansions saved from a page or lab appear here.</p>}
                        {notes.map((note) => (
                            <div key={note.slug} className="group flex items-center">
                                <button onClick={() => { nav.setExploration(note.slug); onNavigate?.(); }} className="flex-1 truncate text-left px-8 py-1.5 text-[11px] text-text-secondary hover:text-text-primary">
                                    {note.question}
                                </button>
                                <button onClick={() => deleteNote(note.slug)} className="p-1 opacity-0 group-hover:opacity-100 text-text-muted hover:text-red-400" aria-label={`Delete ${note.question}`}><Trash2 size={12} /></button>
                            </div>
                        ))}
                    </div>
                )}
            </section>}
        </div>
    );
};
