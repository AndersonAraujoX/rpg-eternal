import { describe, it, expect } from 'vitest';
import { countAffordableTalents, mergeEvolvedMastery } from '../../engine/classMastery';
import { getMasteryBonuses } from '../../engine/permanentBonuses';
import { getGuildClassMult } from '../../engine/guild';
import { CLASS_TALENTS } from '../../data/masteryData';
import { PRESTIGE_CLASSES, getBaseClass, isMagicClass } from '../../engine/classes';
import { INITIAL_CLASS_MASTERY, INITIAL_HEROES } from '../../engine/initialData';
import type { ClassMastery, HeroClass } from '../../engine/types';

const m = (level: number, xp: number, maxXp: number, points = 0, unlockedTalents: string[] = []): ClassMastery =>
    ({ level, xp, maxXp, points, unlockedTalents });

describe('Maestria de classes evoluídas', () => {
    it('talentos da classe original valem depois de evoluir', () => {
        const mastery = { Warrior: m(3, 0, 225, 0, ['war_counter', 'war_hp']), Mage: m(2, 0, 150, 0, ['mag_power']) };
        expect(getMasteryBonuses('Warlord', mastery)).toEqual({ attack: 0.1, magic: 0, maxHp: 0.2, defense: 0 });
        expect(getMasteryBonuses('Archmage', mastery)).toEqual(getMasteryBonuses('Mage', mastery));
    });

    it('soma o progresso salvo sem perder XP, pontos nem talentos', () => {
        // Warrior: 100 + 20; Warlord: 100 + 150 + 30 → 400 = 100 + 150 + 150 restantes
        const merged = mergeEvolvedMastery({ Warrior: m(2, 20, 150, 0, ['war_hp']), Warlord: m(3, 30, 225, 2) });
        expect(merged).toEqual({ Warrior: m(3, 150, 225, 2, ['war_hp']) });
    });

    it('junta as duas evoluções do Rogue e classes sem registro original', () => {
        const merged = mergeEvolvedMastery({ Rogue: m(1, 10, 100), Assassin: m(1, 20, 100), Shadowblade: m(1, 30, 100), Jarl: m(2, 5, 150, 1) });
        expect(merged).toEqual({ Rogue: m(1, 60, 100), Viking: m(2, 5, 150, 1) });
    });

    it('não muda quem já está certo e aguenta save estragado', () => {
        expect(mergeEvolvedMastery(INITIAL_CLASS_MASTERY)).toBe(INITIAL_CLASS_MASTERY);
        const broken = mergeEvolvedMastery({ Warlord: { level: NaN, xp: Infinity } as ClassMastery });
        expect(broken).toEqual({ Warrior: m(1, 0, 100) });
    });
});

describe('aviso de talentos', () => {
    it('conta só o que os pontos pagam', () => {
        expect(countAffordableTalents(INITIAL_CLASS_MASTERY)).toBe(0);
        expect(countAffordableTalents({ Warrior: m(6, 0, 100, 5), Mage: m(2, 0, 150, 1), Viking: m(3, 0, 225, 2) })).toBe(6);
        expect(countAffordableTalents({ Warrior: m(6, 0, 100, 2, ['war_hp', 'war_counter']) })).toBe(0);
    });
});

describe('talentos por classe', () => {
    const all = Object.values(CLASS_TALENTS).flat();

    it('toda classe do jogo tem talentos, e algum deles aumenta o dano', () => {
        for (const { class: cls } of INITIAL_HEROES) {
            const talents = CLASS_TALENTS[getBaseClass(cls)];
            expect(talents, cls).toHaveLength(3);
            expect(talents.some(t => t.bonus[isMagicClass(cls) ? 'magic' : 'attack']), cls).toBe(true);
        }
    });

    it('ids não se repetem e só usam atributos que o jogo aplica', () => {
        expect(new Set(all.map(t => t.id)).size).toBe(all.length);
        for (const t of all) {
            const cls = Object.keys(CLASS_TALENTS).find(c => CLASS_TALENTS[c].includes(t))!;
            expect(getMasteryBonuses(cls, { [cls]: { unlockedTalents: [t.id] } }), t.id).toMatchObject(t.bonus);
        }
    });

    it('a descrição diz o efeito', () => {
        expect(all.find(t => t.id === 'pal_master')!.description).toBe('Muralha que também avança: +10% de Ataque e +20% de Defesa.');
    });
});

describe('técnicas da guilda', () => {
    it('Archmage recebe o bônus mágico e Warlord o físico', () => {
        const guild = { techniques: { zhauw_focus: 2 } };
        expect(getGuildClassMult(guild, 'Archmage' as HeroClass)).toBeCloseTo(1.1);
        expect(getGuildClassMult(guild, 'Warlord' as HeroClass)).toBe(1);
    });

    it('todo herói mantém o tipo de bônus ao evoluir', () => {
        for (const techniques of [{ xang_fist: 1 }, { zhauw_focus: 1 }]) {
            for (const { class: base } of INITIAL_HEROES) {
                for (let cls: string = base; cls; cls = PRESTIGE_CLASSES[cls]) {
                    expect(getGuildClassMult({ techniques } as never, cls as HeroClass), cls)
                        .toBe(getGuildClassMult({ techniques } as never, base));
                }
            }
        }
    });
});
