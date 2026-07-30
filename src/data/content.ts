import { categories, getItemsByCategoryId, type ExplorerPage } from './index';

const categoryTheses: Record<string, string> = {
    orientation: 'Intelligence does not merely solve problems inside a given world. By pursuing targets it redistributes attention, reorganizes instruments, and changes which differences can become evidence. The framework asks when this purposive shaping remains answerable to conditions the agent did not choose.',
    'agentic-engine': 'Agency is treated as an organized configuration: a bounded pattern able to sustain targets, mobilize effort, navigate constraints, allocate search, issue verdicts, and sometimes modify the landscape in which later action occurs.',
    'epistemic-field': 'A perturbation is not automatically evidence. It must be registered as discrepancy, routed through instruments and institutions, preserved against flattening, and allowed to make a difference to policy, route, or target.',
    'world-traces': 'A World Trace follows the complete route from worldly condition to revision or insulation. The point is not to pronounce a system agentic by resemblance, but to expose the observations that would discriminate target-directed organization from its rivals.',
    'failure-repair': 'Epistemic failure often arises through locally intelligible adaptation. Search narrows under threat, sensors learn the verdicts they helped produce, and repair becomes a way of protecting the target. Repair is progressive only when it restores routes by which conditions can resist.',
    'power-audit': 'Answerability is inseparable from route control. Who may sample, retain, transform, interpret, contest, and impose consequences determines which world becomes actionable—and which people bear the cost of error.',
    'field-lab': 'The Field Lab makes the framework operational without pretending to simulate the world universally. Each authored state machine holds its own causal assumptions explicit and lets constraints reshape search, verdict, and repair in inspectable ways.',
    'research-frontier': 'The framework is a research programme, not a universal key. It earns its keep only if it supports discriminating interventions, disciplined cross-scale translation, and clear conditions under which its terms or propositions should be abandoned.',
};

const roleByKind: Record<ExplorerPage['kind'], string> = {
    overview: 'This overview supplies an orientation map and reading paths rather than a compressed dictionary entry.',
    concept: 'This concept is useful only insofar as it changes what an investigator observes, compares, or intervenes on.',
    'world-trace': 'This dossier applies the shared World Trace grammar while preserving the mechanism of the case.',
    comparison: 'This comparison is a control against over-reading purposive language into any organized regularity.',
    protocol: 'This protocol turns vocabulary into a repeatable sequence of observations, counterfactuals, and records.',
    lab: 'This laboratory page uses deterministic authored functions: Gemini may explain states, but never supplies simulation truth.',
    reference: 'This reference page keeps the framework auditable by collecting portable claims and abandonment conditions.',
};

const distinctionsByCategory: Record<string, string> = {
    orientation: 'Do not collapse responsiveness into adaptation, or adaptation into answerability. A system can respond without learning, learn without revising its epistemic routes, and revise a route while keeping the protected target beyond challenge.',
    'agentic-engine': 'Targets are not inferred from persistence alone. The analysis needs converging evidence from selective mobilization, substitutable routes, sacrifice patterns, error-sensitive correction, and target revision.',
    'epistemic-field': 'Resistance is not enough. Recalcitrance concerns whether conditions can oppose expectation; discrimination whether differences remain legible; consequentiality whether they can alter conduct; contestability whether the route and verdict can be challenged.',
    'world-traces': 'Cross-scale translation does not establish mechanism identity. The same trace grammar can organize inquiry across cases while the causal machinery remains biochemical, cognitive, or administrative.',
    'failure-repair': 'Legitimate rejection differs from insulation. Rejection supplies inspectable reasons and preserves routes for future challenge; insulation makes the protected conclusion increasingly independent of adverse conditions.',
    'power-audit': 'Causal power, epistemic authority, and normative standing may coincide, but they need not. Treating one as proof of the others is itself a route-control error.',
    'field-lab': 'A slider is not an empirical estimate. It is a controlled counterfactual that exposes dependencies encoded in a scenario definition and clarifies what new evidence would be needed.',
    'research-frontier': 'The framework should not win by redescribing every outcome. Negative controls, prospective predictions, bridge tests, and term-level abandonment conditions prevent retrospective fit from masquerading as explanation.',
};

