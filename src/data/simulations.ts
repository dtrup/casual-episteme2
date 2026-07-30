export type ScenarioId = 'regeneration' | 'perception' | 'air-quality';
export type ControlValues = Record<string, number>;

export interface LabControl {
    id: string;
    label: string;
    min: number;
    max: number;
    step: number;
    defaultValue: number;
}

export interface ScenarioState {
    world: string;
    availableWorld: string;
    discrepancy: string;
    verdict: string;
    route: string;
    revision: string;
    dimensions: Record<'recalcitrance' | 'discrimination' | 'consequentiality' | 'contestability', number>;
    stages: string[];
}

export interface ScenarioDefinition {
    id: ScenarioId;
    title: string;
    question: string;
    controls: LabControl[];
    derive: (values: ControlValues, step: number) => ScenarioState;
}

const clamp = (value: number) => Math.round(Math.max(0, Math.min(100, value)));
const pct = (value: number) => `${Math.round(value)}%`;

export const scenarios: ScenarioDefinition[] = [
    {
        id: 'regeneration',
        title: 'Regenerating form',
        question: 'When does a damaged form remain reachable through its signalling field?',
        controls: [
            { id: 'severity', label: 'Perturbation severity', min: 0, max: 100, step: 5, defaultValue: 55 },
            { id: 'coupling', label: 'Signalling coupling', min: 0, max: 100, step: 5, defaultValue: 70 },
            { id: 'energy', label: 'Energy constraint', min: 0, max: 100, step: 5, defaultValue: 35 },
            { id: 'stability', label: 'Target stability', min: 0, max: 100, step: 5, defaultValue: 75 },
        ],
        derive: (v, step) => {
            const reach = clamp(v.coupling + v.stability * .35 - v.severity * .55 - v.energy * .45 + step * 5);
            return {
                world: `Damage remains at ${pct(v.severity)} severity under an energy constraint of ${pct(v.energy)}.`,
                availableWorld: `${pct(v.coupling)} coupling makes ${reach > 55 ? 'distributed geometry' : 'mostly local stress'} available to correction.`,
                discrepancy: reach > 65 ? 'Morphological mismatch propagates across the coupled field.' : reach > 35 ? 'Mismatch survives, but arrives fragmented.' : 'Physical damage persists while morphology-level discrepancy is poorly routed.',
                verdict: reach > 70 ? 'Continue correction toward the stable target region.' : reach > 40 ? 'Stabilize a partial viable form.' : 'Treat local survival as sufficient.',
                route: reach > 60 ? 'Repair recruits multiple paths and changes geometry for the next step.' : 'Search collapses toward local repair.',
                revision: v.stability < 45 ? 'The target region revises toward viability.' : reach < 35 ? 'The target remains nominal but insulated by weak coupling.' : 'Policy changes while the target remains testable.',
                dimensions: {
                    recalcitrance: clamp(72 + v.severity * .18),
                    discrimination: clamp(v.coupling * .82 - v.energy * .18 + 18),
                    consequentiality: clamp(reach + 12),
                    contestability: clamp(58 + v.coupling * .22),
                },
                stages: ['Lesion registered', 'Signals recruit resources', 'Routes compete', 'A viable morphology is adjudicated', 'Geometry alters future signals'],
            };
        },
    },
    {
        id: 'perception',
        title: 'Payoff-shaped perception',
        question: 'When does efficient attention become a blindness exposed by reversal?',
        controls: [
            { id: 'payoff', label: 'Payoff concentration', min: 0, max: 100, step: 5, defaultValue: 75 },
            { id: 'bandwidth', label: 'Sensory bandwidth', min: 0, max: 100, step: 5, defaultValue: 50 },
            { id: 'precision', label: 'Precision weighting', min: 0, max: 100, step: 5, defaultValue: 70 },
            { id: 'reversal', label: 'Environmental reversal', min: 0, max: 100, step: 5, defaultValue: 20 },
        ],
        derive: (v, step) => {
            const narrowing = clamp(v.payoff * .55 + v.precision * .45 - v.bandwidth * .28);
            const surprise = clamp(v.reversal * .85 + step * 7 - narrowing * .38);
            const reopening = clamp(surprise + v.bandwidth * .35 - v.precision * .22);
            return {
                world: `The feature–payoff relation has reversed by ${pct(v.reversal)}; alternative cues remain present.`,
                availableWorld: `${pct(narrowing)} search concentration sharpens the rewarded feature and suppresses the periphery.`,
                discrepancy: surprise > 55 ? 'Repeated payoff error survives the trained precision map.' : 'Errors are discounted before they can reorganize search.',
                verdict: reopening > 60 ? 'The old cue is no longer sufficient; reopen exploration.' : 'Preserve the high-precision cue as the best available guide.',
                route: reopening > 55 ? 'Resolution diffuses toward previously ignored features.' : 'Successful history recursively reinforces the narrow map.',
                revision: reopening > 70 ? 'Search policy and confidence thresholds revise.' : surprise > 65 ? 'Verdict changes late, after accumulated error.' : 'The useful deformation becomes epistemic insulation.',
                dimensions: {
                    recalcitrance: clamp(35 + v.reversal * .58),
                    discrimination: clamp(v.bandwidth * .55 + 40 - narrowing * .18),
                    consequentiality: clamp(reopening),
                    contestability: clamp(32 + v.bandwidth * .45 + surprise * .18),
                },
                stages: ['Feature field sampled', 'Payoff focuses precision', 'Peripheral error weakens', 'Reversal accumulates', 'Search reopens or insulates'],
            };
        },
    },
    {
        id: 'air-quality',
        title: 'Air-quality ranking',
        question: 'Can the official verdict improve while physical air remains fixed?',
        controls: [
            { id: 'pressure', label: 'Score pressure', min: 0, max: 100, step: 5, defaultValue: 70 },
            { id: 'coverage', label: 'Sensor coverage', min: 0, max: 100, step: 5, defaultValue: 55 },
            { id: 'reporting', label: 'Reporting control', min: 0, max: 100, step: 5, defaultValue: 65 },
            { id: 'custody', label: 'Independent custody', min: 0, max: 100, step: 5, defaultValue: 30 },
            { id: 'consequence', label: 'Consequence strength', min: 0, max: 100, step: 5, defaultValue: 75 },
        ],
        derive: (v, step) => {
            const physical = 64;
            const routeBias = clamp(v.pressure * .38 + v.reporting * .48 - v.coverage * .24 - v.custody * .46);
            const official = clamp(physical - routeBias * .48 + step * 1.5);
            const exposure = clamp(v.custody * .48 + v.coverage * .45 - v.reporting * .25);
            return {
                world: `Physical pollution is held fixed at ${physical}/100 so route effects remain visible.`,
                availableWorld: `The official lane reports ${official}/100 after coverage, custody, and transformation.`,
                discrepancy: exposure > 55 ? 'Independent records preserve the gap between atmosphere and score.' : 'The gap is weakened by sparse coverage or controlled custody.',
                verdict: official < 45 ? 'The official record classifies conditions as acceptable.' : 'The official record requires intervention.',
                route: routeBias > 45 ? 'Pressure favors route modification over physical remediation.' : 'Independent custody makes sampling harder to tune to the score.',
                revision: exposure + v.consequence * .35 > 80 ? 'The discrepancy changes policy and monitoring routes.' : 'The record changes faster than the atmosphere.',
                dimensions: {
                    recalcitrance: clamp(25 + v.custody * .48 + v.coverage * .24),
                    discrimination: clamp(v.coverage * .62 + v.custody * .25 - v.reporting * .18),
                    consequentiality: clamp(exposure * .55 + v.consequence * .48),
                    contestability: clamp(v.custody * .62 + v.coverage * .18 + 12),
                },
                stages: ['Air remains fixed', 'Score threat mobilizes reporting', 'Sampling is allocated', 'Raw records are transformed', 'Verdict changes policy or route'],
            };
        },
    },
];

export const getScenario = (id: ScenarioId) => scenarios.find((scenario) => scenario.id === id)!;
export const defaultControls = (scenario: ScenarioDefinition): ControlValues =>
    Object.fromEntries(scenario.controls.map((control) => [control.id, control.defaultValue]));

