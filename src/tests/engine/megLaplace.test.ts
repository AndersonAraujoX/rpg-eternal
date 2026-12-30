import { describe, expect, it } from 'vitest';
import {
    LAPLACE_AIDS,
    LAPLACE_LEADER_FLOOR,
    LAPLACE_SCIENCE_FLOOR,
    LAPLACE_TECH_STORY,
    LAPLACE_UNLOCK_FLOOR,
    applyLaplaceAid,
    createInitialLaplaceState,
    formatLaplaceCooldown,
    getLaplaceAidRemainingMs,
    getLaplaceDialogue,
    getLaplaceLeadershipBonuses,
    getLaplaceStage,
    getLaplaceStoryProgress,
    hydrateLaplaceState,
    isLaplaceStoryEntryUnlocked,
    isLaplaceUnlocked,
    resolveLaplaceMood,
    type LaplaceAidId,
} from '../../engine/megLaplace';
import { getLaplacePortrait } from '../../data/laplacePortraits';
import { BACKROOMS_RESEARCHES, INITIAL_BACKROOMS_EXPLORERS, INITIAL_BACKROOMS_RESOURCES } from '../../engine/backrooms';

const makeInput = (over: Partial<Parameters<typeof applyLaplaceAid>[1]> = {}) => ({
    floor: LAPLACE_UNLOCK_FLOOR,
    state: createInitialLaplaceState(),
    resources: { ...INITIAL_BACKROOMS_RESOURCES, scrap: 20, almondWater: 1, anomalyParts: 0 },
    explorers: INITIAL_BACKROOMS_EXPLORERS.map((e, i) => ({
        ...e,
        hp: 40,
        maxHp: 100,
        sanity: 50,
        maxSanity: 100,
        benched: i === 1,
    })),
    dimensionalInstability: 60,
    floorProgress: 80,
    ...over,
});

