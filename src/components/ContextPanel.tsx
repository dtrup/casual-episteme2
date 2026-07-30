import { useEffect, useMemo, useState } from 'react';
import { BookOpen, ChevronRight, Crosshair, NotebookPen } from 'lucide-react';
import { getItemById } from '../data';
import { getRelatedPageIds } from '../data/relationships';
import { useNavigationStore } from '../stores/navigationStore';

interface OutlineEntry { level: number; label: string }

const slugify = (value: string) => value.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');

export const ContextPanel = ({ onNavigate }: { onNavigate?: () => void }) => {
    const nav = useNavigationStore();
    const [outline, setOutline] = useState<OutlineEntry[]>([]);
    const page = nav.itemId ? getItemById(nav.itemId) : undefined;
    const related = useMemo(() => page ? getRelatedPageIds(page.id).map(getItemById).filter(Boolean) : [], [page]);

    useEffect(() => {
        const listener = (event: Event) => setOutline((event as CustomEvent<{ outline: OutlineEntry[] }>).detail.outline);
        window.addEventListener('atlasOutlineChanged', listener);
        return () => window.removeEventListener('atlasOutlineChanged', listener);
    }, []);

    const open = (id: string) => {
        const target = getItemById(id);
        if (target) { nav.setCategory(target.categoryId); nav.setItem(target.id); onNavigate?.(); }
    };

    return (
        <div className="h-full overflow-y-auto p-4 context-panel">
            <section>
                <p className="eyebrow"><BookOpen size={12} /> On this page</p>
                {outline.length === 0 && <p className="context-empty">World Trace and Lab pages carry their own inline rails.</p>}
                <nav className="outline-list">
                    {outline.map((entry, index) => <a key={`${entry.label}-${index}`} href={`#${slugify(entry.label)}`} className={entry.level === 3 ? 'sub' : ''}>{entry.label}</a>)}
                </nav>
            </section>

            {page && (
                <section>
                    <p className="eyebrow"><Crosshair size={12} /> Contextual lens</p>
                    <div className="lens-instruction">
                        <p>Select a passage in the centre pane to open seven Gemini microscopes.</p>
                        <div><span>Deepen</span><span>Concretize</span><span>Trace</span><span>Probe</span><span>Ground</span><span>Challenge</span><span>Cross-scale</span></div>
                        <small>Every response is provisional. Ground may cite only IDs supplied by the local evidence library.</small>
                    </div>
                </section>
            )}

            <section>
                <p className="eyebrow"><ChevronRight size={12} /> Related concepts</p>
                <div className="related-list">
                    {related.length === 0 && <p className="context-empty">Open a concept page to see typed framework relations.</p>}
                    {related.map((target) => target && <button key={target.id} onClick={() => open(target.id)}><span>{target.title}</span><ChevronRight size={13} /></button>)}
                </div>
            </section>

            <section>
                <p className="eyebrow"><NotebookPen size={12} /> Field-note rule</p>
                <p className="context-empty">Generated material stays below the canonical tree until side-by-side comparison and an explicit promotion save.</p>
            </section>
        </div>
    );
};
