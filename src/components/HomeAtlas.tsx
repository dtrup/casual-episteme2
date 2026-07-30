import { ArrowRight, BookOpen, Eye, FlaskConical, Wind, BrainCircuit, Sprout } from 'lucide-react';
import { getItemById } from '../data';
import { useNavigationStore } from '../stores/navigationStore';

const stages = ['world', 'perturbation', 'motivation', 'constraint navigation', 'search', 'verdict', 'revision / insulation'];

export const HomeAtlas = () => {
    const nav = useNavigationStore();
    const open = (id: string) => {
        const page = getItemById(id);
        if (page) { nav.setCategory(page.categoryId); nav.setItem(page.id); }
    };

    return (
        <div className="atlas-page">
            <section className="min-h-[520px] flex flex-col justify-center py-12">
                <p className="eyebrow">World-Answerable Agency · private authoring studio</p>
                <h1 className="atlas-hero-title">A target makes some differences matter—<em>and can change which differences get to count.</em></h1>
                <p className="atlas-deck">An epistemic atlas for watching purposive systems reshape the routes by which the world can answer back.</p>

                <div className="trace-route mt-10" aria-label="World Trace route">
                    {stages.map((stage, index) => (
                        <div key={stage} className="flex items-center">
                            <span className="trace-node" style={{ animationDelay: `${index * 120}ms` }}>{stage}</span>
                            {index < stages.length - 1 && <ArrowRight size={13} className="trace-arrow" />}
                        </div>
                    ))}
                </div>

                <div className="grid md:grid-cols-2 gap-px bg-border-subtle border border-border-subtle rounded-2xl overflow-hidden mt-8">
                    <article className="world-pane">
                        <p className="eyebrow">World condition</p>
                        <h2>What exists and resists</h2>
                        <p>Damage, features, pollutants, constraints, bodies, and consequences persist beyond the system’s preferred account.</p>
                        <div className="world-signal"><span /><span /><span /><span /></div>
                    </article>
                    <article className="world-pane available">
                        <p className="eyebrow">Available world</p>
                        <h2>What can be sampled, routed, and admitted</h2>
                        <p>Targets tune resolution. Instruments preserve some differences, flatten others, and give selected discrepancies consequence.</p>
                        <div className="available-grid">{Array.from({ length: 12 }, (_, index) => <span key={index} className={index % 3 === 0 ? 'hot' : ''} />)}</div>
                    </article>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 mt-6">
                    <button onClick={() => open('agentic-engine/configuration-and-boundary')} className="entrance-card"><BookOpen size={18} /><span><b>Learn the engine</b><small>Targets, search, verdict</small></span><ArrowRight size={16} /></button>
                    <button onClick={() => open('world-traces/regenerating-form-restoration-attractor-or-target')} className="entrance-card"><Eye size={18} /><span><b>Watch a World Trace</b><small>Three scales, one grammar</small></span><ArrowRight size={16} /></button>
                    <button onClick={() => open('field-lab/the-three-scenario-simulator')} className="entrance-card"><FlaskConical size={18} /><span><b>Enter the Field Lab</b><small>Deterministic scenarios</small></span><ArrowRight size={16} /></button>
                </div>
            </section>

            <section className="py-12 border-t border-border-subtle">
                <p className="eyebrow">Three canonical cases</p>
                <div className="grid lg:grid-cols-3 gap-4 mt-5">
                    {[
                        { id: 'world-traces/regenerating-form-restoration-attractor-or-target', icon: Sprout, title: 'Regenerating form', question: 'Restoration, attractor, or target?', tone: 'moss' },
                        { id: 'world-traces/payoff-shaped-perception-when-reward-changes-what-becomes-visible', icon: BrainCircuit, title: 'Payoff-shaped perception', question: 'What did learning make invisible?', tone: 'blue' },
                        { id: 'world-traces/air-quality-ranking-did-the-air-improve-or-the-official-world', icon: Wind, title: 'Air-quality ranking', question: 'Did the air improve, or the record?', tone: 'amber' },
                    ].map(({ id, icon: Icon, title, question, tone }) => (
                        <button key={id} onClick={() => open(id)} className={`case-card ${tone}`}>
                            <Icon size={23} />
                            <span className="case-index">WORLD TRACE</span>
                            <h3>{title}</h3>
                            <p>{question}</p>
                            <span className="case-link">Open dossier <ArrowRight size={14} /></span>
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
};
