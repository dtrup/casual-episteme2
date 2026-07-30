import { useEffect, useMemo, useState } from 'react';
import { Download, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { defaultControls, scenarios, type ScenarioId } from '../data/simulations';

const dimensionLabels = {
    recalcitrance: 'Recalcitrance',
    discrimination: 'Discrimination',
    consequentiality: 'Consequentiality',
    contestability: 'Contestability',
};

export const FieldLab = () => {
    const [scenarioId, setScenarioId] = useState<ScenarioId>('regeneration');
    const scenario = scenarios.find((entry) => entry.id === scenarioId)!;
    const [values, setValues] = useState(() => defaultControls(scenario));
    const [step, setStep] = useState(0);
    const [running, setRunning] = useState(false);
    const state = useMemo(() => scenario.derive(values, step), [scenario, values, step]);
    const baseline = useMemo(() => scenario.derive(defaultControls(scenario), 0), [scenario]);

    useEffect(() => {
        setValues(defaultControls(scenario));
        setStep(0);
        setRunning(false);
    }, [scenario]);

    useEffect(() => {
        if (!running) return;
        const interval = window.setInterval(() => setStep((current) => {
            if (current >= 4) { setRunning(false); return current; }
            return current + 1;
        }), 800);
        return () => window.clearInterval(interval);
    }, [running]);

    const reset = () => {
        setValues(defaultControls(scenario));
        setStep(0);
        setRunning(false);
    };

    const exportNote = async () => {
        const slug = `lab-${scenario.id}-${Date.now()}`;
        const date = new Date().toISOString();
        const content = `# Field Lab · ${scenario.title}

<!-- route: ${scenario.title} lab state -->
<!-- date: ${date} -->

> **Generated field note — provisional.** Deterministic scenario output; not a canonical claim.

## Controls

${scenario.controls.map((control) => `- **${control.label}:** ${values[control.id]}`).join('\n')}

## State at step ${step}

- **World condition:** ${state.world}
- **Available world:** ${state.availableWorld}
- **Discrepancy:** ${state.discrepancy}
- **Verdict:** ${state.verdict}
- **Route modification:** ${state.route}
- **Revision / insulation:** ${state.revision}

## Answerability dimensions

${Object.entries(state.dimensions).map(([key, value]) => `- **${dimensionLabels[key as keyof typeof dimensionLabels]}:** ${value}/100`).join('\n')}
`;
        await fetch('/api/content', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ categoryId: 'explorations', itemId: slug, content }),
        });
        window.dispatchEvent(new Event('fieldNotesChanged'));
    };

    return (
        <article className="atlas-page lab-page">
            <header className="dossier-hero">
                <p className="eyebrow">Deterministic Field Lab</p>
                <h1>Change the constraint field. Watch the available world change.</h1>
                <p className="atlas-deck">Three authored state machines expose their assumptions. Gemini can explain a selected state, but the functions below remain the source of simulation truth.</p>
            </header>

            <div className="scenario-tabs" role="tablist">
                {scenarios.map((entry) => <button key={entry.id} onClick={() => setScenarioId(entry.id)} className={entry.id === scenarioId ? 'active' : ''}>{entry.title}</button>)}
            </div>

            <section className="lab-shell">
                <aside className="lab-controls">
                    <p className="eyebrow">Constraint controls</p>
                    <h2>{scenario.question}</h2>
                    {scenario.controls.map((control) => (
                        <label key={control.id}>
                            <span>{control.label}<b>{values[control.id]}</b></span>
                            <input
                                type="range"
                                min={control.min}
                                max={control.max}
                                step={control.step}
                                value={values[control.id]}
                                onChange={(event) => setValues((current) => ({ ...current, [control.id]: Number(event.target.value) }))}
                            />
                        </label>
                    ))}
                    <div className="lab-actions">
                        <button onClick={() => setStep((current) => Math.min(4, current + 1))}><StepForward size={15} /> Step</button>
                        <button onClick={() => setRunning(!running)}>{running ? <Pause size={15} /> : <Play size={15} />} {running ? 'Pause' : 'Run'}</button>
                        <button onClick={reset}><RotateCcw size={15} /> Reset</button>
                    </div>
                    {import.meta.env.DEV && <button className="export-note" onClick={exportNote}><Download size={15} /> Export provisional Field Note</button>}
                </aside>

                <div className="lab-output">
                    <div className="step-indicator">{[0, 1, 2, 3, 4].map((value) => <span key={value} className={value <= step ? 'active' : ''}>{value}</span>)}</div>
                    <div className="world-pair">
                        <article><span>World condition</span><p>{state.world}</p></article>
                        <article><span>Available world</span><p>{state.availableWorld}</p></article>
                    </div>
                    <div className="lab-verdicts">
                        <div><small>Discrepancy route</small><p>{state.discrepancy}</p></div>
                        <div><small>Verdict</small><p>{state.verdict}</p></div>
                        <div><small>Route modification</small><p>{state.route}</p></div>
                        <div><small>Revision / insulation</small><p>{state.revision}</p></div>
                    </div>
                    <div className="dimension-bars">
                        {Object.entries(state.dimensions).map(([key, value]) => (
                            <div key={key}>
                                <span>{dimensionLabels[key as keyof typeof dimensionLabels]}<b>{value}</b></span>
                                <i><em style={{ width: `${value}%` }} /></i>
                                <small>baseline {baseline.dimensions[key as keyof typeof baseline.dimensions]}</small>
                            </div>
                        ))}
                    </div>
                    <p className="no-score">The four dimensions are deliberately not aggregated. A change that raises one can weaken another.</p>
                </div>
            </section>
        </article>
    );
};
