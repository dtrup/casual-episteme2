import { expansionResultSchema, type ExpansionAction, type ExpansionResult } from '../types/gemini';

export interface ExpansionRequest {
    action: ExpansionAction;
    selection: string;
    surroundingBlock: string;
    page: {
        id: string;
        title: string;
        summary: string;
        categoryId: string;
    };
}

export async function requestExpansion(request: ExpansionRequest): Promise<ExpansionResult> {
    const response = await fetch('/api/gemini/expand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
    });
    const payload = await response.json().catch(() => ({ error: 'The local proxy returned an unreadable response.' }));
    if (!response.ok) throw new Error(payload.error || `Gemini request failed (${response.status}).`);
    return expansionResultSchema.parse(payload);
}

