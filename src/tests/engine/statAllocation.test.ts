import { describe, it, expect } from 'vitest';
import { autoAllocateHeroStats } from '../../engine/statAllocation';
import { PRESTIGE_CLASSES, getBaseClass } from '../../engine/classes';
import { INITIAL_HEROES } from '../../engine/initialData';
import type { Hero } from '../../engine/types';

const spend = (cls: string, statPoints = 10) => autoAllocateHeroStats({
    ...INITIAL_HEROES[0], class: cls, statPoints,
    stats: { hp: 0, maxHp: 0, mp: 0, maxMp: 0, attack: 0, magic: 0, defense: 0, speed: 0 }
} as Hero);

describe('distribuição automática de pontos', () => {
    it('todo herói mantém a prioridade depois de evoluir', () => {
        for (const { class: base } of INITIAL_HEROES) {
            for (let cls = base; cls; cls = PRESTIGE_CLASSES[cls]) {
                expect(spend(cls).stats, cls).toEqual(spend(base).stats);
            }
        }
    });

    it('Archmage prioriza magia e Warlord prioriza vida e defesa', () => {
        expect(spend('Archmage').stats).toMatchObject({ magic: 6, attack: 0 });
        expect(spend('Warlord').stats).toMatchObject({ maxHp: 4, hp: 4, defense: 4, attack: 2 });
    });

    it('gasta todos os pontos e não mexe em quem não tem', () => {
        expect(spend('Saint', 7).statPoints).toBe(0);
        const idle = { ...INITIAL_HEROES[0], statPoints: 0 };
        expect(autoAllocateHeroStats(idle)).toBe(idle);
    });

    it('acha a classe original, inclusive em duas evoluções', () => {
        expect(getBaseClass('Shadowblade')).toBe('Rogue');
        expect(getBaseClass('Mage')).toBe('Mage');
        expect(getBaseClass('???')).toBe('???');
    });
});
