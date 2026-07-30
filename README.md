# Content Explorer Template

A reusable template for building AI-powered content exploration apps. Define a TOC structure, and get a fully functional app that loads existing markdown or generates new content via LLM.

---

## Features

| Feature | Description |
|---------|-------------|
| **3-Column Layout** | Resizable sidebar, content area, and context panel |
| **TOC-Driven Navigation** | Define categories/items in JSON → get sidebar navigation |
| **AI Content Generation** | Click an item → loads MD from server or generates via Gemini |
| **Block-Based Editing** | Content is parsed into editable blocks |
| **Microbuttons** | Select text → Deepen, Widen, Ground, Examples, Challenge, Highlight, Annotate, Chat |
| **Expansion Blocks** | AI-generated expansions appear inline below selected text |
| **Note Blocks** | User annotations with distinct styling |
| **Side-by-Side Regenerate** | Regenerate content with comparison view |
| **Dark/Light Theme** | Theme toggle with persistence |
| **Chat Panel** | Ask questions about content |
| **Route Me** | Describe a situation, get LLM routing suggestions |
| **Persistent Storage** | Content saved to markdown files via API |

---

## Quick Start

```bash
# 1. Clone or copy this template
cp -r content-explorer-template my-project
cd my-project

# 2. Install dependencies
npm install

# 3. Configure API key
cp .env.example .env
# Edit .env and add your VITE_GEMINI_API_KEY

# 4. Run dev server
npm run dev
```

Open http://localhost:3000

---

## Configuration

### 1. Define Your TOC Structure

Edit `src/data/index.ts` to define your categories and items:

```typescript
// src/data/index.ts
export const categories: Category[] = [
    {
        id: 'patterns',           // Used in URL and file paths
        name: 'Development Patterns',
        description: 'Universal patterns across traditions',
        color: '#4a9eff',
        items: [1, 2, 3],         // Item IDs in this category
    },
    {
        id: 'arcs',
        name: 'The Four Arcs',
        description: 'Ascending, Descending, Expanding, Cyclical',
        color: '#ff6b9d',
        items: [4, 5, 6, 7],
    },
];

export const items: Item[] = [
    { id: 1, categoryId: 'patterns', name: 'Subject-Object Shift', description: 'From embedded to reflective' },
    { id: 2, categoryId: 'patterns', name: 'Regulation Modes', description: 'External → Effortful → Integrated' },
    { id: 3, categoryId: 'patterns', name: 'Narrative Reconstruction', description: 'Inherited → Crisis → Constructed' },
    { id: 4, categoryId: 'arcs', name: 'Ascending Arc', description: 'Transcendence traditions' },
    { id: 5, categoryId: 'arcs', name: 'Descending Arc', description: 'Embodiment traditions' },
    { id: 6, categoryId: 'arcs', name: 'Expanding Arc', description: 'Complexity and relation' },
    { id: 7, categoryId: 'arcs', name: 'Cyclical Arc', description: 'Return and renewal' },
];
```

### 2. Add Existing Content (Optional)

Place markdown files in `public/content/{categoryId}/{itemId}.md`:

```
public/
  content/
    patterns/
      1.md    ← Content for "Subject-Object Shift"
      2.md    ← Content for "Regulation Modes"
    arcs/
      4.md    ← Content for "Ascending Arc"
```

If a file doesn't exist, the app will generate content via LLM.

### 3. Customize Prompts

Edit `src/prompts/index.ts` to customize how AI generates content:

```typescript
export const SYSTEM_PROMPT = `You are an expert on developmental psychology...`;

export const ACTION_PROMPTS = {
    deepen: (text) => `Go deeper into: "${text}"...`,
    widen: (text) => `Connect to related ideas: "${text}"...`,
    // ...
};
```

---

## Project Structure

```
content-explorer-template/
├── public/
│   └── content/           # Markdown content files (organized by category)
│       └── {categoryId}/
│           └── {itemId}.md
├── src/
│   ├── components/
│   │   ├── Block.tsx           # Editable content block (handles expansion, note, paragraph, etc.)
│   │   ├── ComparisonPanel.tsx # Side-by-side regenerate comparison
│   │   ├── ContentArea.tsx     # Main content with blocks and microbuttons
│   │   ├── ContextPanel.tsx    # Right panel: situation input + chat
│   │   ├── MicroButtons.tsx    # Text selection action buttons
│   │   ├── Sidebar.tsx         # Left navigation (categories + items)
│   │   └── TopBar.tsx          # Header with breadcrumb + theme toggle
│   ├── data/
│   │   └── index.ts            # ← YOUR TOC STRUCTURE GOES HERE
│   ├── prompts/
│   │   └── index.ts            # LLM prompts for generation
│   ├── services/
│   │   └── llm.ts              # Gemini API integration (streaming)
│   ├── stores/
│   │   ├── navigationStore.ts  # Selected category/item state
│   │   └── themeStore.ts       # Dark/light theme state
│   ├── utils/
│   │   ├── blockParser.ts      # Parse markdown into blocks
│   │   └── cn.ts               # Class name utility
│   ├── App.tsx                 # Main layout with resizable panels
│   ├── main.tsx                # Entry point
│   └── index.css               # Tailwind + custom theme variables
├── vite-plugin-content-api.ts  # API for saving content to files
├── vite.config.ts
├── package.json
├── .env.example                # API key template
└── README.md
```

