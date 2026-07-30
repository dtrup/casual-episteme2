import { useState, useCallback, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import { remarkMark } from 'remark-mark-highlight';
import 'katex/dist/katex.min.css';
import { useNavigationStore } from '../stores/navigationStore';
import { getItemById, getCategoryById, getItemsByCategoryId } from '../data';
import { Block } from './Block';
import { MicroButtons, type MicroButtonAction } from './MicroButtons';
import { ComparisonPanel } from './ComparisonPanel';
import { MasterIndex } from './MasterIndex';
import { ItemGraph } from './ItemGraph';
import { getApp } from './apps';
import { parseMarkdownToBlocks, formatExpansionBlock, formatNotesSection, parseNotesFromMarkdown, stripNotesSection, type ContentBlock, type ExpansionType, type SavedNote } from '../utils/blockParser';
import { generateStream } from '../services/llm';
import { SYSTEM_PROMPT, ACTION_PROMPTS, ITEM_GENERATION_PROMPT, CATEGORY_OVERVIEW_PROMPT } from '../prompts';
import { Save, RefreshCw, Loader2, Check, Trash2, Sparkles, Pencil } from 'lucide-react';

const remarkMathOptions = { singleDollarTextMath: true };

const WELCOME_CONTENT = `## Welcome to Content Explorer

Select a **category** from the sidebar or click an item to start exploring.

---

### How to Use

- **Category Names**: Click a category name to see an overview
- **Individual Items**: Expand a category and click an item to explore it
- **Generate Button**: Generate AI-powered content for any empty page
- **Microbuttons**: Select text to access actions like Deepen, Widen, Examples, Challenge
- **Graph View**: Click "Graph" in the top bar to explore item relationships

---

### Getting Started

1. Open **.env** and set your \`VITE_GEMINI_API_KEY\`
2. Edit **src/data/index.ts** to add your own categories and items
3. Add content files to **public/content/** or generate them with AI
`;

type SavedBlock = SavedNote;

export const ContentArea = () => {
    const { itemId, categoryId, explorationSlug, contentType } = useNavigationStore();
    const [blocks, setBlocks] = useState<ContentBlock[]>([]);
    const [savedBlocks, setSavedBlocks] = useState<SavedBlock[]>([]);
    const [rawContent, setRawContent] = useState(WELCOME_CONTENT);
    const [isDirty, setIsDirty] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [isExpanding, setIsExpanding] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isRegenerating, setIsRegenerating] = useState(false);
    const [generatingAfterBlockId, setGeneratingAfterBlockId] = useState<string | null>(null);
    const [editingSavedBlockId, setEditingSavedBlockId] = useState<string | null>(null);

    const [comparisonPanel, setComparisonPanel] = useState<{
        originalContent: string;
        newContent: string;
        isOpen: boolean;
    } | null>(null);

    const [selectedText, setSelectedText] = useState('');
    const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
    const [selectionPosition, setSelectionPosition] = useState<{ x: number; y: number } | null>(null);

    const contentRef = useRef<HTMLDivElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const [imageInsertAfterBlockId, setImageInsertAfterBlockId] = useState<string | null>(null);

    const item = itemId ? getItemById(itemId) : null;
    const category = categoryId ? getCategoryById(categoryId) : null;

    // Get content path based on content type
    const getContentPath = () => {
        if (contentType === 'item' && categoryId && itemId) {
            return `/content/${categoryId}/${itemId}.md`;
        }
        if (contentType === 'category-overview' && categoryId) {
            return `/content/${categoryId}/_overview.md`;
        }
        if (contentType === 'exploration' && explorationSlug) {
            return `/content/explorations/${explorationSlug}.md`;
        }
        return null;
    };

    const getStorageKey = () => {
        if (contentType === 'item' && itemId) return `item-${itemId}`;
        if (contentType === 'category-overview' && categoryId) return `category-${categoryId}`;
        if (contentType === 'exploration' && explorationSlug) return `exploration-${explorationSlug}`;
        return null;
    };

    // Load content on navigation change
    useEffect(() => {
        const loadContent = async () => {
            const contentPath = getContentPath();
            const storageKey = getStorageKey();

            if (!contentPath && !storageKey) {
                setRawContent(WELCOME_CONTENT);
                setBlocks(parseMarkdownToBlocks(WELCOME_CONTENT, 'block'));
                setSavedBlocks([]);
                setIsDirty(false);
                setComparisonPanel(null);
                return;
            }

            // 1. Try server filesystem
            if (contentPath) {
                try {
                    const response = await fetch(contentPath);
                    if (response.ok) {
                        const serverText = await response.text();
                        const trimmed = serverText.trim();
                        const isActualMarkdown = trimmed &&
                            !trimmed.startsWith('<!DOCTYPE') &&
                            !trimmed.startsWith('<!doctype') &&
                            !serverText.includes('<script type="module"');

                        if (isActualMarkdown) {
                            const notes = parseNotesFromMarkdown(serverText);
                            const contentWithoutNotes = stripNotesSection(serverText);
                            setRawContent(contentWithoutNotes);
                            setBlocks(parseMarkdownToBlocks(contentWithoutNotes, 'block'));
                            setSavedBlocks(notes);
                            setIsDirty(false);
                            setComparisonPanel(null);
                            return;
                        }
                    }
                } catch (err) {
                    console.log('[ContentArea] Server file not found:', contentPath);
                }
            }

            // 2. Try localStorage
            if (storageKey) {
                const savedContent = localStorage.getItem(`content-${storageKey}`);
                if (savedContent) {
                    const notes = parseNotesFromMarkdown(savedContent);
                    const contentWithoutNotes = stripNotesSection(savedContent);
                    setRawContent(contentWithoutNotes);
                    setBlocks(parseMarkdownToBlocks(contentWithoutNotes, 'block'));
                    setSavedBlocks(notes);
                    setIsDirty(false);
                    setComparisonPanel(null);
                    return;
                }
            }

            // 3. No content found - show placeholder
            const placeholder = getPlaceholderContent();
            setRawContent(placeholder);
            setBlocks(parseMarkdownToBlocks(placeholder, 'block'));
            setSavedBlocks([]);
            setIsDirty(false);
            setComparisonPanel(null);
        };

        loadContent();
    }, [itemId, categoryId, explorationSlug, contentType]);

    const getPlaceholderContent = () => {
        if (contentType === 'item' && item) {
            return `*${item.description}*${item.aliases && item.aliases.length > 0 ? `\n\n**Also known as:** ${item.aliases.join(', ')}` : ''}

---

### Content Under Construction

This item exists but hasn't been written yet.

**Click "Generate Content"** to create AI-powered content.`;
        }

        if (contentType === 'category-overview' && category) {
            const categoryItems = getItemsByCategoryId(category.id);
            return `*${category.description}*

**Items in this category:** ${categoryItems.length}

---

### Category Ready for Exploration

**Click "Generate Content"** to generate an overview.`;
        }

        return WELCOME_CONTENT;
    };

    useEffect(() => {
        const parsed = parseMarkdownToBlocks(rawContent, 'block');
        setBlocks(parsed);
    }, [rawContent]);

    const handleSelect = useCallback((text: string, blockId: string, rect: DOMRect) => {
        setSelectedText(text);
        setSelectedBlockId(blockId);
        setSelectionPosition({ x: rect.left + rect.width / 2, y: rect.top });
    }, []);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('[data-microbuttons]') && !window.getSelection()?.toString().trim()) {
                setSelectedText('');
                setSelectedBlockId(null);
                setSelectionPosition(null);
            }
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    // Listen for bookmark events from chat panel
    useEffect(() => {
        const handleBookmarkFromChat = (e: CustomEvent<{ text: string }>) => {
            const newSavedBlock: SavedBlock = {
                id: `saved-${Date.now()}`,
                type: 'keep',
                text: e.detail.text,
                timestamp: new Date().toISOString(),
            };
            setSavedBlocks(prev => [...prev, newSavedBlock]);
            setIsDirty(true);
        };
        window.addEventListener('bookmarkFromChat', handleBookmarkFromChat as EventListener);
        return () => window.removeEventListener('bookmarkFromChat', handleBookmarkFromChat as EventListener);
    }, []);

    const clearSelection = () => {
        setSelectedText('');
        setSelectedBlockId(null);
        setSelectionPosition(null);
        window.getSelection()?.removeAllRanges();
    };

    const blocksToMarkdown = (blocksList: ContentBlock[]): string => {
        return blocksList.map(b => {
            if (b.type === 'heading') return `${'#'.repeat(b.level || 1)} ${b.content}`;
            if (b.type === 'expansion') return formatExpansionBlock(b.expansionType!, b.content);
            if (b.type === 'note') return `\n\n:::note\n${b.content}\n:::\n`;
            if (b.type === 'code') return `\`\`\`${b.language || ''}\n${b.content}\n\`\`\``;
            if (b.type === 'list') return b.content;
            return b.content;
        }).join('\n\n');
    };

    const handleGenerate = async () => {
        setIsGenerating(true);
        try {
            let prompt = '';
            if (contentType === 'item' && item) {
                prompt = ITEM_GENERATION_PROMPT(item.name, item.description, item.aliases || []);
            } else if (contentType === 'category-overview' && category) {
                const categoryItems = getItemsByCategoryId(category.id);
                prompt = CATEGORY_OVERVIEW_PROMPT(category.name, category.description, categoryItems.map(i => i.name));
            }
            if (!prompt) return;

            let generatedContent = '';
            setRawContent('');
            setBlocks([]);

            for await (const chunk of generateStream(SYSTEM_PROMPT, prompt)) {
                if (chunk.text) {
                    generatedContent += chunk.text;
                    setRawContent(generatedContent);
                }
            }
            setIsDirty(true);
        } catch (error) {
            console.error('Generation error:', error);
            alert('Failed to generate content. Please check your API key.');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleAction = async (action: MicroButtonAction) => {
        if (!selectedText || !selectedBlockId) return;

        if (action === 'keep') {
            const newSavedBlock: SavedBlock = {
                id: `saved-${Date.now()}`,
                type: 'keep',
                text: selectedText,
                timestamp: new Date().toISOString(),
            };
            setSavedBlocks(prev => [...prev, newSavedBlock]);
            setIsDirty(true);
            clearSelection();
            return;
        }

        if (action === 'annotate') {
            const blockIndex = blocks.findIndex(b => b.id === selectedBlockId);
            if (blockIndex !== -1) {
                const noteId = `note-${Date.now()}`;
                const noteBlock: ContentBlock = { id: noteId, type: 'note', content: '' };
                const newBlocks = [...blocks];
                newBlocks.splice(blockIndex + 1, 0, noteBlock);
                setBlocks(newBlocks);
                setIsDirty(true);
                setTimeout(() => {
                    window.dispatchEvent(new CustomEvent('editBlock', { detail: { blockId: noteId } }));
                }, 50);
            }
            clearSelection();
            return;
        }

        if (action === 'chat') {
            window.dispatchEvent(new CustomEvent('sendToChat', { detail: { text: selectedText } }));
            clearSelection();
            return;
        }

        if (action === 'highlight') {
            const highlightedVariants = [
                `==**${selectedText}**==`, `==__${selectedText}__==`,
                `==*${selectedText}*==`, `==_${selectedText}_==`,
                `==${selectedText}==`,
            ];
            let isHighlighted = false;
            let highlightedString = '';
            for (const variant of highlightedVariants) {
                if (rawContent.includes(variant)) { isHighlighted = true; highlightedString = variant; break; }
            }
            let newRawContent: string;
            if (isHighlighted) {
                newRawContent = rawContent.replace(highlightedString, highlightedString.slice(2, -2));
            } else {
                const formattedVariants = [`**${selectedText}**`, `__${selectedText}__`, `*${selectedText}*`, `_${selectedText}_`, selectedText];
                let textToHighlight = selectedText;
                for (const variant of formattedVariants) {
                    if (rawContent.includes(variant)) { textToHighlight = variant; break; }
                }
                newRawContent = rawContent.replace(textToHighlight, `==${textToHighlight}==`);
            }
            setRawContent(newRawContent);
            setIsDirty(true);
            clearSelection();
            return;
        }

        if (action === 'addBlock') {
            const blockIndex = blocks.findIndex(b => b.id === selectedBlockId);
            if (blockIndex !== -1) {
                const newBlock: ContentBlock = { id: `new-${Date.now()}`, type: 'paragraph', content: 'New block - double-click to edit' };
                const newBlocks = [...blocks];
                newBlocks.splice(blockIndex + 1, 0, newBlock);
                setBlocks(newBlocks);
                setRawContent(blocksToMarkdown(newBlocks));
                setIsDirty(true);
            }
            clearSelection();
            return;
        }

        if (action === 'addImage') {
            setImageInsertAfterBlockId(selectedBlockId);
            imageInputRef.current?.click();
            clearSelection();
            return;
        }

        const expansionActions: ExpansionType[] = ['deepen', 'widen', 'ground', 'examples', 'challenge', 'transversal'];
        if (!expansionActions.includes(action as ExpansionType)) return;

        const sourceBlockId = selectedBlockId;
        setIsExpanding(true);
        setGeneratingAfterBlockId(sourceBlockId);

        const sourceBlock = blocks.find(b => b.id === sourceBlockId);
        const blockContext = sourceBlock?.content || '';
        const pageTitle = item?.name || category?.name || 'Content Explorer';

        clearSelection();

        try {
            const actionPrompt = ACTION_PROMPTS[action as keyof typeof ACTION_PROMPTS];
            if (!actionPrompt) return;

            let generatedContent = '';
            const stream = generateStream(SYSTEM_PROMPT, actionPrompt(selectedText, blockContext, pageTitle));
            const newExpansionId = `expansion-${Date.now()}`;
            const blockIndex = blocks.findIndex(b => b.id === sourceBlockId);

            if (blockIndex !== -1) {
                const newBlocks = [...blocks];
                newBlocks.splice(blockIndex + 1, 0, { id: newExpansionId, type: 'expansion', content: '', expansionType: action as ExpansionType });
                setBlocks(newBlocks);
            }

            for await (const chunk of stream) {
                if (chunk.text) {
                    generatedContent += chunk.text;
                    setBlocks(prev => prev.map(b => b.id === newExpansionId ? { ...b, content: generatedContent } : b));
                }
            }

            setBlocks(prev => { setRawContent(blocksToMarkdown(prev)); return prev; });
            setIsDirty(true);
        } catch (error) {
            console.error('Generation error:', error);
        } finally {
            setIsExpanding(false);
            setGeneratingAfterBlockId(null);
        }
    };

    const handleBlockEdit = (id: string, newContent: string) => {
        setBlocks(prev => {
            const updated = prev.map(b => b.id === id ? { ...b, content: newContent } : b);
            setRawContent(blocksToMarkdown(updated));
            return updated;
        });
        setIsDirty(true);
    };

    const handleBlockDelete = (id: string) => {
        setBlocks(prev => {
            const updated = prev.filter(b => b.id !== id);
            setRawContent(blocksToMarkdown(updated));
            return updated;
        });
        setIsDirty(true);
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !imageInsertAfterBlockId) { setImageInsertAfterBlockId(null); return; }

        const reader = new FileReader();
        reader.onload = async () => {
            const base64Data = (reader.result as string).split(',')[1];
            try {
                const response = await fetch('/api/images', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ categoryId: categoryId || 'misc', filename: file.name, data: base64Data, mimeType: file.type }),
                });
                if (!response.ok) throw new Error('Failed to upload image');
                const result = await response.json();
                const blockIndex = blocks.findIndex(b => b.id === imageInsertAfterBlockId);
                if (blockIndex !== -1) {
                    const imageBlock: ContentBlock = { id: `img-${Date.now()}`, type: 'paragraph', content: `![${file.name}](${result.path})` };
                    const newBlocks = [...blocks];
                    newBlocks.splice(blockIndex + 1, 0, imageBlock);
                    setBlocks(newBlocks);
                    setRawContent(blocksToMarkdown(newBlocks));
                    setIsDirty(true);
                }
            } catch (err) {
                console.error('Image upload failed:', err);
                alert('Failed to upload image');
            }
            setImageInsertAfterBlockId(null);
        };
        reader.readAsDataURL(file);
        event.target.value = '';
    };

    const handleSave = async () => {
        setIsSaving(true);
        const storageKey = getStorageKey();
        const contentMarkdown = blocksToMarkdown(blocks);
        const notesMarkdown = formatNotesSection(savedBlocks);
        const fullMarkdown = contentMarkdown + notesMarkdown;

        if (storageKey) {
            localStorage.setItem(`content-${storageKey}`, fullMarkdown);
        }

        const contentPath = getContentPath();
        if (contentPath) {
            try {
                const pathParts = contentPath.split('/').filter(Boolean);
                const filename = pathParts.pop()?.replace('.md', '') || '';
                const folderPath = pathParts.slice(1).join('/');
                await fetch('/api/content', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ categoryId: folderPath, itemId: filename, content: fullMarkdown }),
                });
            } catch (err) {
                console.error('[Save Error]', err);
            }
        }

        await new Promise(resolve => setTimeout(resolve, 300));
        setIsDirty(false);
        setIsSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2000);
    };

    const handleRegenerate = async () => {
        setIsRegenerating(true);
        const currentContent = blocksToMarkdown(blocks);
        try {
            let prompt = '';
            if (contentType === 'item' && item) {
                prompt = ITEM_GENERATION_PROMPT(item.name, item.description, item.aliases || []);
            } else if (contentType === 'category-overview' && category) {
                const categoryItems = getItemsByCategoryId(category.id);
                prompt = CATEGORY_OVERVIEW_PROMPT(category.name, category.description, categoryItems.map(i => i.name));
            }
            if (!prompt) return;

            let generatedContent = '';
            for await (const chunk of generateStream(SYSTEM_PROMPT, prompt)) {
                if (chunk.text) generatedContent += chunk.text;
            }
            setComparisonPanel({ originalContent: currentContent, newContent: generatedContent, isOpen: true });
        } catch (error) {
            console.error('Regeneration error:', error);
            alert('Failed to regenerate content. Please check your API key.');
        } finally {
            setIsRegenerating(false);
        }
    };

    const getHeaderInfo = () => {
        if (contentType === 'item' && item && category) {
            return { subtitle: category.name, title: item.name };
        }
        if (contentType === 'category-overview' && category) {
            return { subtitle: 'Category Overview', title: category.name };
        }
        if (contentType === 'exploration' && explorationSlug) {
            const questionMatch = rawContent.match(/<!-- route: (.+?) -->/);
            return { subtitle: 'Exploration', title: questionMatch?.[1] || explorationSlug.replace(/-/g, ' ') };
        }
        return { subtitle: 'Content Explorer', title: 'Welcome' };
    };

    const headerInfo = getHeaderInfo();
    const showGenerateButton = (contentType === 'item' || contentType === 'category-overview') &&
        !rawContent.includes('## Definition') && !rawContent.includes('## Overview') && !rawContent.includes('Welcome to Content Explorer');

    // Route to specialized views
    if (contentType === 'master-index') {
        return <div className="h-full overflow-y-auto"><MasterIndex /></div>;
    }

    if (contentType === 'item-graph') {
        return <div className="h-full"><ItemGraph /></div>;
    }

    if (contentType === 'interactive-app' && categoryId) {
        const AppComponent = getApp(categoryId, itemId);
        if (AppComponent) {
            return <div className="h-full"><AppComponent /></div>;
        }
    }

    return (
        <div className="h-full flex flex-col">
            <input ref={imageInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

            {/* Header Bar */}
            <div className="flex items-center justify-between px-8 py-4 border-b border-border-subtle bg-bg-secondary/50">
                <div>
                    <div className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">
                        {headerInfo.subtitle}
                    </div>
                    <h1 className="text-2xl font-bold text-text-primary">{headerInfo.title}</h1>
                </div>

                <div className="flex items-center gap-2">
                    {showGenerateButton && (
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-accent-primary text-bg-primary font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                            {isGenerating ? 'Generating...' : 'Generate Content'}
                        </button>
                    )}

                    <button
                        onClick={handleSave}
                        disabled={!isDirty || isSaving}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                            saveSuccess ? 'bg-green-500 text-white'
                            : isDirty ? 'bg-accent-primary text-bg-primary hover:opacity-90'
                            : 'bg-bg-surface text-text-muted cursor-not-allowed'
                        }`}
                    >
                        {isSaving ? <Loader2 size={16} className="animate-spin" /> : saveSuccess ? <Check size={16} /> : <Save size={16} />}
                        {saveSuccess ? 'Saved!' : 'Save'}
                    </button>

                    <button
                        onClick={handleRegenerate}
                        disabled={isRegenerating || isExpanding || isGenerating}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <RefreshCw size={16} className={isRegenerating ? 'animate-spin' : ''} />
                        Regenerate
                    </button>
                </div>
            </div>

            {/* Content */}
            <div ref={contentRef} className="flex-1 min-h-0 overflow-y-auto p-8 max-w-4xl mx-auto w-full">
                {blocks.map((block) => (
                    <div key={block.id}>
                        <Block
                            block={block}
                            onEdit={handleBlockEdit}
                            onSelect={handleSelect}
                            onDelete={block.type === 'expansion' || block.type === 'note' ? handleBlockDelete : undefined}
                        />
                        {generatingAfterBlockId === block.id && isExpanding && (
                            <div className="my-4 flex items-center gap-2 text-accent-primary pl-4 border-l-2 border-accent-primary">
                                <Loader2 size={14} className="animate-spin" />
                                <span className="text-sm">Generating expansion...</span>
                            </div>
                        )}
                    </div>
                ))}

                {/* Saved Blocks Section */}
                {savedBlocks.length > 0 && (
                    <div className="mt-12 pt-8 border-t border-border-subtle">
                        <h3 className="text-sm font-bold text-text-muted uppercase tracking-widest mb-4">
                            Saved Blocks ({savedBlocks.length})
                        </h3>
                        <div className="space-y-3">
                            {savedBlocks.map((saved) => (
                                <div key={saved.id} className="p-4 rounded-lg bg-bg-surface border border-border-subtle relative group">
                                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => setEditingSavedBlockId(editingSavedBlockId === saved.id ? null : saved.id)}
                                            className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-colors"
                                            title="Edit"
                                        >
                                            <Pencil size={14} />
                                        </button>
                                        <button
                                            onClick={() => { setSavedBlocks(prev => prev.filter(s => s.id !== saved.id)); setIsDirty(true); }}
                                            className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    {editingSavedBlockId === saved.id ? (
                                        <div className="space-y-3 pr-16">
                                            <textarea
                                                value={saved.text}
                                                onChange={(e) => { setSavedBlocks(prev => prev.map(s => s.id === saved.id ? { ...s, text: e.target.value } : s)); setIsDirty(true); }}
                                                className="w-full px-3 py-3 rounded-lg bg-bg-primary border border-border-medium text-text-secondary text-sm resize-y min-h-[120px] focus:outline-none focus:border-accent-primary"
                                                rows={6}
                                            />
                                            <input
                                                type="text"
                                                value={saved.annotation || ''}
                                                onChange={(e) => { setSavedBlocks(prev => prev.map(s => s.id === saved.id ? { ...s, annotation: e.target.value } : s)); setIsDirty(true); }}
                                                placeholder="Add a note..."
                                                className="w-full px-3 py-2 rounded-lg bg-bg-primary border border-border-medium text-accent-primary text-sm focus:outline-none focus:border-accent-primary placeholder:text-text-muted"
                                            />
                                            <button onClick={() => setEditingSavedBlockId(null)} className="text-xs text-accent-primary hover:underline">Done editing</button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="text-sm pr-16 prose prose-sm max-w-none text-text-secondary">
                                                <ReactMarkdown
                                                    remarkPlugins={[remarkGfm, [remarkMath, remarkMathOptions], remarkMark]}
                                                    rehypePlugins={[rehypeRaw, rehypeKatex]}
                                                >
                                                    {saved.text}
                                                </ReactMarkdown>
                                            </div>
                                            {saved.annotation && (
                                                <p className="text-accent-primary text-xs mt-2 italic">Note: {saved.annotation}</p>
                                            )}
                                        </>
                                    )}
                                    <p className="text-text-muted text-xs mt-2">{new Date(saved.timestamp).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {selectedText && selectionPosition && (
                <MicroButtons position={selectionPosition} onAction={handleAction} />
            )}

            {comparisonPanel?.isOpen && (
                <ComparisonPanel
                    originalContent={comparisonPanel.originalContent}
                    newContent={comparisonPanel.newContent}
                    onAccept={(c) => { setRawContent(c); setComparisonPanel(null); setIsDirty(true); }}
                    onClose={() => setComparisonPanel(null)}
                />
            )}
        </div>
    );
};
