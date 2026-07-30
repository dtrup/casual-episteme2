/**
 * Prompt Templates
 * Customize these for your specific topic/domain
 */

export const SYSTEM_PROMPT = `You are a knowledgeable assistant helping users explore content deeply.

## YOUR STYLE
- Be insightful and specific
- Lead with the most interesting insight
- Use concrete examples
- Be concise but thorough
- Don't repeat what the user selected - add new information

## OUTPUT
- Use markdown formatting
- Keep responses focused (2-4 paragraphs typically)
- Bold key terms`;

// Action prompts take (selectedText, blockContext, pageTitle)
export const ACTION_PROMPTS: Record<string, (text: string, blockContext?: string, pageTitle?: string) => string> = {
    deepen: (selectedText, _blockContext, pageTitle) => `
The user is reading about "${pageTitle || 'a topic'}" and selected this text for DEEPER exploration:

"${selectedText}"

Expand on this with more depth and detail. Explore the mechanisms, nuances, and implications. Don't repeat the selection—add new insight. What's underneath this? What makes it work?`,

    widen: (selectedText, _blockContext, pageTitle) => `
The user is reading about "${pageTitle || 'a topic'}" and selected this text and wants to CONNECT it to related ideas:

"${selectedText}"

Connect this to related concepts, adjacent ideas, or parallel patterns in other domains. Show how this relates to a bigger picture. What else does this remind you of?`,

    ground: (selectedText, _blockContext, _pageTitle) => `
The user selected this text and wants to find SCIENTIFIC or PHILOSOPHICAL GROUNDING:

"${selectedText}"

What is the empirical evidence, research, or philosophical tradition behind this? Cite relevant:
- Scientific studies or findings
- Philosophical frameworks or thinkers
- Theoretical foundations
- Historical origins of this idea

Be specific about sources and how they support this concept.`,

    examples: (selectedText, _blockContext, _pageTitle) => `
The user selected this text and wants EXAMPLES:

"${selectedText}"

Provide 3-5 clear, concrete examples that illustrate this concept. Each example should be:
- Specific and vivid (not abstract)
- From different contexts when possible
- Briefly explained (1-2 sentences each)

Format as a bullet list.`,

    challenge: (selectedText, _blockContext, _pageTitle) => `
The user selected this text and wants you to CHALLENGE it:

"${selectedText}"

Offer a counterpoint, limitation, or alternative perspective. What might be wrong or incomplete about this? What are the edge cases? Play devil's advocate.`,

    transversal: (selectedText, _blockContext, pageTitle) => `
The user is reading about "${pageTitle || 'a topic'}" and selected this text and wants a TRANSVERSAL connection:

"${selectedText}"

Find surprising connections to completely different domains. Show how patterns from unrelated fields illuminate this. Think across disciplines.`,
};

export const ROUTING_PROMPT = (situation: string) => `
The user described this situation:

"${situation}"

Analyze this and suggest:
1. What's the core issue or question here?
2. What domains or topics would be most relevant?
3. What specific concepts should they explore?
4. What action would you recommend?

Be specific and actionable.`;

export const ITEM_GENERATION_PROMPT = (
    name: string,
    description: string,
    aliases: string[]
) => `Generate comprehensive, well-structured content about: **${name}**

Description: ${description}
${aliases.length > 0 ? `Also known as: ${aliases.join(', ')}` : ''}

Create a thorough exploration using markdown. Include:
- A clear definition and core concept
- The key mechanisms and how it works
- Why it matters and what makes it interesting
- Concrete examples from multiple domains
- Common patterns, variations, or related ideas
- Potential pitfalls or misconceptions

Use markdown headers (##, ###), prose paragraphs, and bullet points where appropriate.
Write with insight and depth. Be specific rather than generic.`;

export const CATEGORY_OVERVIEW_PROMPT = (
    name: string,
    description: string,
    items: string[]
) => `Generate a comprehensive overview of the category: **${name}**

Description: ${description}

Items in this category: ${items.join(', ')}

Create a synthesis that:
- Explains what unifies these items as a category
- Describes the key themes and patterns across them
- Highlights how they relate to each other
- Suggests how to navigate or prioritize them
- Points out what's unique about this category's perspective

Use markdown formatting. Write at a level that helps orient someone new to this area.`;
