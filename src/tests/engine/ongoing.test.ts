import { describe, expect, it } from 'vitest';
import { formatRemaining, getOngoingBoard, getSidePanelWidth, type OngoingInput } from '../../engine/ongoing';
import { EXPEDITIONS, type GardenPlot } from '../../engine/types';

const NOW = 1_000_000_000;
const board = (input: Partial<OngoingInput>) => getOngoingBoard({ now: NOW, ...input });
const plot = (over: Partial<GardenPlot>): GardenPlot => ({ id: 0, unlocked: true, seed: 'moonleaf', growth: 0, plantedAt: NOW, ...over });
const office = (over: object) => ({ post: { slots: ['h1', null] }, worker: { name: 'Lia' }, rateLabel: '2 peixe(s) por minuto', warning: null, ...over });

describe('getOngoingBoard', () => {
    it('fica vazio quando nada está rodando', () => {
        expect(board({})).toEqual({ alerts: [], ready: [], running: [] });
        expect(board({ gardenPlots: [plot({ seed: null }), plot({ unlocked: false })], expeditions: [], missions: [], convoys: [] }).running).toEqual([]);
    });

    it('conta o tempo da expedição com a redução aplicada', () => {
        const trip = { ...EXPEDITIONS[0], duration: 100, heroIds: ['a', 'b'], startTime: NOW - 40_000 };
        const [row] = board({ expeditions: [trip], expeditionTimeReduction: 0.2 }).running;
        expect(row.remainingMs).toBe(40_000);
        expect(row.progress).toBeCloseTo(50);
        expect(row.detail).toBe('2 heróis');
    });

    it('separa canteiro maduro do que cresce e estima pelo ritmo real', () => {
        const res = board({ gardenPlots: [plot({ growth: 100 }), plot({ growth: 25, plantedAt: NOW - 10_000 }), plot({ growth: 0 })] });
        expect(res.ready[0].detail).toBe('1 canteiro para colher');
        expect(res.running[0].detail).toBe('2 canteiros crescendo');
        expect(res.running[0].remainingMs).toBeCloseTo(30_000);
    });

    it('nave e comboio passam para "pronto" ao terminar e somem depois de coletados', () => {
        const mission = { id: 'm', shipId: 's', sectorId: 'x', oreType: 'o', durationSeconds: 60, startedAt: 0, elapsedSeconds: 15, completed: false, collectedOre: 0, hazardsAvoided: 0, claimed: false };
        const convoy = { id: 'c', name: 'Rota', riskLevel: 'low' as const, cargoRequired: {}, rewardChaosMarks: 0, rewardGold: 0, durationSeconds: 60, dispatchedAt: NOW - 20_000, completed: false, intercepted: false };
        expect(board({ missions: [mission], convoys: [convoy] }).running.map(r => r.remainingMs)).toEqual([40_000, 45_000]);
        const done = board({ missions: [{ ...mission, completed: true }], convoys: [{ ...convoy, dispatchedAt: NOW - 60_000 }] });
        expect(done.running).toEqual([]);
        expect(done.ready.map(r => r.target)).toEqual(['galaxy', 'backrooms']);
        expect(board({ missions: [{ ...mission, completed: true, claimed: true }], convoys: [{ ...convoy, completed: true }] }).ready).toEqual([]);
    });

    it('só mostra recompensa que ainda pode ser coletada', () => {
        const quest = { id: 'q', description: '', target: 5, current: 5, type: 'kill' as const, reward: { type: 'gold' as const, amount: 1 }, claimed: false };
        const res = board({ dailyQuests: [quest, { ...quest, claimed: true }, { ...quest, current: 4 }], contracts: [{ completed: true, claimed: false }, { completed: true, claimed: true }], worldBossCanClaim: true });
        expect(res.ready.map(r => [r.target, r.detail])).toEqual([['daily_rewards', '1 recompensa'], ['aria', '1 concluído'], ['world_boss', 'Recompensa à espera']]);
    });

    it('lista ofícios com gente, marca os parados e ignora os vazios', () => {
        const res = board({ offices: {
            fishing: office({}),
            garden: office({ worker: null, rateLabel: 'Parado', warning: 'Todos descansando.' }),
            altar: office({ post: { slots: [null, null] }, worker: null, rateLabel: 'Parado', warning: 'Escolha um deus.' })
        } });
        expect(res.running.map(r => [r.id, Boolean(r.blocked)])).toEqual([['office_fishing', false], ['office_garden', true]]);
    });

    it('avisa do ataque com o nome do território e da anomalia solta', () => {
        const res = board({
            assault: { territoryId: 't1', clan: 'Kael', power: 1, remainingMs: 90_000, reinforced: false }, territories: [{ id: 't1', name: 'Vale' }],
            scpBreach: { active: true, timer: 30, maxTimer: 60 }
        });
        expect(res.alerts.map(a => [a.target, a.remainingMs])).toEqual([['guild_war', 90_000], ['industry_scp', 30_000]]);
        expect(res.alerts[0].detail).toBe('Vale');
    });
});

it('formata o tempo restante', () => {
    expect([0, 65_000, 3_720_000].map(formatRemaining)).toEqual(['0:00', '1:05', '1h 02min']);
});

it('o painel só aparece quando cabe ao lado do jogo', () => {
    expect(getSidePanelWidth(375, 340)).toBeNull();
    expect(getSidePanelWidth(1024, 726)).toBeNull();
    expect(getSidePanelWidth(1366, 726)).toBe(296);
    expect(getSidePanelWidth(1920, 1020)).toBe(300);
});
