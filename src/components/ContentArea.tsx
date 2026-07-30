import { useCallback, useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertTriangle, Bookmark, Check, GitCompare, Loader2, ShieldCheck, Trash2, X } from 'lucide-react';
import { useNavigationStore } from '../stores/navigationStore';
import { getCategoryById, getItemById } from '../data';
import { getAuthoredPageContent, getCategoryOverviewContent } from '../data/content';
import { getWorldTrace } from '../data/worldTraces';
import { parseMarkdownToBlocks, type ContentBlock } from '../utils/blockParser';
import { requestExpansion } from '../services/llm';
import type { ExpansionAction, ExpansionResult } from '../types/gemini';
import { Block } from './Block';
import { ComparisonPanel } from './ComparisonPanel';
import { FieldLab } from './FieldLab';
import { HomeAtlas } from './HomeAtlas';
import { ItemGraph } from './ItemGraph';
import { MicroButtons } from './MicroButtons';
import { WorldTraceDossier } from './WorldTraceDossier';

const outlineFrom = (markdown: string) =>
    markdown
        .split('\n')
        .map((line) => line.match(/^(#{2,3})\s+(.+)$/))
        .filter(Boolean)
        .map((match) => ({ level: match![1].length, label: match![2] }));

const GeneratedCard = ({
    result,
    onDiscard,
    onKeep,
    onCompare,
}: {
    result: ExpansionResult;
    onDiscard: () => void;
    onKeep: () => void;
    onCompare: () => void;
}) => (
    <aside className="generated-card">
        <header>
            <span><ShieldCheck size={15} /> Provisional Gemini lens</span>
            <button onClick={onDiscard} aria-label="Discard expansion"><X size={16} /></button>
        </header>
        <h3>{result.title}</h3>
        <div className="generated-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{result.markdown}</ReactMarkdown></div>
        <div className="claim-ledger">
            {result.claims.map((claim, index) => (
                <div key={`${claim.text}-${index}`}>
                    <span className={`claim-status ${claim.status}`}>{claim.status}</span>
                    <p>{claim.text}</p>
                    {claim.sourceIds?.length ? <small>{claim.sourceIds.join(' · ')}</small> : null}
                </div>
            ))}
        </div>
        {result.uncertainty.length > 0 && (
            <div className="uncertainty"><AlertTriangle size={14} /><span>{result.uncertainty.join(' ')}</span></div>
        )}
        <footer>
            <span>{result.provenance.model} · provisional · {new Date(result.provenance.generatedAt).toLocaleString()}</span>
            <div>
                <button onClick={onDiscard}><Trash2 size={14} /> Discard</button>
                <button onClick={onKeep}><Bookmark size={14} /> Keep as Field Note</button>
                <button onClick={onCompare}><GitCompare size={14} /> Compare & Promote</button>
            </div>
        </footer>
    </aside>
);

export const ContentArea = () => {
    const authoringEnabled = import.meta.env.DEV;
    const nav = useNavigationStore();
    const page = nav.itemId ? getItemById(nav.itemId) : undefined;
    const category = nav.categoryId ? getCategoryById(nav.categoryId) : undefined;
    const [markdown, setMarkdown] = useState('');
    const [blocks, setBlocks] = useState<ContentBlock[]>([]);
    const [selection, setSelection] = useState<{ text: string; blockId: string; position: { x: number; y: number } } | null>(null);
    const [generating, setGenerating] = useState<ExpansionAction | null>(null);
    const [expansion, setExpansion] = useState<ExpansionResult | null>(null);
    const [error, setError] = useState('');
    const [saved, setSaved] = useState(false);
    const [comparison, setComparison] = useState<{ originalContent: string; newContent: string } | null>(null);

    useEffect(() => {
        let content = '';
        if (nav.contentType === 'item' && page && page.kind !== 'world-trace' && page.kind !== 'lab') content = getAuthoredPageContent(page);
        if (nav.contentType === 'category-overview' && category) content = getCategoryOverviewContent(category.id);
        setMarkdown(content);
        setBlocks(parseMarkdownToBlocks(content, page?.id ?? category?.id ?? 'atlas'));
        setExpansion(null);
        setSelection(null);
        setError('');
        if (content) window.dispatchEvent(new CustomEvent('atlasOutlineChanged', { detail: { outline: outlineFrom(content), pageId: page?.id ?? category?.id } }));
    }, [nav.contentType, page, category]);

    const handleSelect = useCallback((text: string, blockId: string, rect: DOMRect) => {
        setSelection({ text, blockId, position: { x: rect.left + rect.width / 2, y: rect.top } });
    }, []);

    useEffect(() => {
        const clear = (event: MouseEvent) => {
            if (!(event.target as HTMLElement).closest('[data-microbuttons]') && !window.getSelection()?.toString().trim()) setSelection(null);
        };
        document.addEventListener('mousedown', clear);
        return () => document.removeEventListener('mousedown', clear);
    }, []);

    const selectedBlock = useMemo(() => blocks.find((block) => block.id === selection?.blockId), [blocks, selection]);

    const runExpansion = async (action: ExpansionAction) => {
        if (!selection || !page) return;
        setGenerating(action);
        setError('');
        try {
            setExpansion(await requestExpansion({
                action,
                selection: selection.text.slice(0, 4_000),
                surroundingBlock: selectedBlock?.content.slice(0, 6_000) ?? '',
                page: { id: page.id, title: page.title, summary: page.summary, categoryId: page.categoryId },
            }));
        } catch (requestError) {
            setError(requestError instanceof Error ? requestError.message : 'The provisional lens could not be generated.');
        } finally {
            setGenerating(null);
            setSelection(null);
            window.getSelection()?.removeAllRanges();
        }
    };

    const noteMarkdown = (result: ExpansionResult) => `# ${result.title}

<!-- route: ${result.title} -->
<!-- date: ${result.provenance.generatedAt} -->

> **Generated field note — provisional.** Source page: ${page?.title ?? 'Unknown'} · Action: ${result.action}

## Source passage

> ${selection?.text ?? 'Selection retained in generation request'}

## Expansion

${result.markdown}

## Claim ledger

${result.claims.map((claim) => `- **${claim.status}:** ${claim.text}${claim.sourceIds?.length ? ` [${claim.sourceIds.join(', ')}]` : ''}`).join('\n')}

## Uncertainty

${result.uncertainty.map((item) => `- ${item}`).join('\n')}

## Provenance

- Model: ${result.provenance.model}
- Generated: ${result.provenance.generatedAt}
- Status: provisional
`;

    const keepFieldNote = async () => {
        if (!expansion) return;
        const slug = `${page?.slug ?? 'field-note'}-${expansion.action}-${Date.now()}`;
        const response = await fetch('/api/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ categoryId: 'explorations', itemId: slug, content: noteMarkdown(expansion) }),
        });
        if (!response.ok) { setError('The field note could not be saved.'); return; }
        setSaved(true);
        window.dispatchEvent(new Event('fieldNotesChanged'));
        window.setTimeout(() => setSaved(false), 2200);
    };

    const compareExpansion = () => {
        if (!expansion) return;
        setComparison({
            originalContent: markdown,
            newContent: `${markdown}\n\n## Promoted lens · ${expansion.title}\n\n${expansion.markdown}\n\n> Promoted from a provisional ${expansion.action} lens generated by ${expansion.provenance.model} on ${expansion.provenance.generatedAt}.`,
        });
    };

    const acceptPromotion = async (content: string) => {
        if (!page) return;
        setMarkdown(content);
        setBlocks(parseMarkdownToBlocks(content, page.id));
        setComparison(null);
        setExpansion(null);
        await fetch('/api/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ categoryId: page.categoryId, itemId: page.slug, content }),
        });
    };

    if (nav.contentType === 'master-index') return <HomeAtlas />;
    if (nav.contentType === 'item-graph') return <ItemGraph />;
    if (nav.contentType === 'item' && page?.kind === 'world-trace') {
        const trace = getWorldTrace(page.traceId);
        return trace ? <WorldTraceDossier trace={trace} /> : null;
    }
    if (nav.contentType === 'item' && page?.kind === 'lab') return <FieldLab />;

    if (nav.contentType === 'exploration' && nav.explorationSlug) return <ExplorationPage slug={nav.explorationSlug} />;

    return (
        <article className="atlas-page canonical-page">
            {page && <div className="page-meta"><span>{page.status}</span><span>{page.kind}</span><span>{page.tags.join(' · ')}</span></div>}
            {blocks.map((block) => <Block key={block.id} block={block} onSelect={authoringEnabled ? handleSelect : undefined} />)}
            {generating && <div className="generating-lens"><Loader2 size={16} className="animate-spin" /> Building a provisional {generating} lens…</div>}
            {error && <div className="lens-error"><AlertTriangle size={15} />{error}</div>}
            {saved && <div className="save-toast"><Check size={15} /> Saved under Field Notes</div>}
            {authoringEnabled && expansion && <GeneratedCard result={expansion} onDiscard={() => setExpansion(null)} onKeep={keepFieldNote} onCompare={compareExpansion} />}
            {authoringEnabled && selection && <MicroButtons position={selection.position} onAction={runExpansion} />}
            {comparison && <ComparisonPanel originalContent={comparison.originalContent} newContent={comparison.newContent} onAccept={acceptPromotion} onClose={() => setComparison(null)} />}
        </article>
    );
};

const ExplorationPage = ({ slug }: { slug: string }) => {
    const [content, setContent] = useState('Loading field note…');
    useEffect(() => {
        fetch(`/content/explorations/${slug}.md`)
            .then((response) => response.ok ? response.text() : Promise.reject())
            .then(setContent)
            .catch(() => setContent('# Field note unavailable\n\nThe local file could not be read.'));
    }, [slug]);
    return (
        <article className="atlas-page canonical-page">
            <div className="field-note-banner"><ShieldCheck size={15} /><b>Field Note</b><span>Provisional material outside the canonical tree</span></div>
            <div className="generated-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div>
        </article>
    );
};
