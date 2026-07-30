import { ArrowDown, CircleHelp, FlaskConical, ShieldAlert } from 'lucide-react';
import type { WorldTraceDefinition } from '../data/worldTraces';

const dimensionTone: Record<string, string> = {
    recalcitrance: 'rust',
    discrimination: 'blue',
    consequentiality: 'green',
    contestability: 'violet',
};

const TraceVisual = ({ kind }: { kind: WorldTraceDefinition['visual'] }) => {
    if (kind === 'morphology') {
        return (
            <div className="signature-visual morphology-visual" aria-label="Morphology state-space">
                <div className="target-region">hypothesized<br />target region</div>
                <div className="path path-a"><span>damage A</span></div>
                <div className="path path-b"><span>damage B</span></div>
                <div className="path path-c"><span>weak coupling</span></div>
                <div className="constraint-line">energy constraint</div>
            </div>
        );
    }
    if (kind === 'perception') {
        return (
            <div className="signature-visual perception-visual" aria-label="External feature field compared with learned resolution">
                {['before learning', 'after payoff learning', 'after reversal'].map((label, index) => (
                    <div className="resolution-panel" key={label}>
                        <span>{label}</span>
                        <div className={`resolution-map phase-${index}`}>{Array.from({ length: 30 }, (_, cell) => <i key={cell} />)}</div>
                    </div>
                ))}
            </div>
        );
    }
    return (
        <div className="signature-visual air-visual" aria-label="Physical atmosphere and official record lanes">
            <div className="air-lane"><b>Physical atmosphere</b><span>exposure</span><span>neighbourhood variation</span><span>episodes</span></div>
            <div className="air-gates"><i>sampling</i><i>custody</i><i>transform</i><i>adjudicate</i></div>
            <div className="air-lane official"><b>Official record</b><span>coverage</span><span>aggregate</span><span>score</span></div>
        </div>
    );
};

export const WorldTraceDossier = ({ trace }: { trace: WorldTraceDefinition }) => (
    <article className="atlas-page dossier">
        <header className="dossier-hero">
            <p className="eyebrow">World Trace · {trace.scale}</p>
            <h1>{trace.heroQuestion}</h1>
            <p className="atlas-deck">{trace.scene}</p>
        </header>

        <section className="dossier-grid">
            <div>
                <p className="eyebrow">Proposed boundary</p>
                <p>{trace.boundary}</p>
                <p className="eyebrow mt-6">Candidate agency</p>
                <p>{trace.candidateAgency}</p>
            </div>
            <div>
                <p className="eyebrow">Target architecture</p>
                <ul>{trace.targets.map((target) => <li key={target}>{target}</li>)}</ul>
            </div>
        </section>

        <section className="atlas-section">
            <p className="eyebrow">Constraint field</p>
            <div className="constraint-grid">
                <div><h3>Constraints</h3>{trace.constraints.map((entry) => <span key={entry}>{entry}</span>)}</div>
                <div><h3>Budgets</h3>{trace.budgets.map((entry) => <span key={entry}>{entry}</span>)}</div>
                <div><h3>Sacrifices</h3>{trace.sacrifices.map((entry) => <span key={entry}>{entry}</span>)}</div>
            </div>
        </section>

        <nav className="sticky-trace" aria-label="Trace stages">
            {trace.stages.map((stage, index) => <a key={stage.label} href={`#stage-${index}`}>{index + 1}. {stage.label}</a>)}
        </nav>

        <section className="atlas-section">
            <p className="eyebrow">Signature view</p>
            <TraceVisual kind={trace.visual} />
        </section>

        <section className="world-pair">
            <article><span>World condition</span><p>{trace.worldCondition}</p></article>
            <article><span>Available world</span><p>{trace.availableWorld}</p></article>
        </section>

        <section className="atlas-section">
            <p className="eyebrow">Sticky trace rail</p>
            <div className="vertical-trace">
                {trace.stages.map((stage, index) => (
                    <div id={`stage-${index}`} key={stage.label} className="vertical-stage">
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <div><h3>{stage.label}</h3><p>{stage.text}</p></div>
                        {index < trace.stages.length - 1 && <ArrowDown size={14} />}
                    </div>
                ))}
            </div>
        </section>

        <section className="atlas-section">
            <p className="eyebrow">Answerability · never a composite score</p>
            <div className="dimension-grid">
                {trace.answerability.map((dimension) => (
                    <article key={dimension.id} className={`dimension-card ${dimensionTone[dimension.id]}`}>
                        <span>{dimension.label}</span>
                        <p>{dimension.assessment}</p>
                        <small>{dimension.evidence}</small>
                    </article>
                ))}
            </div>
        </section>

        <section className="atlas-section">
            <p className="eyebrow">Rival-model control</p>
            <div className="rival-table" role="table">
                <div className="rival-row head" role="row"><span>Rival</span><span>What it expects</span><span>Diagnosis-changing evidence</span></div>
                {trace.rivals.map((rival) => <div className="rival-row" role="row" key={rival.model}><b>{rival.model}</b><span>{rival.expects}</span><span>{rival.discriminator}</span></div>)}
            </div>
        </section>

        <section className="atlas-section">
            <p className="eyebrow">Four counterfactual probes</p>
            <div className="probe-grid">
                {trace.probes.map((probe) => <article key={probe.name}><FlaskConical size={16} /><h3>{probe.name}</h3><p>{probe.intervention}</p><small>Prediction · {probe.prediction}</small></article>)}
            </div>
        </section>

        <section className="atlas-section split-section">
            <div>
                <p className="eyebrow"><ShieldAlert size={13} /> Falsifiers & underdetermination</p>
                <ul>{trace.falsifiers.map((item) => <li key={item}>{item}</li>)}</ul>
            </div>
            <div>
                <p className="eyebrow"><CircleHelp size={13} /> Standing, burden & safety</p>
                <p>{trace.standing}</p>
            </div>
        </section>

        <section className="atlas-section">
            <p className="eyebrow">Evidence trail</p>
            {trace.evidence.map((entry) => <div className="evidence-row" key={entry.id}><code>{entry.id}</code><span>{entry.claim}</span><small>{entry.status}</small></div>)}
        </section>
    </article>
);

