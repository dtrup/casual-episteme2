/**
 * Item Relationships & Graph Data Builder
 *
 * Defines relationships between items and builds the node/link
 * data structure for force-directed graph visualization.
 */

import { items, getCategoryById } from './index';

export type RelationshipType =
    | 'compositional'   // A is composed of B
    | 'oppositional'    // A is inverse of B
    | 'sequential'      // A precedes/follows B
    | 'domain-variant'  // Same structure, different domain
    | 'interference'    // A and B interact when co-present
    | 'hierarchical';   // A is a type of B

export interface Relationship {
    source: number;
    target: number;
    type: RelationshipType;
}

// Add your relationships here
const curatedRelationships: Relationship[] = [
    // Sample relationships - replace with your own
    { source: 1, target: 4, type: 'compositional' },
    { source: 2, target: 5, type: 'sequential' },
    { source: 3, target: 7, type: 'domain-variant' },
    { source: 6, target: 8, type: 'oppositional' },
    { source: 1, target: 9, type: 'hierarchical' },
    { source: 4, target: 7, type: 'interference' },
];

// Relationship display config
export const RELATIONSHIP_COLORS: Record<RelationshipType, string> = {
    compositional: '#60d394',
    oppositional: '#f87171',
    sequential: '#38bdf8',
    'domain-variant': '#fbbf24',
    interference: '#c084fc',
    hierarchical: '#fb923c',
};

const RELATIONSHIP_LABELS: Record<RelationshipType, string> = {
    compositional: 'Composed of',
    oppositional: 'Opposite of',
    sequential: 'Leads to',
    'domain-variant': 'Variant of',
    interference: 'Interferes with',
    hierarchical: 'Type of',
};

export const getRelationshipLabel = (type: RelationshipType): string =>
    RELATIONSHIP_LABELS[type] || type;

export interface GraphNode {
    id: number;
    name: string;
    description: string;
    categoryId: string;
    categoryName: string;
    color: string;
    val: number;
    x?: number;
    y?: number;
}

export interface GraphLink {
    source: number | GraphNode;
    target: number | GraphNode;
    type: RelationshipType;
    color: string;
}

export function buildGraphData(filterCats?: Set<string>): { nodes: GraphNode[]; links: GraphLink[] } {
    // Build set of items that have relationships
    const relatedIds = new Set<number>();
    curatedRelationships.forEach(r => {
        relatedIds.add(r.source);
        relatedIds.add(r.target);
    });

    const nodes: GraphNode[] = items
        .filter(item => relatedIds.has(item.id))
        .filter(item => !filterCats || filterCats.has(item.categoryId))
        .map(item => {
            const cat = getCategoryById(item.categoryId);
            return {
                id: item.id,
                name: item.name,
                description: item.description,
                categoryId: item.categoryId,
                categoryName: cat?.name || item.categoryId,
                color: cat?.color || '#888',
                val: 3,
            };
        });

    const nodeIds = new Set(nodes.map(n => n.id));

    const links: GraphLink[] = curatedRelationships
        .filter(r => nodeIds.has(r.source) && nodeIds.has(r.target))
        .map(r => ({
            source: r.source,
            target: r.target,
            type: r.type,
            color: RELATIONSHIP_COLORS[r.type],
        }));

    return { nodes, links };
}
