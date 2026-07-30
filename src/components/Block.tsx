import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import { remarkMark } from 'remark-mark-highlight';
import 'katex/dist/katex.min.css';
import { cn } from '../utils/cn';
import type { ContentBlock, ExpansionType } from '../utils/blockParser';
import { ChevronDown, ChevronRight, BookOpen, Sword, RefreshCw, Trash2, List, FlaskConical, Route } from 'lucide-react';

// Ensure content has proper paragraph breaks for markdown rendering
function ensureParagraphBreaks(content: string): string {
    // If content already has double newlines, it's properly formatted
    if (content.includes('\n\n')) {
        return content;
    }

    // Split on single newlines and join with double newlines
    // This handles cases where LLM uses single newlines between paragraphs
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length > 1) {
        return lines.join('\n\n');
    }

    // If it's all one block of text, try to split on sentence boundaries
    // Look for patterns like ". Capital" or "." followed by bold text
    const processed = content
        .replace(/\.\s+([A-Z])/g, '.\n\n$1')  // Period followed by capital letter
        .replace(/\.\s+(\*\*)/g, '.\n\n$1');   // Period followed by bold

    return processed;
}

const EXPANSION_CONFIG: Record<ExpansionType, { icon: any; label: string; color: string; bgColor: string }> = {
    deepen: { icon: ChevronDown, label: 'Deepened', color: 'text-blue-400', bgColor: 'bg-blue-500/10 border-blue-500/30' },
    concretize: { icon: List, label: 'Concretized', color: 'text-emerald-400', bgColor: 'bg-emerald-500/10 border-emerald-500/30' },
    trace: { icon: Route, label: 'Traced', color: 'text-purple-400', bgColor: 'bg-purple-500/10 border-purple-500/30' },
    probe: { icon: FlaskConical, label: 'Probed', color: 'text-cyan-400', bgColor: 'bg-cyan-500/10 border-cyan-500/30' },
    ground: { icon: BookOpen, label: 'Grounded', color: 'text-amber-400', bgColor: 'bg-amber-500/10 border-amber-500/30' },
    challenge: { icon: Sword, label: 'Challenged', color: 'text-red-400', bgColor: 'bg-red-500/10 border-red-500/30' },
    'cross-scale': { icon: RefreshCw, label: 'Cross-scale', color: 'text-teal-400', bgColor: 'bg-teal-500/10 border-teal-500/30' },
};

interface BlockProps {
    block: ContentBlock;
    onEdit?: (id: string, content: string) => void;
    onSelect?: (text: string, blockId: string, rect: DOMRect) => void;
    onDelete?: (id: string) => void;
}