---

## How It Works

### Content Loading

1. User clicks an item in the sidebar
2. App tries to fetch `/content/{categoryId}/{itemId}.md`
3. If file exists → parse into blocks and display
4. If file doesn't exist → generate via LLM using prompts

### Content Saving

1. User makes edits (edit blocks, add expansions, add notes)
2. "Save" button becomes active (turns blue)
3. Click Save → POST to `/api/content` → writes markdown file

### Block System

Content is parsed into typed blocks:

| Block Type | Stored As | Rendered As |
|------------|-----------|-------------|
| `heading` | `## Title` | Heading with level |
| `paragraph` | Plain text | Body text |
| `list` | `- item` | Bullet/numbered list |
| `expansion` | `:::expansion:deepen ... :::` | Colored expansion panel |
| `note` | `:::note ... :::` | Pink user annotation |
| `code` | ``` code ``` | Code block |

### Microbuttons

Select text to see action buttons:

| Button | Action |
|--------|--------|
| Deepen | Generate deeper explanation (LLM) |
| Widen | Connect to related concepts (LLM) |
| Ground | Find scientific or philosophical foundations (LLM) |
| Examples | Generate concrete examples (LLM) |
| Challenge | Generate counterpoints (LLM) |
| Transversal | Cross-domain connections (LLM) |
| Highlight | Toggle ==highlight== markers |
| Keep | Save to "Saved Blocks" section |
| Annotate | Add editable note block below |
| Chat | Send to chat panel |
| Add Block | Insert new paragraph below |

---

## Environment Variables

```bash
# .env
VITE_GEMINI_API_KEY=your_api_key_here
VITE_GEMINI_MODEL=gemini-2.0-flash-exp  # Optional, defaults to gemini-2.0-flash-exp
```

Get an API key at: https://aistudio.google.com/

---

## Customization Guide

### Change Colors/Theme

Edit theme variables in `src/index.css`:

```css
:root.dark {
    --bg-primary: #0a0a0f;
    --accent-primary: #7c5cff;
    /* ... */
}
```

### Add New Block Types

1. Add type to `src/utils/blockParser.ts`:
   ```typescript
   export type BlockType = '...' | 'mytype';
   ```

2. Add parsing logic in `parseMarkdownToBlocks()`

3. Add rendering in `src/components/Block.tsx`

### Add New Microbutton Actions

1. Add action to `src/components/MicroButtons.tsx`:
   ```typescript
   export type MicroButtonAction = '...' | 'myaction';
   const actions = [..., { id: 'myaction', icon: MyIcon, label: 'My Action' }];
   ```

2. Handle action in `src/components/ContentArea.tsx`:
   ```typescript
   if (action === 'myaction') {
       // Your logic
   }
   ```

---

## For LLM Agents

### Key Files to Edit

| Task | File |
|------|------|
| Change TOC/navigation | `src/data/index.ts` |
| Change AI prompts | `src/prompts/index.ts` |
| Change content rendering | `src/components/Block.tsx` |
| Change microbutton actions | `src/components/MicroButtons.tsx`, `src/components/ContentArea.tsx` |
| Change layout | `src/App.tsx` |
| Change styling | `src/index.css` |

### Common Tasks

**Add a new category:**
```typescript
// src/data/index.ts
export const categories = [
    // ... existing
    { id: 'new-cat', name: 'New Category', color: '#ff0000', items: [100, 101] },
];

export const items = [
    // ... existing
    { id: 100, categoryId: 'new-cat', name: 'New Item 1', description: '...' },
    { id: 101, categoryId: 'new-cat', name: 'New Item 2', description: '...' },
];
```

**Pre-populate content:**
Create files in `public/content/{categoryId}/{itemId}.md`

**Change generation behavior:**
Edit prompts in `src/prompts/index.ts`

---

## Deployment

```bash
npm run build
```

Output in `dist/`. Deploy to any static host.

**Note:** The content save API only works in development (Vite server). For production, you'll need a backend API or use client-side storage.

---

## License

MIT
