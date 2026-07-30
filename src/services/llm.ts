/**
 * LLM Service - Gemini API integration with streaming support
 */

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';
const MODEL = import.meta.env.VITE_GEMINI_MODEL || 'gemini-1.5-flash-latest';

if (!API_KEY) {
    console.warn('VITE_GEMINI_API_KEY is not set. AI features will not work.');
}

export interface StreamChunk {
    text: string;
    done: boolean;
}

/**
 * Generate streaming content from Gemini
 */
export async function* generateStream(
    systemPrompt: string,
    userPrompt: string
): AsyncGenerator<StreamChunk> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:streamGenerateContent?key=${API_KEY}`;

    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: fullPrompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('No response body available');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
            const { done, value } = await reader.read();

            if (done) {
                if (buffer.trim()) {
                    try {
                        const jsonData = buffer.trim();
                        if (jsonData.startsWith('[')) {
                            const parsed = JSON.parse(jsonData);
                            for (const item of parsed) {
                                const text = item.candidates?.[0]?.content?.parts?.[0]?.text;
                                if (text) yield { text, done: false };
                            }
                        }
                    } catch { /* ignore */ }
                }
                yield { text: '', done: true };
                break;
            }

            buffer += decoder.decode(value, { stream: true });

            // Try to parse as complete JSON array
            try {
                if (buffer.trim().startsWith('[') && buffer.trim().endsWith(']')) {
                    const parsed = JSON.parse(buffer.trim());
                    for (const item of parsed) {
                        const text = item.candidates?.[0]?.content?.parts?.[0]?.text;
                        if (text) yield { text, done: false };
                    }
                    buffer = '';
                    continue;
                }
            } catch { /* not complete yet */ }

            // Extract complete JSON objects
            let startIdx = -1;
            let braceCount = 0;
            let inString = false;
            let escapeNext = false;

            for (let i = 0; i < buffer.length; i++) {
                const char = buffer[i];
                if (escapeNext) { escapeNext = false; continue; }
                if (char === '\\' && inString) { escapeNext = true; continue; }
                if (char === '"') { inString = !inString; continue; }
                if (inString) continue;

                if (char === '{') {
                    if (braceCount === 0) startIdx = i;
                    braceCount++;
                } else if (char === '}') {
                    braceCount--;
                    if (braceCount === 0 && startIdx !== -1) {
                        const jsonStr = buffer.slice(startIdx, i + 1);
                        try {
                            const data = JSON.parse(jsonStr);
                            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                            if (text) yield { text, done: false };
                        } catch { /* ignore */ }
                        buffer = buffer.slice(i + 1);
                        i = -1;
                        startIdx = -1;
                    }
                }
            }
        }
    } catch (error) {
        console.error('Stream generation error:', error);
        throw error;
    }
}

/**
 * Generate complete content (non-streaming) from Gemini
 */
export async function generateContent(
    systemPrompt: string,
    userPrompt: string
): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;
    const fullPrompt = `${systemPrompt}\n\n${userPrompt}`;

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ parts: [{ text: fullPrompt }] }],
                generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
        }

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('No response from AI');

        return text;
    } catch (error) {
        console.error('Content generation error:', error);
        throw error;
    }
}
