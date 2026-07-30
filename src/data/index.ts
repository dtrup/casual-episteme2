export type PageKind =
    | 'overview'
    | 'concept'
    | 'world-trace'
    | 'comparison'
    | 'protocol'
    | 'lab'
    | 'reference';

export type PageStatus =
    | 'canonical'
    | 'authored-seed'
    | 'generated-unreviewed'
    | 'reviewed';

export interface ExplorerPage {
    id: string;
    categoryId: string;
    slug: string;
    name: string;
    title: string;
    description: string;
    summary: string;
    kind: PageKind;
    status: PageStatus;
    order: number;
    tags: string[];
    contentPath: string;
    aliases?: string[];
    traceId?: string;
    appId?: string;
}

export type Item = ExplorerPage;

export interface Category {
    id: string;
    slug: string;
    name: string;
    description: string;
    color: string;
    order: number;
    items: string[];
}

export const toSlug = (name: string): string =>
    name
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^\w\s-]/g, '')
        .replace(/_/g, '-')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

type PageSeed = {
    title: string;
    summary: string;
    kind?: PageKind;
    status?: PageStatus;
    traceId?: string;
    appId?: string;
    tags?: string[];
};

type CategorySeed = Omit<Category, 'items'> & { pages: PageSeed[] };

const categorySeeds: CategorySeed[] = [
    {
        id: 'orientation',
        slug: 'orientation',
        name: 'Orientation',
        description: 'The wager, vocabulary, and reading grammar of world-answerable agency.',
        color: '#dc7a54',
        order: 1,
        pages: [
            { title: 'The wager: intelligence alters its epistemic environment', summary: 'Why acting intelligently also means changing the routes by which the world can answer back.', kind: 'overview' },
            { title: 'How a target shapes an available world', summary: 'Targets tune salience, mobilize search, and make some differences consequential.' },
            { title: 'The double power of search and verdict', summary: 'Search determines what enters consideration; verdict determines what survives it.' },
            { title: 'Responsiveness, adaptation, and answerability', summary: 'Three increasingly demanding relations between a system and its conditions.' },
            { title: 'How to read a World Trace', summary: 'A practical guide to following perturbation, routing, verdict, and revision.', kind: 'protocol' },
            { title: 'What the framework is—and is not', summary: 'Scope, neighbouring vocabularies, and the claims the framework deliberately refuses.', kind: 'comparison' },
        ],
    },
    {
        id: 'agentic-engine',
        slug: 'agentic-engine',
        name: 'The Agentic Engine',
        description: 'How boundaries, targets, motivation, policies, search, and verdict compose agency.',
        color: '#d4a84d',
        order: 2,
        pages: [
            { title: 'Configuration and boundary', summary: 'The organized configuration whose continuity and transformations are being explained.', kind: 'overview' },
            { title: 'Target architectures', summary: 'Set-points, regions, trajectories, and revisable target systems.' },
            { title: 'Motivation as mobilization', summary: 'How discrepancy becomes selective expenditure rather than mere difference.' },
            { title: 'Policy repertoire and constraint navigation', summary: 'The routes an agent can take and the constraints that make some routes expensive or unavailable.' },
            { title: 'Search function', summary: 'How sensing, sampling, attention, and inquiry allocate contact with possible evidence.' },
            { title: 'Verdict function', summary: 'How signals are admitted, weighted, transformed, rejected, or converted into action.' },
            { title: 'Landscape modification', summary: 'How agents alter their environments, instruments, and future problem topology.' },
            { title: 'When a configuration becomes agentic', summary: 'A disciplined threshold claim using targets, mobilization, policy, and revision.', kind: 'comparison' },
        ],
    },
    {
        id: 'epistemic-field',
        slug: 'epistemic-field',
        name: 'The Epistemic Field',
        description: 'How perturbations become evidence—or are prevented from doing so.',
        color: '#63a788',
        order: 3,
        pages: [
            { title: 'Perturbation → discrepancy → error signal → evidence', summary: 'The transformations by which a worldly difference can acquire epistemic force.', kind: 'overview' },
            { title: 'Recalcitrance', summary: 'The capacity of conditions to resist an agent’s preferred description or policy.' },
            { title: 'Discrimination', summary: 'The system’s ability to preserve consequential differences rather than flatten them.' },
            { title: 'Consequentiality', summary: 'Whether admitted discrepancies can alter policy, route, or target.' },
            { title: 'Contestability', summary: 'Whether verdicts and the machinery producing them can be challenged and repaired.' },
            { title: 'Dependency topology and manufactured recalcitrance', summary: 'How routes of dependence can harden or selectively stage apparent resistance.' },
            { title: 'Target transition and revision debt', summary: 'What accumulates when targets change without corresponding instrument and policy repair.' },
            { title: 'Why adaptation is not answerability', summary: 'Successful adjustment can coexist with insulation from the world.', kind: 'comparison' },
        ],
    },
    {
        id: 'world-traces',
        slug: 'world-traces',
        name: 'World Traces',
        description: 'Case dossiers showing how targets reshape what systems can encounter and admit.',
        color: '#548bb0',
        order: 4,
        pages: [
            { title: 'Regenerating form: restoration, attractor, or target?', summary: 'A damaged form recovers through multiple paths: what would make target-talk explanatory?', kind: 'world-trace', traceId: 'regeneration' },
            { title: 'Payoff-shaped perception: when reward changes what becomes visible', summary: 'Learning reallocates perceptual resolution, then environmental reversal tests the deformation.', kind: 'world-trace', traceId: 'perception' },
            { title: 'Air-quality ranking: did the air improve, or the official world?', summary: 'Physical atmosphere and administrative record can diverge under score pressure.', kind: 'world-trace', traceId: 'air-quality' },
            { title: 'Rigidity without capture', summary: 'A negative control: when inflexibility is real but strategic epistemic capture is not.', kind: 'comparison' },
            { title: 'Compare the three scales', summary: 'Mechanism-preserving comparison across biological, cognitive, and institutional cases.', kind: 'comparison' },
        ],
    },
    {
        id: 'failure-repair',
        slug: 'failure-and-repair',
        name: 'Failure and Repair',
        description: 'How epistemic routes deform, and what distinguishes genuine repair from insulation.',
        color: '#af6f78',
        order: 5,
        pages: [
            { title: 'Self-certification', summary: 'When a system’s own outputs become privileged evidence that it is succeeding.', kind: 'overview' },
            { title: 'Threat-conditioned search deformation', summary: 'How threats to a target alter what is sought, sampled, or noticed.' },
            { title: 'Recursive sensor drift', summary: 'The feedback process by which prior verdicts slowly retune later sensing.' },
            { title: 'Capture', summary: 'Strategic control of routes, standards, or standing that makes challenge ineffective.' },
            { title: 'Legitimate rejection and route revision', summary: 'Why answerability does not require accepting every discrepancy.' },
            { title: 'Progressive versus degenerating repair', summary: 'Repair that increases exposure compared with repair that protects the target.', kind: 'comparison' },
            { title: 'Honest uncertainty', summary: 'Uncertainty as an engineered capacity to keep discrepant possibilities live.' },
        ],
    },
    {
        id: 'power-audit',
        slug: 'power-and-audit',
        name: 'Power and Audit',
        description: 'Authority, custody, standing, and the politics of routes by which worlds become official.',
        color: '#806da8',
        order: 6,
        pages: [
            { title: 'Route control and vulnerability', summary: 'Power over the channels through which discrepancies acquire consequence.', kind: 'overview' },
            { title: 'Causal, epistemic, and normative authority', summary: 'Three forms of authority that should not be collapsed.' },
            { title: 'Standing-sensitive instruments', summary: 'Instruments whose outputs vary with who is authorized to speak or measure.' },
            { title: 'Analysts as routing events', summary: 'Analysis itself changes salience, custody, and the future path of evidence.' },
            { title: 'Records, custody, and trust partitions', summary: 'How evidence changes as it crosses storage, transformation, and adjudication boundaries.' },
            { title: 'Performative audit', summary: 'Audits that certify routes without making them more world-answerable.' },
            { title: 'Safety and reflexive answerability', summary: 'How inquiry can test a system without reproducing harm or pretending neutrality.', kind: 'protocol' },
        ],
    },
    {
        id: 'field-lab',
        slug: 'field-lab',
        name: 'Field Lab',
        description: 'Deterministic instruments for varying constraints and observing epistemic topology.',
        color: '#b27842',
        order: 7,
        pages: [
            { title: 'The three-scenario simulator', summary: 'Run regeneration, payoff-shaped perception, and air-quality state machines.', kind: 'lab', appId: 'field-lab' },
            { title: 'Standard case packet', summary: 'A reusable dossier template for proposing and testing a World Trace.', kind: 'protocol' },
            { title: 'Map a boundary, target, and constraint field', summary: 'A protocol for deciding what configuration and environment enter the analysis.', kind: 'protocol' },
            { title: 'Trace motivation, search, and verdict', summary: 'Follow the transformations between discrepancy and consequence.', kind: 'protocol' },
            { title: 'Run the four counterfactual probes', summary: 'Target removal, route substitution, perturbation reversal, and standing change.', kind: 'protocol' },
            { title: 'Compare target and non-target rivals', summary: 'Separate purposive explanation from attractors, habits, fixed rules, and selection effects.', kind: 'comparison' },
            { title: 'Design recalcitrance and repair', summary: 'Build routes that preserve resistance, discrimination, consequence, and contestability.', kind: 'protocol' },
        ],
    },
    {
        id: 'research-frontier',
        slug: 'research-frontier',
        name: 'Research Frontier',
        description: 'Tests, falsifiers, propositions, evidence, and the staged programme ahead.',
        color: '#4e8c98',
        order: 8,
        pages: [
            { title: 'The three bridge tests', summary: 'What must hold for disciplined translation across biological, cognitive, and institutional scales.', kind: 'overview' },
            { title: 'Staged research programme', summary: 'A sequence from descriptive tracing to intervention and comparative testing.', kind: 'protocol' },
            { title: 'Limits and neighbouring frameworks', summary: 'Relations to control, predictive processing, affordance, governance, and audit.', kind: 'comparison' },
            { title: 'Framework-level falsifiers', summary: 'Observations that would undermine the framework rather than merely a case interpretation.', kind: 'reference' },
            { title: 'Term-level abandonment conditions', summary: 'When core terms cease to discriminate and should be revised or dropped.', kind: 'reference' },
            { title: 'Compact propositions', summary: 'The framework’s claims in testable, portable form.', kind: 'reference' },
            { title: 'Evidence library and open questions', summary: 'A local evidence map, unresolved dependencies, and the claims still needing support.', kind: 'reference' },
        ],
    },
];

