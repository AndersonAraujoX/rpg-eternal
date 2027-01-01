import { describe, expect, it } from 'vitest';
import { INITIAL_GALAXY } from '../../engine/galaxy';
import {
    GALAXY_PROJECT_STAGES, INITIAL_GALAXY_PROJECT, completeStage, deliverOres, getProjectBonuses, getStageLines,
    sanitizeGalaxyProject, type GalaxyProjectState
} from '../../engine/galaxyProject';
import { getProtocolSlotLimit } from '../../engine/globalSynergies';
import { galaxyProjectToScene } from '../../data/ariaSystemDialogues';

const owning = (n: number, skip: string[] = []) => {
    let left = n;
    return INITIAL_GALAXY.map(s => ({ ...s, isOwned: !skip.includes(s.id) && left-- > 0 }));
};
const full: GalaxyProjectState = { stage: 0, delivered: { starlight_ore: 2000, void_alloy: 1000 } };

describe('Farol da Singularidade', () => {
    it('entrega aos poucos, nunca além da cota, e recusa quando não há o que entregar', () => {
        const first = deliverOres(INITIAL_GALAXY_PROJECT, { starlight_ore: 1500.7, astral_platinum: 9 })!;
        expect(first.project.delivered).toEqual({ starlight_ore: 1500 });
        expect(first.spaceOres.astral_platinum).toBe(9);
        const second = deliverOres(first.project, { starlight_ore: 5000, void_alloy: 1000 })!;
        expect(second.spent).toEqual({ starlight_ore: 500, void_alloy: 1000 });
        expect(second.spaceOres).toEqual({ starlight_ore: 4500, void_alloy: 0 });
        expect(deliverOres(second.project, { starlight_ore: 4500 })).toBeNull();
        expect(deliverOres({ stage: 3, delivered: {} }, { starlight_ore: 4500 })).toBeNull();
    });

    it('etapa 1 pede 6 setores e os minérios', () => {
        expect(completeStage({ project: full, galaxy: owning(5) })).toBeNull();
        expect(completeStage({ project: INITIAL_GALAXY_PROJECT, galaxy: owning(6) })).toBeNull();
        expect(completeStage({ project: full, galaxy: owning(6) })?.project).toEqual({ stage: 1, delivered: {} });
    });

    it('etapa 2 pede 12 setores e 10 foguetes', () => {
        const project: GalaxyProjectState = { stage: 1, delivered: {} };
        expect(completeStage({ project, galaxy: owning(12), rocketsLaunched: 9 })).toBeNull();
        expect(completeStage({ project, galaxy: owning(11), rocketsLaunched: 10 })).toBeNull();
        expect(completeStage({ project, galaxy: owning(12), rocketsLaunched: 10 })?.project.stage).toBe(2);
    });

    it('etapa 3 pede Ponto Ômega e Abismo, e depois não há mais nada', () => {
        const project: GalaxyProjectState = { stage: 2, delivered: {} };
        expect(completeStage({ project, galaxy: owning(18, ['g18']) })).toBeNull();
        expect(completeStage({ project, galaxy: owning(18, ['g10']) })).toBeNull();
        expect(completeStage({ project, galaxy: owning(18) })?.project.stage).toBe(3);
        expect(completeStage({ project: { stage: 3, delivered: {} }, galaxy: owning(18) })).toBeNull();
    });

    it('avisa que o Abismo depende do Radar Cósmico só enquanto falta a pesquisa', () => {
        const hint = (megTechs?: string[]) => getStageLines(GALAXY_PROJECT_STAGES[2], { project: INITIAL_GALAXY_PROJECT, galaxy: INITIAL_GALAXY, megTechs })
            .find(l => l.id === 'g18')?.hint;
        expect(hint([])).toMatch(/Radar Cósmico/);
        expect(hint(['cosmic_radar'])).toBeUndefined();
    });

    it('bônus crescem com as etapas', () => {
        expect(getProjectBonuses(0)).toEqual({ starlightMult: 1, protocolSlots: 0, forgePerfectBonus: 0 });
        expect(getProjectBonuses(1).starlightMult).toBe(1.25);
        expect(getProjectBonuses(3)).toEqual({ starlightMult: 1.5, protocolSlots: 1, forgePerfectBonus: 0.05 });
    });

    it('o slot extra vale sobre o limite normal e não passa de um', () => {
        expect(getProtocolSlotLimit({ highestFloor: 1, projectSlots: 1 })).toBe(3);
        expect(getProtocolSlotLimit({ highestFloor: 100, projectSlots: 1 })).toBe(4);
        expect(getProtocolSlotLimit({ highestFloor: 100, projectSlots: 50 })).toBe(4);
        expect(getProtocolSlotLimit({ highestFloor: 100, projectSlots: NaN })).toBe(3);
    });

    it('saves antigos ou corrompidos não quebram nem ganham etapas', () => {
        for (const bad of [undefined, null, 7, 'x', [], { stage: -1 }, { stage: NaN, delivered: 3 }]) {
            expect(sanitizeGalaxyProject(bad)).toEqual(INITIAL_GALAXY_PROJECT);
        }
        expect(sanitizeGalaxyProject({ stage: 99 }).stage).toBe(3);
        expect(sanitizeGalaxyProject({ stage: 0, delivered: { starlight_ore: 9e9, void_alloy: -5, lixo: 4 } }).delivered).toEqual({ starlight_ore: 2000 });
    });

    it('cada etapa tem falas da guia na Era Cósmica e uma da Entidade', () => {
        GALAXY_PROJECT_STAGES.forEach(def => {
            expect(galaxyProjectToScene(def)).toMatchObject({ era: 'cosmic', lines: def.guideLines });
            expect(def.entityLine.length).toBeGreaterThan(20);
        });
    });
});
