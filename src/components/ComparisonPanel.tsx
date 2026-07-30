import { useState, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight, Plus, Check, Edit3, Save } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { cn } from '../utils/cn';

interface ComparisonPanelProps {
    originalContent: string;
    newContent: string;
    onAccept: (content: string) => void;
    onClose: () => void;
}

interface ContentSection {
    id: string;
    content: string;
}

// Split markdown into logical sections (by headers)
function splitIntoSections(content: string): ContentSection[] {
    const sections: ContentSection[] = [];
    const lines = content.split('\n');
    let currentSection: string[] = [];
    let sectionIndex = 0;

    const pushSection = () => {
        const text = currentSection.join('\n').trim();
        if (text) {
            sections.push({
                id: `section-${sectionIndex++}`,
                content: text,
            });
        }
        currentSection = [];
    };

    for (const line of lines) {
        // Split on headers
        if (line.match(/^#{1,6}\s/) && currentSection.length > 0) {
            pushSection();
        }
        currentSection.push(line);
    }
    pushSection();

    return sections;
}

export const ComparisonPanel = ({
    originalContent,
    newContent,
    onAccept,
    onClose,
}: ComparisonPanelProps) => {
    const newSections = useMemo(() => splitIntoSections(newContent), [newContent]);

    // Editable original content
    const [editableOriginal, setEditableOriginal] = useState(originalContent);
    const [isEditingOriginal, setIsEditingOriginal] = useState(false);

    // Track which sections from new content have been added
    const [addedSections, setAddedSections] = useState<Set<string>>(new Set());

    // Sections added from new content
    const [appendedContent, setAppendedContent] = useState<string[]>([]);

    const addSection = (section: ContentSection) => {
        if (!addedSections.has(section.id)) {
            setAddedSections(prev => new Set([...prev, section.id]));
            setAppendedContent(prev => [...prev, section.content]);
        }
    };

    const removeAppendedSection = (idx: number) => {
        setAppendedContent(prev => prev.filter((_, i) => i !== idx));
        // Note: we don't remove from addedSections to keep the visual indicator
    };

    const handleAcceptOriginal = () => {
        onAccept(editableOriginal);
    };

    const handleAcceptNew = () => {
        onAccept(newContent);
    };

    const handleAcceptWithAdditions = () => {
        // Original content + any added sections
        const finalContent = appendedContent.length > 0
            ? editableOriginal + '\n\n' + appendedContent.join('\n\n')
            : editableOriginal;
        onAccept(finalContent);
    };

    return (
        <div className="fixed inset-0 z-50 bg-bg-primary/98 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-bg-surface">
                <h2 className="text-lg font-semibold">Compare Content</h2>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleAcceptOriginal}
                        className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border border-border-subtle bg-bg-elevated hover:bg-bg-primary transition-colors"
                    >
                        <ChevronLeft size={16} />
                        Keep Original
                    </button>
                    {appendedContent.length > 0 && (
                        <button
                            onClick={handleAcceptWithAdditions}
                            className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-green-500/20 border border-green-500/40 text-green-400 hover:bg-green-500/30 transition-colors font-medium"
                        >
                            <Check size={16} />
                            Save with {appendedContent.length} Added
                        </button>
                    )}
                    <button
                        onClick={handleAcceptNew}
                        className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-accent-primary/20 border border-accent-primary/40 text-accent-primary hover:bg-accent-primary/30 transition-colors"
                    >
                        Replace with New
                        <ChevronRight size={16} />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 text-text-muted hover:text-text-primary transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="flex-1 flex overflow-hidden">
                {/* Original Panel - Editable */}
                <div className="w-1/2 flex flex-col border-r border-border-subtle">
                    <div className="px-4 py-2 bg-bg-surface border-b border-border-subtle flex items-center justify-between">
                        <span className="text-sm font-medium text-amber-400">Your Current Content</span>
                        <button
                            onClick={() => setIsEditingOriginal(!isEditingOriginal)}
                            className={cn(
                                "flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors",
                                isEditingOriginal
                                    ? "bg-amber-500/20 text-amber-400"
                                    : "text-text-muted hover:text-text-primary"
                            )}
                        >
                            {isEditingOriginal ? <Save size={12} /> : <Edit3 size={12} />}
                            {isEditingOriginal ? 'Preview' : 'Edit'}
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6">
                        {isEditingOriginal ? (
                            <textarea
                                value={editableOriginal}
                                onChange={(e) => setEditableOriginal(e.target.value)}
                                className="w-full h-full min-h-[400px] bg-bg-elevated border border-border-subtle rounded-lg p-4 text-sm font-mono resize-none focus:outline-none focus:ring-1 focus:ring-amber-400/50"
                                placeholder="Edit your content here..."
                            />
                        ) : (
                            <div className="prose prose-invert prose-sm max-w-none">
                                <ReactMarkdown>{editableOriginal}</ReactMarkdown>
                            </div>
                        )}

                        {/* Show appended sections preview */}
                        {appendedContent.length > 0 && (
                            <div className="mt-6 pt-6 border-t-2 border-dashed border-green-500/30">
                                <div className="text-xs text-green-400 uppercase tracking-wider mb-4 font-medium">
                                    + Will be added at the end:
                                </div>
                                {appendedContent.map((content, idx) => (
                                    <div key={idx} className="mb-4 p-3 rounded-lg bg-green-500/10 border border-green-500/30 relative group">
                                        <button
                                            onClick={() => removeAppendedSection(idx)}
                                            className="absolute top-2 right-2 p-1 rounded bg-red-500/20 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/30"
                                            title="Remove"
                                        >
                                            <X size={12} />
                                        </button>
                                        <div className="prose prose-invert prose-sm max-w-none text-xs">
                                            <ReactMarkdown>{content}</ReactMarkdown>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* New Panel */}
                <div className="w-1/2 flex flex-col">
                    <div className="px-4 py-2 bg-bg-surface border-b border-border-subtle flex items-center justify-between">
                        <span className="text-sm font-medium text-accent-primary">New Generated Content</span>
                        <span className="text-xs text-text-muted">Click + to add sections</span>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {newSections.map((section) => {
                            const isAdded = addedSections.has(section.id);
                            return (
                                <div
                                    key={section.id}
                                    className={cn(
                                        "group relative p-4 rounded-lg border transition-colors",
                                        isAdded
                                            ? "bg-green-500/10 border-green-500/40"
                                            : "bg-bg-surface border-border-subtle hover:border-accent-primary/50"
                                    )}
                                >
                                    {!isAdded && (
                                        <button
                                            onClick={() => addSection(section)}
                                            className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded bg-accent-primary/20 text-accent-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-accent-primary/30"
                                            title="Add to original content"
                                        >
                                            <Plus size={12} />
                                            Add
                                        </button>
                                    )}
                                    {isAdded && (
                                        <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs">
                                            <Check size={12} />
                                            Added
                                        </div>
                                    )}
                                    <div className="prose prose-invert prose-sm max-w-none">
                                        <ReactMarkdown>{section.content}</ReactMarkdown>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-3 border-t border-border-subtle bg-bg-surface text-center text-xs text-text-muted">
                Edit your original content on the left. Click <Plus size={10} className="inline" /> on sections from the new content to append them.
            </div>
        </div>
    );
};
