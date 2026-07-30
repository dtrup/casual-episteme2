import { describe, expect, it } from 'vitest';
import { expansionResultSchema } from '../types/gemini';

const valid = {
    action: 'ground',
    title: 'A grounded lens',
    markdown: 'Local evidence supports only a limited claim.',
    claims: [{ text: 'A framework distinction.', status: 'source-backed', sourceIds: ['E-FRAMEWORK-01'] }],
    uncertainty: ['Case-specific evidence is incomplete.'],
    relatedPageIds: [],
    provenance: { model: 'gemini-3.5-flash-lite', generatedAt: new Date(0).toISOString(), status: 'provisional' },
};

describe('Gemini expansion contract', () => {
    it('accepts schema-constrained provisional output', () => {
        expect(expansionResultSchema.parse(valid)).toEqual(valid);
    });

    it('rejects canonical provenance and invented action names', () => {
        expect(() => expansionResultSchema.parse({ ...valid, provenance: { ...valid.provenance, status: 'canonical' } })).toThrow();
        expect(() => expansionResultSchema.parse({ ...valid, action: 'author-page' })).toThrow();
    });
});
