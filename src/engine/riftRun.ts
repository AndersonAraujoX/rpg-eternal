import type { Hero, RiftBlessing, RiftState } from './types';

/** Entre um andar e outro, quem está de pé recupera parte da vida. */
export const RIFT_FLOOR_RECOVERY = 0.15;
const MAX_ROUNDS = 40;

export interface RiftFoe {
    hp: number;
    attack: number;
}

export interface RiftFloorResult {
    party: Hero[];
    fallen: string[];
    wiped: boolean;
    rounds: number;
}

export const getRiftFoe = (floor: number): RiftFoe => {
    const step = Math.max(0, Math.floor(Number.isFinite(floor) ? floor : 1) - 1);
    // As bênçãos se multiplicam entre si; a curva acelera para que toda corrida tenha fim
    const curve = step + step ** 2 / 40;
    return { hp: Math.floor(60 * 1.2 ** curve), attack: Math.floor(12 * 1.16 ** curve) };
};

/** A equipe entra como cópia, com vida cheia: a morte na Fenda vale só para a corrida. */
export const createRiftParty = (heroes: Hero[]): Hero[] => (Array.isArray(heroes) ? heroes : [])
    .filter(h => h.unlocked && h.assignment === 'combat')
    .map(h => ({ ...h, isDead: false, stats: { ...h.stats, hp: h.stats.maxHp } }));

export const applyRiftBlessing = (party: Hero[], blessing: RiftBlessing): Hero[] => party.map(h => {
    if (h.isDead) return h;
    const stats = blessing.effect(h.stats);
    return { ...h, stats: { ...stats, hp: Math.max(1, Math.min(stats.maxHp, stats.hp)) } };
});

/** Resolve o combate de um andar: o inimigo ataca um herói vivo por rodada e fica mais forte com o tempo. */
export function resolveRiftFloor(party: Hero[], floor: number, random: () => number = Math.random): RiftFloorResult {
    const next = party.map(h => ({ ...h, stats: { ...h.stats } }));
    const foe = getRiftFoe(floor);
    const fallen: string[] = [];
    let foeHp = foe.hp;
    let rounds = 0;

    while (foeHp > 0) {
        const alive = next.filter(h => !h.isDead);
        if (alive.length === 0) break;
        rounds++;
        foeHp -= alive.reduce((sum, h) => sum + Math.max(1, (h.stats.attack || 0) + (h.stats.magic || 0) * 0.5), 0);
        if (foeHp <= 0) break;

        const target = alive[Math.min(alive.length - 1, Math.floor(random() * alive.length))];
        const rage = rounds > MAX_ROUNDS ? Infinity : 1 + rounds * 0.05;
        // Heróis rápidos escapam de parte do golpe
        const evasion = 150 / (150 + Math.max(0, target.stats.speed || 0));
        const damage = Math.max(1, foe.attack * evasion * rage * (0.85 + random() * 0.3) - (target.stats.defense || 0) * 0.5);
        target.stats.hp = Math.max(0, Math.ceil(target.stats.hp - damage));
        if (target.stats.hp <= 0) {
            target.isDead = true;
            fallen.push(target.id);
        }
    }

    const wiped = next.every(h => h.isDead);
    if (!wiped) {
        next.forEach(h => {
            if (!h.isDead) h.stats.hp = Math.min(h.stats.maxHp, Math.ceil(h.stats.hp + h.stats.maxHp * RIFT_FLOOR_RECOVERY));
        });
    }
    return { party: next, fallen, wiped, rounds };
}

/** Escolher a bênção abre o combate do andar; vencer leva ao próximo. */
export function advanceRift(state: RiftState, blessing: RiftBlessing, random: () => number = Math.random): {
    state: RiftState;
    result: RiftFloorResult;
} {
    const result = resolveRiftFloor(applyRiftBlessing(state.tempHeroes, blessing), state.floor, random);
    const floor = result.wiped ? state.floor : state.floor + 1;
    return {
        result,
        state: {
            ...state,
            active: !result.wiped,
            floor,
            blessings: [...state.blessings, blessing],
            tempHeroes: result.party,
            maxFloor: Math.max(state.maxFloor || 1, floor)
        }
    };
}
