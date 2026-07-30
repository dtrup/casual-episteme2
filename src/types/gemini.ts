import { z } from 'zod';

export const expansionActions = ['deepen', 'concretize', 'trace', 'probe', 'ground', 'challenge', 'cross-scale'] as const;
export type ExpansionAction = typeof expansionActions[number];

export const expansionResultSchema = z.object({
    action: z.enum(expansionActions),
    title: z.string(),
    markdown: z.string(),
    claims: z.array(z.object({
        text: z.string(),
        status: z.enum(['framework', 'inference', 'source-backed', 'source-needed']),
        sourceIds: z.array(z.string()).optional(),
    })),
    uncertainty: z.array(z.string()),
    relatedPageIds: z.array(z.string()),
    provenance: z.object({
        model: z.string(),
        generatedAt: z.string(),
        status: z.literal('provisional'),
    }),
});

export type ExpansionResult = z.infer<typeof expansionResultSchema>;