describe('megLaplace engine (AAA)', () => {
    it('deve liberar Laplace apenas a partir do 20º andar e tratar entradas inválidas', () => {
        // Arrange & Act & Assert
        expect(isLaplaceUnlocked(19)).toBe(false);
        expect(isLaplaceUnlocked(20)).toBe(true);
        expect(isLaplaceUnlocked(45)).toBe(true);
        expect(isLaplaceUnlocked(-5)).toBe(false);
        expect(isLaplaceUnlocked(Number.NaN)).toBe(false);
    });

    it('deve aplicar rações apenas aos exploradores ativos e respeitar os limites máximos', () => {
        // Arrange
        const now = 1_000_000;
        const input = makeInput();

        // Act
        const res = applyLaplaceAid('rations', input, now);

        // Assert
        expect(res.success).toBe(true);
        expect(res.resources.almondWater).toBe(5);
        expect(res.resources.scrap).toBe(35);
        expect(res.explorers[0].hp).toBe(65);
        expect(res.explorers[0].sanity).toBe(75);
        expect(res.explorers[1].hp).toBe(40); // no banco: não alterado
        expect(res.state.helpCount).toBe(1);
        expect(res.state.cooldowns.rations).toBe(now + LAPLACE_AIDS.rations.cooldownMs);
    });

    it('deve ancorar a membrana e avançar progresso respeitando clamp 0..100', () => {
        // Arrange
        const now = 2_000_000;
        const lowInstability = makeInput({ dimensionalInstability: 10 });
        const nearFinish = makeInput({ floorProgress: 90 });

        // Act
        const stab = applyLaplaceAid('stabilize', lowInstability, now);
        const route = applyLaplaceAid('chart_route', nearFinish, now);

        // Assert
        expect(stab.success).toBe(true);
        expect(stab.dimensionalInstability).toBe(0);
        expect(stab.resources.anomalyParts).toBe(2);
        expect(route.success).toBe(true);
        expect(route.floorProgress).toBe(100);
        expect(route.resources.scrap).toBe(30);
    });

    it('deve bloquear ajuda abaixo do andar 20, em cooldown ou com id inválido', () => {
        // Arrange
        const now = 3_000_000;
        const locked = makeInput({ floor: 19 });
        const onCd = makeInput({
            state: { cooldowns: { rations: now + 60_000, stabilize: 0, chart_route: 0 }, helpCount: 1 },
        });

        // Act & Assert
        expect(applyLaplaceAid('rations', locked, now).success).toBe(false);
        expect(applyLaplaceAid('rations', onCd, now).success).toBe(false);
        expect(applyLaplaceAid('rations', onCd, now + 60_000).success).toBe(true);
        expect(applyLaplaceAid('invalid' as LaplaceAidId, makeInput(), now).success).toBe(false);
    });

    it('deve sanitizar estado salvo inválido em hydrateLaplaceState e formatar cooldown', () => {
        // Arrange & Act
        const empty = hydrateLaplaceState(null);
        const sanitized = hydrateLaplaceState({
            cooldowns: { rations: 5000, stabilize: -10, chart_route: 'bad' },
            helpCount: 4.9,
        });

        // Assert
        expect(empty).toEqual(createInitialLaplaceState());
        expect(sanitized.cooldowns).toEqual({ rations: 5000, stabilize: 0, chart_route: 0 });
        expect(sanitized.helpCount).toBe(4);
        expect(getLaplaceAidRemainingMs(sanitized, 'rations', 2000)).toBe(3000);
        expect(formatLaplaceCooldown(65_000)).toBe('01:05');
    });

    it('deve escolher diálogo contextual conforme instabilidade, ferimentos e andar', () => {
        // Arrange
        const baseExplorers = INITIAL_BACKROOMS_EXPLORERS.map(e => ({ ...e, hp: 100, maxHp: 100, sanity: 100, maxSanity: 100 }));
        const hurtExplorers = [{ ...baseExplorers[0], hp: 10, maxHp: 100 }];

        // Act & Assert
        expect(getLaplaceDialogue({ floor: 20, dimensionalInstability: 80, explorers: baseExplorers })).toContain('membrana');
        expect(getLaplaceDialogue({ floor: 20, dimensionalInstability: 10, explorers: hurtExplorers })).toContain('Água de Amêndoa');
        expect(getLaplaceDialogue({ floor: LAPLACE_SCIENCE_FLOOR, dimensionalInstability: 10, explorers: baseExplorers, lineIndex: 0 })).toContain('instrumentos');
        expect(getLaplaceDialogue({ floor: LAPLACE_LEADER_FLOOR, dimensionalInstability: 10, explorers: baseExplorers, lineIndex: 0 })).toContain('Traje limpo');
        expect(getLaplaceDialogue({ floor: 20, dimensionalInstability: 10, explorers: baseExplorers, lineIndex: 0 })).toBeTruthy();
    });

    it('deve evoluir estágio e bônus passivos de liderança e ciência nos andares 22 e 23+', () => {
        // Arrange & Act & Assert
        expect(getLaplaceStage(19)).toBe('locked');
        expect(getLaplaceStage(20)).toBe('survivor');
        expect(getLaplaceStage(21)).toBe('survivor');
        expect(getLaplaceStage(22)).toBe('scientist');
        expect(getLaplaceStage(23)).toBe('director');
        expect(getLaplaceStage(50)).toBe('director');
        expect(getLaplaceStage(Number.NaN)).toBe('locked');

        const sci = getLaplaceLeadershipBonuses(22);
        expect(sci.progressMult).toBe(1.15);
        expect(sci.resourceMult).toBe(1.15);
        expect(sci.instabilityGainMult).toBe(0.85);
        expect(sci.passiveSummary.length).toBe(3);

        const dir = getLaplaceLeadershipBonuses(23);
        expect(dir.title).toBe('Diretor Laplace');
        expect(dir.progressMult).toBe(1.30);
        expect(dir.resourceMult).toBe(1.25);
        expect(dir.instabilityGainMult).toBe(0.70);
        expect(dir.aidCooldownMult).toBe(0.80);
        expect(dir.passiveSummary.length).toBe(4);
    });

    it('deve reduzir recarga das ajudas em 20% quando Laplace lidera a M.E.G. no andar 23+', () => {
        // Arrange
        const now = 5_000_000;
        const input = makeInput({ floor: 23 });

        // Act
        const res = applyLaplaceAid('rations', input, now);

        // Assert
        expect(res.success).toBe(true);
        expect(res.state.cooldowns.rations).toBe(now + Math.round(LAPLACE_AIDS.rations.cooldownMs * 0.80));
    });

    it('deve validar os 8 capítulos do Diário Científico contra BACKROOMS_RESEARCHES e progresso', () => {
        // Arrange
        const validTechIds = new Set(BACKROOMS_RESEARCHES.map(t => t.id));

        // Act & Assert
        expect(LAPLACE_TECH_STORY.length).toBe(8);
        for (const entry of LAPLACE_TECH_STORY) {
            for (const techId of entry.requiredTechIds) {
                expect(validTechIds.has(techId), `${entry.id}:${techId}`).toBe(true);
            }
        }

        const p20 = getLaplaceStoryProgress(20, []);
        expect(p20.unlocked.map(e => e.id)).toEqual(['laplace_ch1_survival']);
        expect(p20.nextLocked?.id).toBe('laplace_ch2_superconductors');

        const p23 = getLaplaceStoryProgress(23, ['superconductors_liminal', 'liminal_beacons']);
        expect(p23.unlocked.length).toBe(3);
        expect(isLaplaceStoryEntryUnlocked(LAPLACE_TECH_STORY[2], 22, ['liminal_beacons'])).toBe(false);
    });

    it('deve resolver humor e retrato de Laplace conforme contexto, estágio e capítulo selecionado', () => {
        // Arrange
        const base = INITIAL_BACKROOMS_EXPLORERS.map(e => ({ ...e, hp: 100, maxHp: 100, sanity: 100, maxSanity: 100 }));
        const hurt = [{ ...base[0], hp: 10, maxHp: 100 }];

        // Act & Assert
        expect(resolveLaplaceMood({ floor: 20, dimensionalInstability: 80, explorers: base })).toBe('serious');
        expect(resolveLaplaceMood({ floor: 20, dimensionalInstability: 10, explorers: hurt })).toBe('serious');
        expect(resolveLaplaceMood({ floor: 20, dimensionalInstability: 10, explorers: base, recentAidId: 'chart_route' })).toBe('surprised');
        expect(resolveLaplaceMood({ floor: 20, dimensionalInstability: 10, explorers: base, recentAidId: 'rations' })).toBe('happy');
        expect(resolveLaplaceMood({ floor: 20, dimensionalInstability: 10, explorers: base, activeEntry: LAPLACE_TECH_STORY[1] })).toBe('surprised');
        expect(resolveLaplaceMood({ floor: 20, dimensionalInstability: 10, explorers: base })).toBe('neutral');

        expect(getLaplacePortrait('survivor', 'happy')).not.toBe(getLaplacePortrait('survivor', 'serious'));
        expect(getLaplacePortrait('director', 'surprised')).not.toBe(getLaplacePortrait('director', 'neutral'));
        expect(getLaplacePortrait('director', 'happy')).not.toBe(getLaplacePortrait('survivor', 'happy'));
    });
});
