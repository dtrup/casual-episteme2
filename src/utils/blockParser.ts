export type BlockType = 'heading' | 'paragraph' | 'list' | 'code' | 'generated' | 'expansion' | 'note';

export type ExpansionType = 'deepen' | 'concretize' | 'trace' | 'probe' | 'ground' | 'challenge' | 'cross-scale';

export interface ContentBlock {
    id: string;
    type: BlockType;
    content: string;
    level?: number;
    language?: string;
    expansionType?: ExpansionType;
}

export interface SavedNote {
    id: string;
    type: 'keep' | 'annotate';
    text: string;
    annotation?: string;
    timestamp: string;
    source?: {
        unitId?: number;
        conceptName?: string;
        primitiveId?: string;
    };
}

const EXPANSION_TYPES: ExpansionType[] = ['deepen', 'concretize', 'trace', 'probe', 'ground', 'challenge', 'cross-scale'];

export function parseMarkdownToBlocks(markdown: string, prefix: string = 'block'): ContentBlock[] {
    if (!markdown) return [];

    // Debug: Check if markdown contains expansion blocks
    if (markdown.includes(':::expansion:')) {
        console.log('[BlockParser] Input contains expansion markers');
        console.log('[BlockParser] Input preview:', markdown.substring(0, 300));
    }

    const blocks: ContentBlock[] = [];
    const lines = markdown.split('\n');
    let currentContent: string[] = [];
    let currentType: BlockType | null = null;
    let currentLevel: number | undefined;
    let currentLanguage: string | undefined;
    let currentExpansionType: ExpansionType | undefined;
    let inCodeBlock = false;
    let inExpansionBlock = false;

    const pushBlock = () => {
        if (currentType && currentContent.length > 0) {
            blocks.push({
                id: `${prefix}-${blocks.length}`,
                type: currentType,
                content: currentContent.join('\n'),
                level: currentLevel,
                language: currentLanguage,
                expansionType: currentExpansionType,
            });
        }
        currentContent = [];
        currentType = null;
        currentLevel = undefined;
        currentLanguage = undefined;
        currentExpansionType = undefined;
    };

    let inNoteBlock = false;

    lines.forEach((line) => {
        const trimmed = line.trim();

        // Handle expansion blocks (:::expansion:type ... :::)
        const expansionStartMatch = trimmed.match(/^:::expansion:(\w+)$/);
        if (expansionStartMatch && EXPANSION_TYPES.includes(expansionStartMatch[1] as ExpansionType)) {
            console.log('[BlockParser] Found expansion start:', expansionStartMatch[1]);
            pushBlock();
            inExpansionBlock = true;
            currentType = 'expansion';
            currentExpansionType = expansionStartMatch[1] as ExpansionType;
            return;
        }

        // Handle note blocks (:::note ... :::)
        if (trimmed === ':::note') {
            pushBlock();
            inNoteBlock = true;
            currentType = 'note';
            return;
        }

        if (trimmed === ':::' && inExpansionBlock) {
            console.log('[BlockParser] Found expansion end, content lines:', currentContent.length);
            pushBlock();
            inExpansionBlock = false;
            return;
        }

        if (trimmed === ':::' && inNoteBlock) {
            pushBlock();
            inNoteBlock = false;
            return;
        }

        if (inExpansionBlock || inNoteBlock) {
            currentContent.push(line);
            return;
        }

        // Handle code blocks
        if (trimmed.startsWith('```')) {
            if (inCodeBlock) {
                pushBlock();
                inCodeBlock = false;
            } else {
                pushBlock();
                inCodeBlock = true;
                currentType = 'code';
                currentLanguage = trimmed.slice(3).trim();
            }
            return;
        }

        if (inCodeBlock) {
            currentContent.push(line);
            return;
        }

        // Handle headings
        const headingMatch = line.match(/^(#{1,6})\s+(.*)/);
        if (headingMatch) {
            pushBlock();
            blocks.push({
                id: `${prefix}-${blocks.length}`,
                type: 'heading',
                content: headingMatch[2],
                level: headingMatch[1].length,
            });
            return;
        }

        // Handle empty lines
        if (!trimmed) {
            pushBlock();
            return;
        }

        // Handle lists
        const isListItem = trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.match(/^\d+\.\s/);
        if (isListItem) {
            if (currentType && currentType !== 'list') {
                pushBlock();
            }
            currentType = 'list';
            currentContent.push(line);
            return;
        }

        // Default to paragraph
        if (!currentType) {
            currentType = 'paragraph';
        }
        currentContent.push(line);
    });

    pushBlock();

    // Filter out empty expansion blocks
    const filteredBlocks = blocks.filter(b => {
        if (b.type === 'expansion' && (!b.content || b.content.trim().length === 0)) {
            console.log('[BlockParser] Filtering out empty expansion block:', b.expansionType);
            return false;
        }
        return true;
    });

    console.log('[BlockParser] Parsed', filteredBlocks.length, 'blocks (filtered from', blocks.length, ')');
    const expansionBlocks = filteredBlocks.filter(b => b.type === 'expansion');
    if (expansionBlocks.length > 0) {
        console.log('[BlockParser] Found', expansionBlocks.length, 'expansion blocks:', expansionBlocks.map(b => b.expansionType));
    }

    return filteredBlocks;
}

// Helper to format expansion block as markdown
// Ensures blank line before expansion for better GitHub rendering
export function formatExpansionBlock(type: ExpansionType, content: string): string {
    return `\n\n:::expansion:${type}\n${content.trim()}\n:::\n`;
}

// Parse saved notes from markdown (at the end of file in :::notes section)
export function parseNotesFromMarkdown(markdown: string): SavedNote[] {
    const notesMatch = markdown.match(/:::notes\n([\s\S]*?)$/);
    if (!notesMatch) return [];

    const notesContent = notesMatch[1];
    const notes: SavedNote[] = [];

    // Parse each note block: <!-- note:id:type:timestamp --> or <!-- note:id:type:timestamp:source -->
    // Timestamp is ISO format with colons, source is optional (concept-X, unit-X, primitive-X)
    const noteRegex = /<!-- note:([^:]+):([^:]+):(\d{4}-\d{2}-\d{2}T[\d:.]+Z)(?::(concept-[^>]+|unit-[^>]+|primitive-[^>]+))? -->\n([\s\S]*?)(?=<!-- note:|$)/g;
    let match;

    while ((match = noteRegex.exec(notesContent)) !== null) {
        const [, id, type, timestamp, source, content] = match;
        const lines = content.trim().split('\n');

        // Collect all text lines (may span multiple paragraphs)
        // Stop when we hit an annotation line (*Note:)
        const textLines: string[] = [];
        let annotation: string | undefined;

        for (const line of lines) {
            if (line.startsWith('*Note:')) {
                annotation = line.replace(/^\*Note:\s*/, '').replace(/\*$/, '');
                break;
            }
            // Strip leading > from quoted lines
            const cleanLine = line.startsWith('> ') ? line.slice(2) : line;
            textLines.push(cleanLine);
        }

        const text = textLines.join('\n').trim();

        // Parse source information (format: "unit-123", "concept-Name", "primitive-abc")
        let parsedSource: { unitId?: number; conceptName?: string; primitiveId?: string } | undefined;
        if (source) {
            const trimmedSource = source.trim();
            const [sourceType, ...rest] = trimmedSource.split('-');
            const sourceId = rest.join('-'); // Re-join in case name has dashes
            if (sourceType === 'unit') {
                parsedSource = { unitId: parseInt(sourceId, 10) };
            } else if (sourceType === 'concept') {
                parsedSource = { conceptName: sourceId };
            } else if (sourceType === 'primitive') {
                parsedSource = { primitiveId: sourceId };
            }
        }

        notes.push({
            id,
            type: type as 'keep' | 'annotate',
            text,
            annotation,
            timestamp,
            source: parsedSource,
        });
    }

    return notes;
}

// Format saved notes as markdown section
export function formatNotesSection(notes: SavedNote[]): string {
    if (notes.length === 0) return '';

    let section = '\n\n:::notes\n';

    for (const note of notes) {
        // Format source as "unit-123", "concept-Name", or "primitive-abc"
        let sourceStr = '';
        if (note.source) {
            if (note.source.unitId !== undefined) {
                sourceStr = `:unit-${note.source.unitId}`;
            } else if (note.source.conceptName !== undefined) {
                sourceStr = `:concept-${note.source.conceptName}`;
            } else if (note.source.primitiveId !== undefined) {
                sourceStr = `:primitive-${note.source.primitiveId}`;
            }
        }

        section += `<!-- note:${note.id}:${note.type}:${note.timestamp}${sourceStr} -->\n`;
        section += `> ${note.text}\n`;
        if (note.annotation) {
            section += `*Note: ${note.annotation}*\n`;
        }
        section += '\n';
    }

    return section;
}

// Remove notes section from markdown (for getting clean content)
export function stripNotesSection(markdown: string): string {
    return markdown.replace(/\n*:::notes\n[\s\S]*$/, '');
}
