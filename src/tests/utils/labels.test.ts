import { describe, expect, it } from 'vitest';
import { MONSTERS } from '../../engine/bestiary';
import { INITIAL_GALAXY, mergeGalaxy } from '../../engine/galaxy';
import { INITIAL_HEROES } from '../../engine/initialData';
import { renameSavedPets, TAVERN_PETS } from '../../engine/tavern';
import { heroClassLabel, monsterLabel, petBonusLabel, rarityLabel } from '../../utils/labels';

describe('rótulos em português', () => {
    it('traduz na exibição sem trocar a chave que fica no save', () => {
        expect(monsterLabel('Wolf')).toBe('Lobo');
        expect(rarityLabel('legendary')).toBe('Lendário');
        expect(MONSTERS.some(m => m.name === 'Wolf')).toBe(true);
    });

    it('mostra a própria chave quando não há rótulo', () => {
        expect(monsterLabel('Slime')).toBe('Slime');
        expect(rarityLabel(undefined)).toBe('');
    });

    it('mantém o bônus do pet legível para o combate e traduz na tela', () => {
        expect(TAVERN_PETS.filter(p => p.bonus.includes('Attack'))).toHaveLength(2);
        expect(TAVERN_PETS.some(p => /Life Steal/.test(p.bonus))).toBe(true);
        for (const pet of TAVERN_PETS) expect(petBonusLabel(pet.bonus)).not.toMatch(/Attack|Speed|Damage|Steal|Crit Chance|Regen|Magic|Find|Defense|Evasion|HP/);
        expect(petBonusLabel('Fusion Power: +20% Stats')).toBe('Poder da fusão: +20% de atributos');
        expect(petBonusLabel('+Ouro')).toBe('+Ouro');
    });

    it('renomeia os pets de um save antigo para não duplicar o repetido', () => {
        const current = TAVERN_PETS.find(p => p.id === 'p4')!;
        expect(renameSavedPets([{ ...current, name: 'Bat', level: 7 }])).toEqual([{ ...current, level: 7 }]);
        expect(renameSavedPets([{ ...current, name: 'Meu Bicho' }])[0].name).toBe('Meu Bicho');
    });

    it('cobre todas as classes de herói', () => {
        for (const hero of INITIAL_HEROES) expect(heroClassLabel(hero.class)).toBe(hero.name);
    });

    it('atualiza nome e descrição dos setores de um save antigo e mantém a conquista', () => {
        const old = { ...INITIAL_GALAXY[1], name: 'Asteroid Belt Alpha', description: 'Rich in minerals.', isOwned: true };
        const sector = mergeGalaxy([old]).find(s => s.id === old.id);
        expect(sector).toMatchObject({ name: INITIAL_GALAXY[1].name, isOwned: true });
    });
});
