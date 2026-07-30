import { describe, expect, it } from 'vitest';
import { defaultControls, getScenario } from '../data/simulations';

describe('deterministic Field Lab', () => {
    it('returns identical output for identical inputs', () => {
        const scenario = getScenario('regeneration');
        const controls = defaultControls(scenario);
        expect(scenario.derive(controls, 2)).toEqual(scenario.derive(controls, 2));
    });

    it('lets the air verdict change while physical atmosphere remains fixed', () => {
        const scenario = getScenario('air-quality');
        const openRoute = scenario.derive({ pressure: 20, coverage: 90, reporting: 10, custody: 90, consequence: 75 }, 0);
        const controlledRoute = scenario.derive({ pressure: 95, coverage: 25, reporting: 95, custody: 5, consequence: 75 }, 0);
        expect(openRoute.world).toBe(controlledRoute.world);
        expect(openRoute.availableWorld).not.toBe(controlledRoute.availableWorld);
        expect(openRoute.verdict).not.toBe(controlledRoute.verdict);
    });

    it('uses reversal to expose a previously useful search deformation', () => {
        const scenario = getScenario('perception');
        const before = scenario.derive({ payoff: 90, bandwidth: 35, precision: 90, reversal: 0 }, 0);
        const reversed = scenario.derive({ payoff: 90, bandwidth: 35, precision: 90, reversal: 100 }, 4);
        expect(before.discrepancy).not.toBe(reversed.discrepancy);
        expect(reversed.dimensions.recalcitrance).toBeGreaterThan(before.dimensions.recalcitrance);
    });

    it('preserves physical recalcitrance despite changed regeneration interpretation', () => {
        const scenario = getScenario('regeneration');
        const stable = scenario.derive({ severity: 70, coupling: 90, energy: 20, stability: 90 }, 2);
        const insulated = scenario.derive({ severity: 70, coupling: 15, energy: 80, stability: 20 }, 2);
        expect(stable.world).not.toBe('');
        expect(stable.dimensions.recalcitrance).toBe(insulated.dimensions.recalcitrance);
        expect(stable.verdict).not.toBe(insulated.verdict);
    });
});

