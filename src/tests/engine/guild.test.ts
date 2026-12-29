import { describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { useState } from 'react';
import {
    CLAN_TECHNIQUES, GUILD_CLANS, applyGuildXp, createGuild, describeTechnique, getArmyBonus, getGuildClassMult, getGuildNameError,
    getTechniqueBonus, getTechniquePoints, getTechniqueStatus, learnTechnique, migrateGuild, recordClanVictory
} from '../../engine/guild';
import { resolvePermanentBonuses } from '../../engine/permanentBonuses';
import type { Guild } from '../../engine/types';
import { useGuild } from '../../hooks/useGuild';

const base = createGuild('Os Corvos');
const technique = (id: string) => CLAN_TECHNIQUES.find(t => t.id === id)!;

describe('XP da guilda', () => {
    it('sobe todos os níveis que o XP pagar e guarda a sobra', () => {
        const g = applyGuildXp(base, 1000 + 1200 + 50);
        expect(g).toMatchObject({ level: 3, xp: 50, maxXp: 1440 });
        expect(applyGuildXp(base, 999).level).toBe(1);
    });

    it('ignora XP inválido e aguenta valores enormes', () => {
        expect(applyGuildXp(base, Number.NaN)).toMatchObject({ level: 1, xp: 0 });
        const huge = applyGuildXp(base, 1e15);
        expect(huge.xp).toBeLessThan(huge.maxXp);
    });

    it('doação e conquista sobem o nível na hora e avisam uma vez', () => {
        const addLog = vi.fn();
        const { result } = renderHook(() => {
            const [gold, setGold] = useState(50000);
            return { gold, ...useGuild(null, gold, setGold, addLog) };
        });
        act(() => result.current.foundGuild('Os Corvos'));
        act(() => result.current.gainGuildXp(2200, 2));
        expect(result.current.guild).toMatchObject({ level: 3, members: 3 });
        act(() => result.current.contributeGuild(20000));
        expect(result.current.guild).toMatchObject({ level: 4, totalContribution: 20000 });
        expect(result.current.gold).toBe(30000);
        expect(addLog.mock.calls.filter(([m]) => m.includes('chegou ao nível'))).toHaveLength(2);
    });
});

describe('bônus', () => {
    it('membros só contam para o líder e param em +50%', () => {
        const guild = (members: number, totalContribution = 10000) => ({ ...base, members, totalContribution }) as Guild;
        expect(getArmyBonus(guild(30, 9999))).toBe(0);
        expect(getArmyBonus(guild(30))).toBeCloseTo(0.3);
        expect(getArmyBonus(guild(5000))).toBe(0.5);
        expect(resolvePermanentBonuses({ guild: guild(5000) }).attack).toBeCloseTo(1.5);
    });
});

describe('nome da guilda', () => {
    it('recusa nome curto, longo demais ou de clã rival', () => {
        expect(getGuildNameError('  a ')).toMatch('pelo menos');
        expect(getGuildNameError('x'.repeat(25))).toMatch('no máximo');
        expect(getGuildNameError(' xang ')).toMatch('clã rival');
        expect(getGuildNameError('Os Corvos')).toBeNull();
        expect(createGuild('  Os   Corvos ').name).toBe('Os Corvos');
    });

    it('funda uma vez só e muda de nome sem perder nada', () => {
        const { result } = renderHook(() => useGuild(null, 0, vi.fn(), vi.fn()));
        act(() => result.current.foundGuild('Yang'));
        expect(result.current.guild).toBeNull();
        act(() => result.current.foundGuild('Os Corvos'));
        act(() => result.current.foundGuild('Outra'));
        act(() => result.current.learnTechnique('kael_loot'));
        act(() => result.current.renameGuild('Lobos do Norte'));
        expect(result.current.guild).toMatchObject({ name: 'Lobos do Norte', techniques: { kael_loot: 1 } });
    });
});

describe('técnicas dos clãs', () => {
    it('cada clã ensina três, a primeira sem exigir vitória', () => {
        for (const clan of GUILD_CLANS) {
            expect(CLAN_TECHNIQUES.filter(t => t.clan === clan).map(t => t.victories)).toEqual([0, 1, 3]);
        }
    });

    it('toda técnica muda o jogo', () => {
        const neutral = JSON.stringify(resolvePermanentBonuses({ guild: base }));
        for (const t of CLAN_TECHNIQUES) {
            const guild = { ...base, techniques: { [t.id]: 1 } };
            const changed = t.effect === 'physical' || t.effect === 'magical'
                ? getGuildClassMult(guild, t.effect === 'physical' ? 'Warrior' : 'Mage') > 1
                : JSON.stringify(resolvePermanentBonuses({ guild })) !== neutral;
            expect(changed, t.id).toBe(true);
        }
    });

    it('o ataque físico não ajuda os magos, nem o contrário', () => {
        const fist = { techniques: { xang_fist: 2 } };
        expect(getGuildClassMult(fist, 'Warrior')).toBeCloseTo(1.1);
        expect(getGuildClassMult(fist, 'Mage')).toBe(1);
        expect(getGuildClassMult({ techniques: { zhauw_focus: 2 } }, 'Warrior')).toBe(1);
        expect(getGuildClassMult(null, 'Mage')).toBe(1);
    });

    it('gasta pontos, um por nível mais um da fundação', () => {
        expect(getTechniquePoints(base)).toBe(2);
        const spent = learnTechnique(learnTechnique(base, 'xang_fist'), 'yang_eye');
        expect(getTechniquePoints(spent)).toBe(0);
        expect(getTechniqueStatus(spent, technique('xang_fist'))).toBe('no_points');
        expect(learnTechnique(spent, 'xang_fist')).toBe(spent);
        expect(getTechniquePoints(applyGuildXp(spent, 1000))).toBe(1);
    });

    it('para no nível 5', () => {
        let guild: Guild = { ...base, level: 30 };
        for (let i = 0; i < 8; i++) guild = learnTechnique(guild, 'xang_fist');
        expect(guild.techniques).toEqual({ xang_fist: 5 });
        expect(getTechniqueStatus(guild, technique('xang_fist'))).toBe('maxed');
        expect(getTechniqueBonus({ techniques: { xang_fist: 99 } }, 'physical')).toBeCloseTo(0.25);
    });

    it('vitória abre só as técnicas do clã vencido', () => {
        expect(learnTechnique(base, 'xang_stance')).toBe(base);
        const won = recordClanVictory(base, 'Xang');
        expect(getTechniqueStatus(won, technique('xang_stance'))).toBe('available');
        expect(getTechniqueStatus(won, technique('xang_cry'))).toBe('locked');
        expect(getTechniqueStatus(won, technique('yang_step'))).toBe('locked');
        expect(recordClanVictory(base, 'Neutral')).toBe(base);
    });

    it('descreve o efeito', () => {
        expect(describeTechnique(technique('kael_loot'), 3)).toBe('+15% de ouro');
        expect(describeTechnique(technique('vyrn_vigil'), 3)).toBe('+1,5 h de ganhos offline');
    });
});

describe('saves de quando se entrava em um clã', () => {
    const old = (bonusType: Guild['bonusType'], level: number, xp = 0): Guild => ({
        id: 'g1', name: 'Xang', level, xp, maxXp: 1000, members: 9, description: 'x', bonus: '+10% Physical Damage',
        bonusType, bonusValue: 0.1 + (level - 1) * 0.01, monuments: { altar_war: 2 }, totalContribution: 10000
    });

    it('nenhum nível perde força, e a guilda mantém o resto', () => {
        for (let level = 1; level <= 16; level++) {
            const before = old('physical', level);
            const guild = migrateGuild(before);
            expect(getTechniqueBonus(guild, 'physical'), `nível ${level}`).toBeGreaterThanOrEqual(before.bonusValue! - 1e-9);
            expect(guild).toMatchObject({ name: 'Minha Guilda', level, members: 9, monuments: { altar_war: 2 }, totalContribution: 10000 });
        }
        expect(migrateGuild(old('magical', 1)).techniques).toEqual({ zhauw_focus: 2 });
        expect(migrateGuild(old('crit', 1)).techniques).toEqual({ yang_eye: 2 });
    });

    it('transforma XP parado em nível e não converte duas vezes', () => {
        const guild = migrateGuild(old('physical', 1, 2300));
        expect(guild).toMatchObject({ level: 3, xp: 100, techniques: { xang_fist: 4 } });
        expect(guild.bonusType).toBeUndefined();
        const renamed = { ...guild, name: 'Os Corvos' };
        expect(migrateGuild(renamed)).toEqual(renamed);
    });
});
