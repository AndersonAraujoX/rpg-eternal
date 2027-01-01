import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createGuild } from '../../engine/guild';
import {
    MAX_CHAMPIONS, addChampions, describeRoleBonus, getChampionStrength, getNewRecruits, getRoleBonus, recruitFighters, setChampionRole
} from '../../engine/guildChampions';
import { resolvePermanentBonuses } from '../../engine/permanentBonuses';
import { useGuild } from '../../hooks/useGuild';

const fighter = (name: string, power: number) => ({ name, emoji: '⚔️', power });
const base = createGuild('Os Corvos');

describe('campeões da guilda', () => {
    it('força vai de 1 a 10 pela grandeza do poder', () => {
        expect([0, 5, 999, 1000, 1e6, 1e40, Number.NaN].map(getChampionStrength)).toEqual([1, 1, 2, 3, 6, 10, 1]);
    });

    it('entram no ataque; quem volta só atualiza o poder e mantém a função', () => {
        let guild = setChampionRole(addChampions(base, [fighter('Rex', 500)]), 'Rex', 'support');
        guild = addChampions(guild, [fighter('Rex', 9000), fighter('Rex', 10)]);
        expect(guild.champions).toEqual([{ ...fighter('Rex', 9000), role: 'support' }]);
        expect(base.champions).toBeUndefined();
    });

    it('com o quadro cheio, só o mais forte toma o lugar e a função do mais fraco', () => {
        let guild = addChampions(base, Array.from({ length: MAX_CHAMPIONS }, (_, i) => fighter(`L${i}`, 1000 + i)));
        guild = setChampionRole(guild, 'L0', 'defense');
        expect(addChampions(guild, [fighter('Fraco', 10)]).champions).toEqual(guild.champions);
        const next = addChampions(guild, [fighter('Forte', 5000)]).champions!;
        expect(next).toHaveLength(MAX_CHAMPIONS);
        expect(next.some(c => c.name === 'L0')).toBe(false);
        expect(next.find(c => c.name === 'Forte')?.role).toBe('defense');
    });

    it('cada função rende só o seu bônus', () => {
        const guild = addChampions(base, [fighter('Rex', 1e4)]);
        expect(getRoleBonus(guild, 'attack')).toBeCloseTo(0.02);
        expect(resolvePermanentBonuses({ guild }).attack).toBeCloseTo(1.02);
        const guard = setChampionRole(guild, 'Rex', 'defense');
        expect(resolvePermanentBonuses({ guild: guard }).attack).toBe(1);
        expect(getRoleBonus(guard, 'defense')).toBeCloseTo(0.04);
        expect(getRoleBonus(setChampionRole(guild, 'Rex', 'support'), 'support')).toBe(4);
        expect(getRoleBonus(null, 'attack')).toBe(0);
        expect(describeRoleBonus('support', 4)).toBe('+4 de sucata por minuto');
    });

    it('o mesmo lutador vira membro uma vez só, mas toda vitória dá XP', () => {
        const once = recruitFighters(base, [fighter('Rex', 500), fighter('Rex', 600)]);
        expect(once).toMatchObject({ members: 2, level: 2, xp: 0 });
        const again = recruitFighters(once, [fighter('Rex', 700)]);
        expect(again).toMatchObject({ members: 2, xp: 500, champions: [{ name: 'Rex', power: 700 }] });
    });

    it('quem perdeu a vaga de campeão continua contado', () => {
        const full = recruitFighters(base, Array.from({ length: MAX_CHAMPIONS + 1 }, (_, i) => fighter(`L${i}`, 1000 + i)));
        expect(full.members).toBe(MAX_CHAMPIONS + 2);
        expect(full.champions!.some(c => c.name === 'L0')).toBe(false);
        expect(recruitFighters(full, [fighter('L0', 1000)]).members).toBe(full.members);
    });

    it('save antigo mantém os membros e reconhece os campeões atuais', () => {
        const old = { ...addChampions(base, [fighter('Rex', 500)]), members: 37 };
        expect(getNewRecruits(old, [fighter('Rex', 1), fighter('Lia', 1)])).toEqual(['Lia']);
        expect(recruitFighters(old, [fighter('Rex', 900)]).members).toBe(37);
    });

    it('recrutar soma membro, XP e campeão de uma vez', () => {
        const { result } = renderHook(() => useGuild(base, 0, vi.fn(), vi.fn()));
        act(() => result.current.recruitFighters([fighter('Rex', 500), fighter('Lia', 700)]));
        act(() => result.current.setChampionRole('Lia', 'defense'));
        expect(result.current.guild).toMatchObject({
            level: 2, xp: 0, members: 3, champions: [{ name: 'Rex', role: 'attack' }, { name: 'Lia', role: 'defense' }]
        });
    });
});