const pagesFromSeeds = categorySeeds.flatMap((category) =>
    category.pages.map((seed, index): ExplorerPage => {
        const slug = toSlug(seed.title);
        const id = `${category.id}/${slug}`;
        return {
            id,
            categoryId: category.id,
            slug,
            name: seed.title,
            title: seed.title,
            description: seed.summary,
            summary: seed.summary,
            kind: seed.kind ?? 'concept',
            status: seed.status ?? (seed.kind === 'overview' || seed.kind === 'world-trace' || seed.kind === 'lab' ? 'canonical' : 'authored-seed'),
            order: index + 1,
            tags: seed.tags ?? [category.id, seed.kind ?? 'concept'],
            contentPath: `/content/${category.id}/${slug}.md`,
            traceId: seed.traceId,
            appId: seed.appId,
        };
    }),
);

export const items = pagesFromSeeds;
export const pages = items;

export const categories: Category[] = categorySeeds.map(({ pages: pageSeeds, ...category }) => ({
    ...category,
    items: pageSeeds.map((page) => `${category.id}/${toSlug(page.title)}`),
}));

export const getCategoryById = (id: string) => categories.find((category) => category.id === id);
export const getCategoryBySlug = (slug: string) => categories.find((category) => category.slug === slug || category.id === slug);
export const getItemById = (id: string) => items.find((item) => item.id === id);
export const getItemsByCategoryId = (categoryId: string) =>
    items.filter((item) => item.categoryId === categoryId).sort((a, b) => a.order - b.order);
export const getItemBySlug = (categoryId: string, slug: string) =>
    items.find((item) => item.categoryId === categoryId && item.slug === slug);

