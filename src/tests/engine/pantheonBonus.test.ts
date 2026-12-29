import { describe, it, expect } from 'vitest';
import { getPantheonBonus, getPantheonTotals } from '../../engine/pantheon';
import { PRESTIGE_CLASSES } from '../../engine/classes';
import { INITIAL_HEROES } from '../../engine/initialData';
import type { Hero } from '../../engine/types';

const hero = (id: string, cls: string, isAwakened = true) => ({ ...INITIAL_HEROES[0], id, class: cls, isAwakened }) as Hero;

describe('Panteão', () => {
    it('todo herói do jogo dá o mesmo bônus antes e depois de evoluir', () => {
        for (const { class: base } of INITIAL_HEROES) {
            expect(getPantheonBonus(base), base).not.toBeNull();
            for (let cls = base; cls; cls = PRESTIGE_CLASSES[cls]) {
                expect(getPantheonBonus(cls), cls).toBe(getPantheonBonus(base));
            }
        }
    });

    it('soma as estátuas e ignora vagas vazias e heróis não despertos', () => {
        const heroes = [hero('a', 'Warlord'), hero('b', 'Crusader'), hero('c', 'Archmage', false)];
        expect(getPantheonTotals(['a', 'b', 'c'], heroes)).toEqual({ defense: 20, attack: 0, speed: 0, lifesteal: 0, maxHp: 0, gold: 0 });
        expect(getPantheonTotals([null, 'sumiu', null], heroes).defense).toBe(0);
    });

    it('classe desconhecida não dá bônus', () => {
        expect(getPantheonBonus('???')).toBeNull();
    });
});
