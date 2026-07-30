import { describe, expect, it } from 'vitest';
import { worldTraceSchema, worldTraces } from '../data/worldTraces';

describe('World Trace corpus', () => {
    it('validates all three curated cases through one schema', () => {
        expect(worldTraces).toHaveLength(3);
        worldTraces.forEach((trace) => {
            expect(worldTraceSchema.parse(trace)).toEqual(trace);
            expect(trace.stages).toHaveLength(9);
            expect(trace.answerability.map((dimension) => dimension.id)).toEqual([
                'recalcitrance', 'discrimination', 'consequentiality', 'contestability',
            ]);
        });
    });
});

