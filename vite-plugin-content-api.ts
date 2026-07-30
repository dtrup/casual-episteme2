import type { IncomingMessage, ServerResponse } from 'http';
import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { expansionActions, expansionResultSchema, type ExpansionAction } from './src/types/gemini';

interface Options { geminiApiKey?: string; geminiModel?: string }

const evidence = [
    { id: 'E-FRAMEWORK-01', source: 'World-Answerable_Agency.md', excerpt: 'World-answerability requires routes through which conditions can resist expectation and change policy, routing, or targets.' },
    { id: 'E-FRAMEWORK-02', source: 'World-Answerable_Agency.md', excerpt: 'Search structures encounter while verdict structures admissibility and consequence.' },
    { id: 'E-MORPH-01', source: 'consensus-evidence-v0.2.md', excerpt: 'Target-directed interpretations of regeneration require prospective discriminators against fixed dynamical rivals.' },
    { id: 'E-PERCEPT-01', source: 'consensus-evidence-v0.2.md', excerpt: 'Value can reorganize attention, while response bias and resource limitation remain rival explanations.' },
    { id: 'E-AIR-01', source: 'consensus-evidence-v0.2.md', excerpt: 'Placement, custody, transformation, and adjudication jointly shape administrative environmental knowledge.' },
];

const actionInstruction: Record<ExpansionAction, string> = {
    deepen: 'Explain mechanism and implications; distinguish framework claim from inference.',
    concretize: 'Give two specific examples and mark unsourced examples hypothetical.',
    trace: 'Map the passage through relevant World Trace stages and name missing stages.',
    probe: 'Apply target removal, route substitution, perturbation reversal, and standing-change probes.',
    ground: 'Use only supplied local source IDs. Mark unsupported claims source-needed.',
    challenge: 'Give closest rivals, limitations, diagnosis-changing evidence, and falsifiers.',
    'cross-scale': 'Translate across biological, cognitive, and institutional scales without implying mechanism identity.',
};

const responseSchema = {
    type: 'object', additionalProperties: false,
    required: ['action', 'title', 'markdown', 'claims', 'uncertainty', 'relatedPageIds', 'provenance'],
    properties: {
        action: { type: 'string', enum: expansionActions },
        title: { type: 'string' },
        markdown: { type: 'string' },
        claims: { type: 'array', items: {
            type: 'object', additionalProperties: false, required: ['text', 'status'],
            properties: {
                text: { type: 'string' },
                status: { type: 'string', enum: ['framework', 'inference', 'source-backed', 'source-needed'] },
                sourceIds: { type: 'array', items: { type: 'string' } },
            },
        } },
        uncertainty: { type: 'array', items: { type: 'string' } },
        relatedPageIds: { type: 'array', items: { type: 'string' } },
        provenance: { type: 'object', additionalProperties: false, required: ['model', 'generatedAt', 'status'], properties: {
            model: { type: 'string' }, generatedAt: { type: 'string' }, status: { type: 'string', enum: ['provisional'] },
        } },
    },
};

const json = (res: ServerResponse, status: number, value: unknown) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(value));
};

const body = (req: IncomingMessage, limit = 24_000): Promise<Record<string, unknown>> =>
    new Promise((resolve, reject) => {
        let raw = '';
        let rejected = false;
        req.on('data', (chunk) => {
            raw += chunk.toString();
            if (raw.length > limit && !rejected) { rejected = true; reject(new Error('Request body is too large.')); }
        });
        req.on('end', () => {
            if (rejected) return;
            try { resolve(JSON.parse(raw)); } catch { reject(new Error('Invalid JSON request.')); }
        });
    });

const safePart = (value: unknown) => typeof value === 'string' && /^[a-z0-9_-]+$/i.test(value);
const explorationsDir = () => path.join(process.cwd(), 'public', 'content', 'explorations');