const probeByCategory: Record<string, string[]> = {
    orientation: ['Which target makes the selected difference matter?', 'What becomes unavailable when this difference becomes salient?', 'Can an adverse condition change the target itself?'],
    'agentic-engine': ['Remove the proposed target: does the organization disappear?', 'Hold the target fixed and substitute a route: is performance recovered?', 'Increase route cost: what is sacrificed first?'],
    'epistemic-field': ['Keep the physical condition fixed and change its custody.', 'Introduce an inconvenient discriminator and follow whether it survives.', 'Give a low-standing challenger independent access to the record.'],
    'world-traces': ['Remove or reverse the candidate target.', 'Substitute the search route.', 'Reverse the perturbation or environment.', 'Change who has standing to contest the verdict.'],
    'failure-repair': ['Expose the system to an adverse but independently retained record.', 'Compare repair before and after target threat.', 'Ask whether the repair increases the chance of future correction.'],
    'power-audit': ['Separate measurement custody from adjudication.', 'Change the standing of the same testimony.', 'Audit the audit trail rather than only its certified result.'],
    'field-lab': ['Run the baseline before changing a control.', 'Change one constraint at a time.', 'Compare all four dimensions instead of averaging them.'],
    'research-frontier': ['State a prospective prediction.', 'Name the closest non-target rival.', 'Specify what observation would make the focal term dispensable.'],
};

const mechanismFor = (page: ExplorerPage) => {
    const lower = page.title.toLowerCase();
    if (lower.includes('search')) return 'Search allocates finite contact with possible evidence. It includes sensor placement, attention, query choice, sampling frequency, resolution, and the decision to seek at all. Its deformation is often upstream of explicit belief.';
    if (lower.includes('verdict')) return 'Verdict is the transformation from routed discrepancy to an admissible state for policy. Thresholds, weighting, aggregation, classification, and adjudication may all alter what the signal is allowed to mean.';
    if (lower.includes('target')) return 'A target makes a subset of state differences action-guiding. It can be a point, region, trajectory, ordering, or family of conditions, and it may itself become an object of revision.';
    if (lower.includes('recalcitrance')) return 'Recalcitrance is produced relationally: a condition resists only through a route capable of preserving its mismatch with expectation. Independent custody and redundant measurement can manufacture useful recalcitrance where ordinary routes are vulnerable.';
    if (lower.includes('discrimination')) return 'Discrimination depends on resolution and category structure. A route can be highly sensitive while still flattening exactly the differences that threaten its target.';
    if (lower.includes('consequentiality')) return 'Consequentiality connects an admitted discrepancy to changes in action, routing, or target architecture. A richly recorded signal with no possible consequence is epistemically decorative.';
    if (lower.includes('contestability')) return 'Contestability concerns both verdict and machinery: who can inspect data, challenge transformations, substitute instruments, or reopen a settled classification.';
    if (lower.includes('capture')) return 'Capture is more than rigidity. It is systematic control of epistemic routes or burdens so that a favored target becomes progressively less exposed to correction.';
    if (lower.includes('uncertainty')) return 'Honest uncertainty is an active design achievement: retaining alternatives, recording exclusions, separating absence of evidence from evidence of absence, and preserving triggers for renewed search.';
    return 'The mechanism is a routing relation. A target mobilizes a bounded configuration; constraints shape its repertoire; search makes some conditions available; verdict grants selected discrepancies consequence; action then modifies both world and future routes.';
};

export function getCategoryOverviewContent(categoryId: string): string {
    const category = categories.find((entry) => entry.id === categoryId);
    if (!category) return '';
    const pages = getItemsByCategoryId(categoryId);
    const featured = pages.slice(0, 3).map((page) => `- **${page.title}** — ${page.summary}`).join('\n');
    const path = pages.map((page, index) => `${index + 1}. ${page.title}`).join('\n');
    return `# ${category.name}

> ${category.description}

## The claim

${categoryTheses[categoryId]}

This big page is a map rather than a substitute for the subpages. It keeps the central question in view: **what organization makes a worldly difference available, what verdict does it receive, and can it revise the purpose that organized the encounter?**

## System map

**World condition → perturbation → motivation → constraint navigation → search allocation → discrepancy route → verdict → route modification → revision / insulation**

The trace is deliberately asymmetric. The world can perturb a system without becoming evidence for it. A motivated system can search widely while keeping its verdict rule closed. A verdict can trigger rapid adaptation while preserving the target that produced the failure. Answerability therefore cannot be read from behavioral flexibility alone.

## Featured lenses

${featured}

## A recommended reading path

${path}

## What to keep separate

${distinctionsByCategory[categoryId]}

## Questions to carry

${probeByCategory[categoryId].map((probe) => `- ${probe}`).join('\n')}

## Cross-scale discipline

Use the trace grammar to ask comparable questions, not to declare biochemical regulation, trained perception, and administrative governance the same mechanism. A translation is warranted only when boundary, target, discrepancy route, intervention, and failure pattern can each be specified at the receiving scale. Where this bridge cannot be built, analogy should remain explicitly heuristic.

## Reading onward

The strongest route through this section moves from its organizing overview into one concept that specifies a mechanism, one comparison that tests a rival, and one protocol or case that makes the claim vulnerable to observation.`;
}

