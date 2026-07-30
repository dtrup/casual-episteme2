import { getCategoryById, items } from './index';

export type RelationshipType =
    | 'constitutes'
    | 'constrains'
    | 'shapes'
    | 'tests'
    | 'translates-across-scale'
    | 'repairs'
    | 'threatens-answerability';

export interface Relationship {
    source: string;
    target: string;
    type: RelationshipType;
}

export const relationships: Relationship[] = [
    { source: 'agentic-engine/target-architectures', target: 'agentic-engine/motivation-as-mobilization', type: 'constitutes' },
    { source: 'agentic-engine/target-architectures', target: 'agentic-engine/search-function', type: 'shapes' },
    { source: 'agentic-engine/search-function', target: 'epistemic-field/discrimination', type: 'shapes' },
    { source: 'agentic-engine/verdict-function', target: 'epistemic-field/consequentiality', type: 'shapes' },
    { source: 'agentic-engine/policy-repertoire-and-constraint-navigation', target: 'agentic-engine/search-function', type: 'constrains' },
    { source: 'epistemic-field/recalcitrance', target: 'failure-repair/self-certification', type: 'threatens-answerability' },
    { source: 'epistemic-field/contestability', target: 'failure-repair/capture', type: 'threatens-answerability' },
    { source: 'failure-repair/honest-uncertainty', target: 'epistemic-field/contestability', type: 'repairs' },
    { source: 'power-audit/records-custody-and-trust-partitions', target: 'epistemic-field/recalcitrance', type: 'shapes' },
    { source: 'power-audit/standing-sensitive-instruments', target: 'epistemic-field/contestability', type: 'shapes' },
    { source: 'world-traces/regenerating-form-restoration-attractor-or-target', target: 'agentic-engine/target-architectures', type: 'tests' },
    { source: 'world-traces/payoff-shaped-perception-when-reward-changes-what-becomes-visible', target: 'agentic-engine/search-function', type: 'tests' },
    { source: 'world-traces/air-quality-ranking-did-the-air-improve-or-the-official-world', target: 'agentic-engine/verdict-function', type: 'tests' },
    { source: 'world-traces/regenerating-form-restoration-attractor-or-target', target: 'world-traces/payoff-shaped-perception-when-reward-changes-what-becomes-visible', type: 'translates-across-scale' },
    { source: 'world-traces/payoff-shaped-perception-when-reward-changes-what-becomes-visible', target: 'world-traces/air-quality-ranking-did-the-air-improve-or-the-official-world', type: 'translates-across-scale' },
    { source: 'field-lab/run-the-four-counterfactual-probes', target: 'research-frontier/framework-level-falsifiers', type: 'tests' },
    { source: 'failure-repair/progressive-versus-degenerating-repair', target: 'power-audit/safety-and-reflexive-answerability', type: 'repairs' },
];

export const RELATIONSHIP_COLORS: Record<RelationshipType, string> = {
    constitutes: '#d5aa55',
    constrains: '#c76d62',
    shapes: '#5c93b6',
    tests: '#65a486',
    'translates-across-scale': '#8c72b4',
    repairs: '#69a594',
    'threatens-answerability': '#ba5f70',
};

export const getRelationshipLabel = (type: RelationshipType) => type.replaceAll('-', ' ');

export interface GraphNode {
    id: string;
    name: string;
    description: string;
    categoryId: string;
    categoryName: string;
    color: string;
}

export interface GraphLink extends Relationship {
    color: string;
}

export const buildGraphData = (filterCats?: Set<string>) => {
    const linked = new Set(relationships.flatMap((relationship) => [relationship.source, relationship.target]));
    const nodes: GraphNode[] = items
        .filter((page) => linked.has(page.id) && (!filterCats || filterCats.has(page.categoryId)))
        .map((page) => {
            const category = getCategoryById(page.categoryId);
            return { id: page.id, name: page.title, description: page.summary, categoryId: page.categoryId, categoryName: category?.name ?? page.categoryId, color: category?.color ?? '#888' };
        });
    const ids = new Set(nodes.map((node) => node.id));
    const links = relationships
        .filter((relationship) => ids.has(relationship.source) && ids.has(relationship.target))
        .map((relationship) => ({ ...relationship, color: RELATIONSHIP_COLORS[relationship.type] }));
    return { nodes, links };
};

export const getRelatedPageIds = (id: string) =>
    relationships.flatMap((relationship) =>
        relationship.source === id ? [relationship.target] : relationship.target === id ? [relationship.source] : [],
    );

