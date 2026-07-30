import { ArrowRight, Network } from 'lucide-react';
import { categories, getItemById } from '../data';
import { getRelationshipLabel, relationships, RELATIONSHIP_COLORS, type RelationshipType } from '../data/relationships';
import { useNavigationStore } from '../stores/navigationStore';

export const ItemGraph = () => {
    const nav = useNavigationStore();
    const open = (id: string) => {
        const page = getItemById(id);
        if (page) { nav.setCategory(page.categoryId); nav.setItem(page.id); }
    };
    const byRelation = Object.keys(RELATIONSHIP_COLORS) as RelationshipType[];

    return (
        <div className="atlas-page relation-page">
            <header className="dossier-hero">
                <p className="eyebrow"><Network size={13} /> Relations</p>
                <h1>The framework is a circuit, not a glossary.</h1>
                <p className="atlas-deck">Follow how targets constitute mobilization, constraints shape search, cases test concepts, and repair restores answerability.</p>
            </header>
            <div className="relation-legend">
                {byRelation.map((type) => <span key={type}><i style={{ background: RELATIONSHIP_COLORS[type] }} />{getRelationshipLabel(type)}</span>)}
            </div>
            <div className="relation-map">
                {categories.map((category) => {
                    const categoryEdges = relationships.filter((edge) => edge.source.startsWith(`${category.id}/`));
                    if (!categoryEdges.length) return null;
                    return (
                        <section key={category.id}>
                            <header><i style={{ background: category.color }} /><span>{category.name}</span></header>
                            {categoryEdges.map((edge) => {
                                const source = getItemById(edge.source);
                                const target = getItemById(edge.target);
                                if (!source || !target) return null;
                                return (
                                    <div key={`${edge.source}-${edge.target}`} className="relation-row">
                                        <button onClick={() => open(source.id)}>{source.title}</button>
                                        <span style={{ color: RELATIONSHIP_COLORS[edge.type] }}>{getRelationshipLabel(edge.type)} <ArrowRight size={12} /></span>
                                        <button onClick={() => open(target.id)}>{target.title}</button>
                                    </div>
                                );
                            })}
                        </section>
                    );
                })}
            </div>
        </div>
    );
};