export function getAuthoredPageContent(page: ExplorerPage): string {
    const probes = probeByCategory[page.categoryId] ?? probeByCategory.orientation;
    return `# ${page.title}

> ${page.summary}

**Status:** ${page.status === 'canonical' ? 'Canonical framework page' : 'Authored seed for extension'} · **Page form:** ${page.kind}

## Definition and wager

${categoryTheses[page.categoryId]}

Here, **${page.title}** names a discriminating part of that wager. ${roleByKind[page.kind]} The term should earn its place by revealing a dependency that a flatter description hides: how purpose reorganizes access to the conditions on which successful action nevertheless depends.

## Role in the engine

${mechanismFor(page)}

The useful unit is not an isolated belief or response but the circuit connecting configuration, target, constraint field, search, discrepancy routing, verdict, and landscape modification. A change early in that circuit can make later behavior appear rational while the available world has already been narrowed. Conversely, refusal to act on one signal may be legitimate when the route preserves the record, supplies reasons, and remains open to better discrimination.

## Distinctions that matter

${distinctionsByCategory[page.categoryId]}

The diagnostic mistake to avoid is retrospective target assignment: observing a persistent outcome and calling it a goal. Stronger evidence comes from selective mobilization, trade-offs, route substitution, error-sensitive recovery, and prospective predictions about what the system will protect when constraints tighten.

## Trace it

1. **World condition:** describe what exists independently of the focal verdict.
2. **Perturbation:** identify the change capable of entering the configuration.
3. **Motivation:** show what is mobilized and what target makes the discrepancy matter.
4. **Constraint navigation:** record budgets, forbidden routes, and sacrifices.
5. **Search allocation:** locate attention, sensing, sampling, and resolution.
6. **Discrepancy route:** follow transformations, custody, thresholds, and exclusions.
7. **Verdict:** state what becomes actionable, ignorable, or inadmissible.
8. **Route modification:** observe how the encounter changes future access.
9. **Revision / insulation:** test whether policy, route, or target can change.

## Counterfactual probes

${probes.map((probe) => `- ${probe}`).join('\n')}

## Failure modes

- **Self-certification:** success is inferred from indicators produced by the same route under evaluation.
- **Search deformation:** target threat narrows inquiry before an explicit verdict is issued.
- **Recursive sensor drift:** prior verdicts retune future measurement.
- **False cross-scale identity:** a shared vocabulary substitutes for a causal bridge.
- **Costless answerability:** the account ignores the budgets, standing, and risks required to keep challenge possible.

## Rival explanations

The closest rivals are fixed-rule response, dynamical attraction, learned habit, resource limitation, selection effects, and strategic presentation without a coherent target architecture. The framework gains support only when intervention distinguishes these rivals—for example, when changing the proposed target reorganizes search and sacrifice while holding the external stimulus fixed.

## Cross-scale translation

At a biological scale the route may be signaling, metabolic allocation, and morphological correction. At a cognitive scale it may be attention, feature precision, and learned policy. At an institutional scale it may be sampling, record custody, aggregation, and adjudication. Similar positions in a trace do not entail interchangeable mechanisms.

## Falsifiers and underdetermination

Abandon the focal interpretation if removing or reversing the proposed target does not alter mobilization, route choice, or sacrifice; if a simpler non-target model predicts the same interventions with fewer commitments; or if the purported discrepancy cannot be shown to enter any consequence-bearing route. Where available evidence does not discriminate these outcomes, the correct verdict is underdetermination.

## Related path

Return to the category overview for the system map, then compare this lens with **Search function**, **Verdict function**, and one of the three World Trace dossiers. Generated expansions remain provisional Field Notes until explicitly compared and promoted.`;
}

