import { describe, expect, it } from 'vitest';
import { getSpareLanePower, initGuildWarMobaBattle, simulateGuildWarMobaTick, type GuildWarMobaState, type MobaUnit } from '../../engine/guildWarMoba';
import type { Hero, Territory } from '../../engine/types';

const territory = { id: 't', name: 'Vale', description: '', owner: 'Neutral', difficulty: 1000, level: 1, upgradeCost: 1, bonus: { type: 'gold', value: 0.1 }, coordinates: { x: 0, y: 0 } } as Territory;
const party = [{ id: 'a', name: 'Ana', emoji: '', class: 'Warrior', isDead: false, stats: { maxHp: 1000, attack: 100, magic: 1, defense: 50, speed: 10 } }] as unknown as Hero[];

/** Herói ferido luta no meio; um membro está na rota de cima, com ou sem rival nela */
const scene = (patch: { member?: Partial<MobaUnit>; rivalOnTop?: boolean; heroHp?: number } = {}): GuildWarMobaState => {
    const base = initGuildWarMobaBattle(territory, party, [], 'G', 1000);
    const hero = base.units.find(u => u.side === 'allied' && u.type === 'hero')!;
    const member = base.units.find(u => u.side === 'allied' && u.type === 'guild_bot')!;
    const rival = base.units.find(u => u.side === 'rival')!;
    const units: MobaUnit[] = [
        { ...hero, lane: 'mid', position: 40, hp: Math.floor(hero.maxHp * (patch.heroHp ?? 0.4)) },
        { ...member, id: 'membro', lane: 'top', position: 40, ...patch.member },
        { ...rival, id: 'rival-meio', lane: 'mid', position: 41, attack: 200 }
    ];
    if (patch.rivalOnTop) units.push({ ...rival, id: 'rival-topo', lane: 'top', position: 90, attack: 1e6 });
    return { ...base, units, flag: { ...base.flag, status: 'captured', respawnCooldown: 99 } };
};
const find = (state: GuildWarMobaState, id: string) => state.units.find(u => u.id === id || u.id.endsWith(id))!;
const heroLoss = (state: GuildWarMobaState) => find(state, 'hero-a').hp - find(simulateGuildWarMobaTick(state), 'hero-a').hp;

describe('proteção automática entre membros', () => {
    it('com poder sobrando na rota, o membro divide a perda do aliado ferido sem sair do lugar', () => {
        const before = scene();
        const after = simulateGuildWarMobaTick(before);
        const member = find(after, 'membro');
        expect(member).toMatchObject({ lane: 'top', protectingId: find(before, 'hero-a').id });
        const loss = heroLoss(before);
        expect(loss).toBeGreaterThan(0);
        expect(find(before, 'membro').hp - member.hp).toBeCloseTo(loss);
        expect(after.warLogs.some(l => l.message.includes('está protegendo Ana'))).toBe(true);
    });

    it('sem poder sobrando ninguém protege, e o ferido perde o dobro', () => {
        const busy = scene({ rivalOnTop: true });
        expect(getSpareLanePower(busy.units, 'top')).toBe(0);
        expect(find(simulateGuildWarMobaTick(busy), 'membro').protectingId).toBeUndefined();
        expect(heroLoss(busy)).toBeCloseTo(heroLoss(scene()) * 2);
    });

    it('não protege quem está inteiro, nem quando o próprio membro está ferido', () => {
        expect(find(simulateGuildWarMobaTick(scene({ heroHp: 1 })), 'membro').protectingId).toBeUndefined();
        expect(find(simulateGuildWarMobaTick(scene({ member: { hp: 1 } })), 'membro').protectingId).toBeUndefined();
    });

    it('avisa uma vez só enquanto a proteção continua', () => {
        const after = simulateGuildWarMobaTick(simulateGuildWarMobaTick(scene()));
        expect(after.warLogs.filter(l => l.message.includes('está protegendo'))).toHaveLength(1);
    });
});