export const Block = ({ block, onEdit, onSelect, onDelete }: BlockProps) => {
    const [isEditing, setIsEditing] = useState(block.type === 'note' && block.content === '');
    const [editContent, setEditContent] = useState(block.content);
    const [isCollapsed, setIsCollapsed] = useState(false);

    // Listen for editBlock events to start editing
    useEffect(() => {
        const handleEditBlock = (e: CustomEvent<{ blockId: string }>) => {
            if (e.detail.blockId === block.id) {
                setIsEditing(true);
            }
        };
        window.addEventListener('editBlock', handleEditBlock as EventListener);
        return () => window.removeEventListener('editBlock', handleEditBlock as EventListener);
    }, [block.id]);

    // Sync edit content with block content when block changes (but not while editing)
    useEffect(() => {
        if (!isEditing) {
            setEditContent(block.content);
        }
    }, [block.content, isEditing]);

    // Use block.content for display, editContent only for editing
    const displayContent = isEditing ? editContent : block.content;

    const handleMouseUp = () => {
        const selection = window.getSelection();
        if (selection && selection.toString().trim()) {
            const range = selection.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            onSelect?.(selection.toString().trim(), block.id, rect);
        }
    };

    const renderContent = () => {
        if (isEditing) {
            return (
                <textarea
                    autoFocus
                    className="w-full min-h-[120px] bg-bg-surface/30 border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-primary/30 resize-y p-4 leading-relaxed font-inherit text-inherit text-text-primary"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    onBlur={() => {
                        setIsEditing(false);
                        onEdit?.(block.id, editContent);
                    }}
                    rows={Math.max(5, editContent.split('\n').length + 2)}
                />
            );
        }

        // Enhanced prose styles for better readability
        const proseStyles = cn(
            "prose prose-invert max-w-none transition-colors duration-200",
            // Headings with generous spacing
            "prose-headings:font-semibold prose-headings:tracking-tight",
            "prose-h1:text-3xl prose-h1:mt-12 prose-h1:mb-6",
            "prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-5 prose-h2:border-b prose-h2:border-border-subtle prose-h2:pb-3",
            "prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4",
            "prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-3",
            // Paragraphs with better line height and spacing
            "prose-p:text-base prose-p:leading-[1.8] prose-p:text-text-secondary prose-p:mb-5",
            // Lists with good spacing
            "prose-ul:my-5 prose-ul:space-y-2",
            "prose-ol:my-5 prose-ol:space-y-2",
            "prose-li:text-text-secondary prose-li:leading-relaxed",
            // Strong text highlighted
            "prose-strong:text-text-primary prose-strong:font-semibold",
            // Links and emphasis
            "prose-em:text-accent-primary/80",
            "prose-a:text-accent-primary prose-a:no-underline hover:prose-a:underline",
            // Blockquotes
            "prose-blockquote:border-l-4 prose-blockquote:border-accent-primary/50 prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:text-text-muted prose-blockquote:my-6",
            // Horizontal rules for section separation
            "prose-hr:my-10 prose-hr:border-border-medium"
        );

        // Expansion blocks get special styling with collapse/expand and delete
        if (block.type === 'expansion' && block.expansionType) {
            const config = EXPANSION_CONFIG[block.expansionType];
            const Icon = config.icon;
            return (
                <div
                    className={cn(
                        "ml-4 rounded-xl border-l-4 transition-all relative group/expansion",
                        config.bgColor
                    )}
                >
                    {/* Header - always visible, clickable to collapse/expand */}
                    <div
                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-white/5 rounded-t-xl"
                        onClick={() => setIsCollapsed(!isCollapsed)}
                    >
                        <div className={cn("flex items-center gap-2 text-xs uppercase tracking-widest font-medium", config.color)}>
                            {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                            <Icon size={14} />
                            {config.label}
                            {isCollapsed && <span className="text-text-muted lowercase normal-case ml-2">({displayContent.split('\n').length} lines)</span>}
                        </div>

                        {/* Delete button - always visible */}
                        {onDelete && (
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(block.id);
                                }}
                                className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                title="Delete this expansion"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>

                    {/* Content - collapsible */}
                    {!isCollapsed && (
                        <div
                            className="px-6 pb-5 pt-2"
                            onDoubleClick={() => setIsEditing(true)}
                            onMouseUp={handleMouseUp}
                        >
                            <div className={cn(proseStyles, "expansion-prose")}>
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: true }], remarkMark]}
                                    rehypePlugins={[rehypeRaw, rehypeKatex]}
                                    components={{
                                        mark: ({ children }) => (
                                            <mark className="bg-yellow-500/30 text-inherit px-0.5 rounded-sm">{children}</mark>
                                        )
                                    }}
                                >
                                    {ensureParagraphBreaks(displayContent)}
                                </ReactMarkdown>
                            </div>
                        </div>
                    )}
                </div>
            );
        }

        // Note blocks - user annotations with distinct styling
        if (block.type === 'note') {
            return (
                <div
                    className="ml-4 rounded-xl border-l-4 border-pink-500/50 bg-pink-500/5 p-4 relative group/note"
                >
                    <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2 text-xs uppercase tracking-widest font-medium text-pink-400">
                            📝 My Note
                        </div>
                        {onDelete && (
                            <button
                                onClick={() => onDelete(block.id)}
                                className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors opacity-0 group-hover/note:opacity-100"
                                title="Delete this note"
                            >
                                <Trash2 size={14} />
                            </button>
                        )}
                    </div>
                    <div
                        className="text-sm italic text-pink-200/80 font-serif leading-relaxed"
                        onDoubleClick={() => setIsEditing(true)}
                    >
                        {displayContent}
                    </div>
                </div>
            );
        }

        return (
            <div
                className={cn(
                    proseStyles,
                    block.type === 'heading' && block.level === 1 && "first:mt-0",
                    block.type === 'code' && "bg-bg-surface/50 p-6 rounded-xl border border-border-subtle my-8 overflow-x-auto"
                )}
                onDoubleClick={() => setIsEditing(true)}
                onMouseUp={handleMouseUp}
            >
                <ReactMarkdown
                    remarkPlugins={[remarkGfm, [remarkMath, { singleDollarTextMath: true }], remarkMark]}
                    rehypePlugins={[rehypeRaw, rehypeKatex]}
                    components={{
                        mark: ({ children }) => (
                            <mark className="bg-yellow-500/30 text-inherit px-0.5 rounded-sm">{children}</mark>
                        )
                    }}
                >
                    {block.type === 'heading' ? `${'#'.repeat(block.level || 1)} ${displayContent}` :
                        block.type === 'code' ? `\`\`\`${block.language || ''}\n${displayContent}\n\`\`\`` :
                            displayContent}
                </ReactMarkdown>
            </div>
        );
    };

    // Different margin based on block type for better visual rhythm
    const blockMargin = cn(
        "group relative",
        block.type === 'heading' && (block.level || 1) <= 2 ? "mb-8" :
            block.type === 'heading' ? "mb-6" :
                block.type === 'list' ? "mb-6" :
                    block.type === 'code' ? "mb-8" :
                        block.type === 'expansion' ? "mb-6 mt-4" :
                            "mb-5"
    );

    const headingId = block.type === 'heading'
        ? block.content.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
        : undefined;

    return (
        <div className={blockMargin} id={headingId}>
            {renderContent()}
        </div>
    );
};
