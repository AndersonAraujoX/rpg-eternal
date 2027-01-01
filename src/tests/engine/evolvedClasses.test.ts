import { describe, it, expect } from 'vitest';
import { checkSynergies, getSynergySuggestions } from '../../engine/synergies';
import { checkActiveCombos } from '../../engine/combos';
import { determineAvatarAffinity } from '../../engine/hybridAvatar';
import { getMegHeroRole } from '../../engine/megHeroes';
import { processCombatTurn } from '../../engine/combat';
import { PRESTIGE_CLASSES } from '../../engine/classes';
import { INITIAL_BOSS, INITIAL_HEROES } from '../../engine/initialData';
import type { ElementType, Hero } from '../../engine/types';

const hero = (cls: string, element: ElementType = 'neutral') => ({
    ...INITIAL_HEROES[0], id: cls, class: cls, element, unlocked: true, assignment: 'combat', isDead: false
}) as Hero;
const synergies = (...classes: string[]) => checkSynergies(classes.map(c => hero(c))).map(s => s.id);

describe('classes evoluídas mantêm os efeitos da classe original', () => {
    it('sinergias de equipe', () => {
        expect(synergies('Warlord', 'Crusader')).toContain('iron_phalanx');
        expect(synergies('Archmage', 'Lich')).toContain('arcane_resonance');
        expect(synergies('Shadowblade', 'Shinobi')).toContain('shadow_strike');
        expect(synergies('Warlord', 'Archmage')).toEqual([]);
        expect(getSynergySuggestions([hero('Warlord')]).join()).toContain('Falange de Ferro');
    });

    it('combos com classe', () => {
        const combos = (cls: string, el: ElementType) => checkActiveCombos([hero(cls, el)]).map(c => c.id);
        expect(combos('Crusader', 'light')).toContain('divine_smite');
        expect(combos('Shadowblade', 'dark')).toContain('void_strike');
        expect(combos('Saint', 'light')).not.toContain('divine_smite');
    });

    it('afinidade do avatar e papel na M.E.G. não mudam ao evoluir', () => {
        for (const { class: base } of INITIAL_HEROES) {
            for (let cls = base; cls; cls = PRESTIGE_CLASSES[cls]) {
                expect(determineAvatarAffinity(cls), cls).toBe(determineAvatarAffinity(base));
                expect(getMegHeroRole(cls), cls).toBe(getMegHeroRole(base));
            }
        }
        expect(determineAvatarAffinity('Warlord')).toBe('solar_crusader');
        expect(getMegHeroRole('Dragon Lord')).toBe('soldier');
    });

    it('o Rogue evoluído mantém os +30% de crítico', () => {
        const damage = (cls: string) => processCombatTurn(
            [{ ...hero(cls), skills: [], stats: { ...INITIAL_HEROES[0].stats, attack: 1000 } }],
            { ...INITIAL_BOSS, stats: { ...INITIAL_BOSS.stats, hp: 1e9, maxHp: 1e9, defense: 0 } },
            1, 0, false, [], 1000
        );
        const random = Math.random;
        Math.random = () => 0.2; // abaixo de 30%: só crita quem tem o bônus
        try {
            expect(damage('Shadowblade').crits).toBeGreaterThan(0);
            expect(damage('Warlord').crits).toBe(0);
        } finally {
            Math.random = random;
        }
    });
});
