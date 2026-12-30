import { describe, it, expect } from 'vitest';
import {
    SCORE_FLAG, assignMobaLane, initGuildWarMobaBattle, restoreMobaBattle, setMobaTacticalStance, simulateGuildWarMobaTick,
    type GuildWarMobaState, type MobaTacticalStance, type MobaUnit
} from '../../engine/guildWarMoba';
import type { Hero, Territory } from '../../engine/types';

const territory = { id: 't', name: 'Vale', description: '', owner: 'Neutral', difficulty: 1000, level: 1, upgradeCost: 1, bonus: { type: 'gold', value: 0.1 }, coordinates: { x: 0, y: 0 } } as Territory;
const heroes = ['a', 'b', 'c'].map(id => ({ id, name: id, emoji: '', class: 'Warrior', isDead: false, stats: { maxHp: 1000, attack: 100, magic: 10, defense: 50, speed: 10 } }) as unknown as Hero);
const battle = (patch: Partial<GuildWarMobaState> = {}): GuildWarMobaState => ({ ...initGuildWarMobaBattle(territory, heroes, [], 'G', 1000), ...patch });
const run = (state: GuildWarMobaState, seconds: number) => { for (let i = 0; i < seconds; i++) state = simulateGuildWarMobaTick(state, 1); return state; };
const base = battle();
const ally = base.units.find(u => u.side === 'allied' && u.type === 'hero')!;
const foe = base.units.find(u => u.side === 'rival' && u.type === 'hero')!;
const at = (unit: MobaUnit, patch: Partial<MobaUnit>): MobaUnit => ({ ...unit, ...patch });

describe('ordens de rota', () => {
    it('troca a rota e recua até perto da base', () => {
        const state = battle({ units: [at(ally, { lane: 'mid', position: 48 })] });
        const { updatedState, success } = assignMobaLane(state, ally.id, 'top');
        expect(success).toBe(true);
        expect(updatedState.units[0]).toMatchObject({ lane: 'top', position: 15 });
    });

    it('trocar de rota nunca serve para avançar', () => {
        const state = battle({ units: [at(ally, { lane: 'mid', position: 5 })] });
        expect(assignMobaLane(state, ally.id, 'bot').updatedState.units[0].position).toBe(5);
    });

    it.each([
        ['quem leva a bandeira', at(ally, { lane: 'mid', isCarrier: true })],
        ['quem está no túnel', at(ally, { lane: 'mid', noclipTimer: 2 })],
        ['quem já está lá', at(ally, { lane: 'top' })],
        ['um rival', at(foe, { id: ally.id, lane: 'mid' })]
    ])('recusa %s', (_, unit) => {
        const state = battle({ units: [unit] });
        expect(assignMobaLane(state, ally.id, 'top')).toMatchObject({ success: false, updatedState: state });
    });
});

describe('posturas', () => {
    const towerAfter = (activeStance: MobaTacticalStance) =>
        run({ ...base, activeStance, units: [at(ally, { lane: 'top', position: 72 })] }, 1).towers.find(t => t.id === 'rival-tower-top')!.hp;

    it('Avançar derruba torres mais rápido que Bandeira', () => {
        expect(towerAfter('push')).toBeLessThan(towerAfter('flag'));
    });

    it('Defender recua, segura a linha e apanha menos', () => {
        expect(run(battle({ activeStance: 'defend', units: [at(ally, { lane: 'top', position: 60 })] }), 20).units.find(u => u.id === ally.id)!.position).toBe(30);
        const hpAfter = (activeStance: MobaTacticalStance) =>
            run(battle({ activeStance, units: [at(ally, { lane: 'top', position: 28 }), at(foe, { lane: 'top', position: 30, attack: 60 })] }), 1).units.find(u => u.id === ally.id)!.hp;
        expect(hpAfter('defend')).toBeGreaterThan(hpAfter('push'));
    });

    it('clicar várias vezes não dá vantagem', () => {
        const once = setMobaTacticalStance(battle(), 'defend');
        expect(setMobaTacticalStance(once, 'defend')).toBe(once);
    });
});

describe('bandeira', () => {
    const near = (units: MobaUnit[]) => run(battle({ units }), 1).flag;
    const here = { lane: 'mid', position: 50 } as const;

    it('tropas não carregam', () => {
        expect(near([at(foe, { ...here, type: 'minion' })]).status).toBe('neutral');
    });

    it('fica com o lado que tem mais gente em volta', () => {
        expect(near([at(ally, here), at(foe, here)]).status).toBe('neutral');
        expect(near([at(ally, here), at(foe, here), at(foe, { ...here, id: 'r2' })]).carrierId).toMatch(/^r/);
    });

    it('entregar na base pontua', () => {
        const state = battle({ units: [at(ally, { lane: 'mid', position: 6, isCarrier: true })], flag: { status: 'carried', lane: 'mid', position: 6, carrierId: ally.id, respawnCooldown: 0 } });
        expect(run(state, 1).alliedScore).toBe(SCORE_FLAG);
    });
});

it('ler a formação rival e escolher rotas vale muito mais que assistir', () => {
    const wins = (orders: boolean) => {
        let won = 0;
        for (let i = 0; i < 60; i++) {
            let state = battle();
            const count = (side: string, lane: string) => state.units.filter(u => u.side === side && u.lane === lane).length;
            while (orders && count('allied', 'mid') <= count('rival', 'mid')) {
                const from = count('rival', 'top') < count('rival', 'bot') ? 'top' : 'bot';
                const unit = state.units.find(u => u.side === 'allied' && u.lane === from) ?? state.units.find(u => u.side === 'allied' && u.lane !== 'mid')!;
                state = assignMobaLane(state, unit.id, 'mid').updatedState;
            }
            while (state.battleActive) state = simulateGuildWarMobaTick(state, 1);
            if (state.winner === 'allied') won++;
        }
        return won / 60;
    };
    expect(wins(true) - wins(false)).toBeGreaterThan(0.2);
});

it('batalha salva antes desta versão continua, com a reserva de Comando inicial', () => {
    const restored = restoreMobaBattle(JSON.parse(JSON.stringify({ ...battle(), command: undefined, battleCryUntil: undefined, abilities: {}, playerStrikesLeft: 2 })))!;
    expect(restored.command).toBe(40);
    expect(run(restored, 1).command).toBeGreaterThan(40);
});