export function contentApiPlugin(options: Options = {}): Plugin {
    return {
        name: 'world-answerable-content-api',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                if (req.url?.startsWith('/content/') && req.url.endsWith('.md')) res.setHeader('Cache-Control', 'no-store');
                next();
            });

            server.middlewares.use('/api/gemini/expand', async (req, res, next) => {
                if (req.method !== 'POST') { next(); return; }
                if (!options.geminiApiKey) {
                    json(res, 503, { error: 'Gemini is unavailable: set GEMINI_API_KEY on the local server. Canonical reading and simulations still work.' });
                    return;
                }
                try {
                    const request = await body(req);
                    const action = request.action as ExpansionAction;
                    const page = request.page as Record<string, unknown> | undefined;
                    if (!expansionActions.includes(action)) { json(res, 400, { error: 'Expansion action is not allowlisted.' }); return; }
                    if (typeof request.selection !== 'string' || !request.selection.trim() || !page || typeof page.id !== 'string' || typeof page.title !== 'string') {
                        json(res, 400, { error: 'A passage and valid page metadata are required.' }); return;
                    }
                    const model = options.geminiModel || 'gemini-3.5-flash-lite';
                    const generatedAt = new Date().toISOString();
                    const sourcePacket = evidence.map((entry) => `${entry.id} (${entry.source}): ${entry.excerpt}`).join('\n');
                    const prompt = `ACTION: ${action}
PAGE: ${page.title} (${page.id})
SUMMARY: ${String(page.summary || '').slice(0, 1_000)}
SELECTED PASSAGE:
${request.selection.slice(0, 4_000)}

SURROUNDING BLOCK:
${String(request.surroundingBlock || '').slice(0, 6_000)}

LOCAL EVIDENCE:
${sourcePacket}

INSTRUCTION: ${actionInstruction[action]}
Return a compact provisional expansion with a claim ledger. Never cite anything except the supplied source IDs. Use relatedPageIds only when certain. provenance must be exactly model="${model}", generatedAt="${generatedAt}", status="provisional".`;

                    const upstream = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': options.geminiApiKey },
                        body: JSON.stringify({
                            model,
                            input: prompt,
                            system_instruction: 'You are a contextual microscope inside the World-Answerable Agency atlas. Preserve distinctions and never author canonical doctrine.',
                            store: false,
                            generation_config: { max_output_tokens: 1600, thinking_level: 'low' },
                            response_format: { type: 'text', mime_type: 'application/json', schema: responseSchema },
                        }),
                    });
                    const payload = await upstream.json() as {
                        error?: { message?: string };
                        steps?: Array<{ content?: Array<{ type?: string; text?: string }> }>;
                    };
                    if (!upstream.ok) {
                        json(res, upstream.status === 429 ? 429 : 502, {
                            error: upstream.status === 429
                                ? 'Gemini’s free quota is exhausted for now. The canonical atlas and deterministic lab remain available.'
                                : payload.error?.message || 'Gemini blocked or rejected the request.',
                        });
                        return;
                    }
                    const text = payload.steps?.flatMap((step) => step.content || []).find((part) => part.type === 'text')?.text;
                    if (!text) throw new Error('Gemini returned no structured text.');
                    const result = expansionResultSchema.parse(JSON.parse(text));
                    if (result.action !== action) throw new Error('Gemini returned a mismatched action.');
                    const validIds = new Set(evidence.map((entry) => entry.id));
                    result.claims.forEach((claim) => {
                        if (claim.sourceIds?.some((id) => !validIds.has(id))) throw new Error('Gemini returned an invented local source ID.');
                        if (action === 'ground' && claim.status === 'source-backed' && !claim.sourceIds?.length) throw new Error('A grounded claim omitted its local source ID.');
                    });
                    json(res, 200, result);
                } catch (error) {
                    console.error('[Gemini proxy]', error);
                    json(res, 502, { error: error instanceof Error ? error.message : 'Structured response validation failed.' });
                }
            });

            server.middlewares.use('/api/content', async (req, res, next) => {
                if (req.method !== 'POST') { next(); return; }
                try {
                    const request = await body(req, 1_500_000);
                    const categoryId = request.categoryId;
                    const itemId = request.itemId;
                    if (typeof categoryId !== 'string' || !categoryId.split('/').every(safePart) || !safePart(itemId) || typeof request.content !== 'string') {
                        json(res, 400, { success: false, error: 'Invalid content path or body.' }); return;
                    }
                    const dir = path.join(process.cwd(), 'public', 'content', ...categoryId.split('/'));
                    fs.mkdirSync(dir, { recursive: true });
                    const filePath = path.join(dir, `${itemId}.md`);
                    fs.writeFileSync(filePath, request.content, 'utf8');
                    json(res, 200, { success: true, path: filePath });
                } catch (error) {
                    json(res, 500, { success: false, error: String(error) });
                }
            });

            server.middlewares.use('/api/explorations', (req, res, next) => {
                const dir = explorationsDir();
                if (req.method === 'GET') {
                    if (!fs.existsSync(dir)) { json(res, 200, []); return; }
                    const notes = fs.readdirSync(dir).filter((file) => file.endsWith('.md')).map((file) => {
                        const markdown = fs.readFileSync(path.join(dir, file), 'utf8');
                        return {
                            slug: file.slice(0, -3),
                            question: markdown.match(/<!-- route: (.+?) -->/)?.[1] || file.slice(0, -3).replaceAll('-', ' '),
                            date: markdown.match(/<!-- date: (.+?) -->/)?.[1] || null,
                        };
                    }).sort((a, b) => String(b.date).localeCompare(String(a.date)));
                    json(res, 200, notes);
                    return;
                }
                if (req.method === 'DELETE') {
                    const slug = new URL(req.url || '', 'http://localhost').searchParams.get('slug');
                    if (!safePart(slug)) { json(res, 400, { error: 'Invalid field-note slug.' }); return; }
                    const filePath = path.join(dir, `${slug}.md`);
                    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
                    json(res, 200, { success: true });
                    return;
                }
                next();
            });
        },
    };
}
