import { describe, it, expect } from 'vitest';
import {
    ERA_FISH_PER_MINUTE, boostGrowth, createOfficesState, getAssignBlock, getFishPerMinute, getOfficeEfficiency,
    getBoostedTravelBonus, getGardenBonus, getOfficeBoosts, getOfferingsPerMinute, getOresPerMinute, getPotionsPerMinute, getSellBonus, getTravelBonus, hydrateOffices, isIdealFor, isSellersMarket, pickExpeditionTeam, pickNeededSeed,
    pickCurse, pickOffering, pickPatient, pickPurchase, refreshPost, shouldBrewOfficePotion, tendGarden
} from '../../engine/offices';
import { INITIAL_GARDEN, tickGarden } from '../../engine/garden';
import { INITIAL_HEROES } from '../../engine/initialData';
import { POTIONS, type Hero } from '../../engine/types';

const hero = (cls: string, over: Partial<Hero> = {}): Hero =>
    ({ ...INITIAL_HEROES.find(h => h.class === cls)!, unlocked: true, assignment: 'office', ...over });

describe('eficiência nos Ofícios', () => {
    it('a classe ideal rende o dobro e o nível ajuda', () => {
        expect(getOfficeEfficiency(hero('Fisherman'), 'fishing')).toBe(2);
        expect(getOfficeEfficiency(hero('Warrior'), 'fishing')).toBe(1);
        expect(getOfficeEfficiency(hero('Fisherman', { level: 51 }), 'fishing')).toBe(3);
    });

    it('evoluir não tira o ofício nem piora o rendimento', () => {
        const evolved = { class: 'Leviathan' as Hero['class'], level: 1 };
        expect(isIdealFor('Leviathan', 'fishing')).toBe(true);
        expect(getOfficeEfficiency(evolved, 'fishing')).toBeGreaterThanOrEqual(getOfficeEfficiency(hero('Fisherman', { level: 50 }), 'fishing'));
    });

    it('sem herói, só a Era Industrial pesca, e mais devagar', () => {
        expect(getFishPerMinute(null, false)).toBe(0);
        expect(getFishPerMinute(null, true)).toBe(ERA_FISH_PER_MINUTE);
        expect(getFishPerMinute(hero('Warrior'), true)).toBeGreaterThan(ERA_FISH_PER_MINUTE);
    });
});

describe('postos', () => {
    it('recusa o último combatente, quem está em expedição e o preso pelo Abismo', () => {
        const solo = hero('Warrior', { assignment: 'combat' });
        const other = hero('Mage', { assignment: 'combat' });
        expect(getAssignBlock(solo, [solo])).toMatch(/último/);
        expect(getAssignBlock(solo, [solo, other])).toBeNull();
        expect(getAssignBlock({ ...solo, curses: ['abyss'] }, [solo, other])).toMatch(/Abismo/);
        expect(getAssignBlock(hero('Druid', { assignment: 'expedition' }), [solo])).toMatch(/expedição/);
    });

    it('o reserva assume quando o titular cansa, e o titular volta descansado', () => {
        const a = hero('Fisherman', { fatigue: 95 });
        const b = hero('Pirate');
        const post = { ...createOfficesState().fishing, slots: [a.id, b.id] };
        const tired = refreshPost(post, [a, b]);
        expect(tired.worker?.id).toBe(b.id);
        expect(refreshPost(tired.post, [{ ...a, fatigue: 50 }, b]).worker?.id).toBe(b.id);
        expect(refreshPost(tired.post, [{ ...a, fatigue: 20 }, b]).worker?.id).toBe(a.id);
    });

    it('quem volta ao combate libera a vaga', () => {
        const a = hero('Fisherman', { assignment: 'combat' });
        expect(refreshPost({ ...createOfficesState().fishing, slots: [a.id, null] }, [a]).post.slots).toEqual([null, null]);
    });

    it('recupera saves estranhos sem repetir herói', () => {
        expect(hydrateOffices(null)).toEqual(createOfficesState());
        const s = hydrateOffices({ fishing: { slots: ['h1', 'h1'], progress: NaN, produced: -3 }, garden: { slots: ['h1', 'h2', 'h3'] } });
        expect(s.fishing).toMatchObject({ slots: ['h1', null], progress: 0, produced: 0 });
        expect(s.garden.slots).toEqual([null, 'h2']);
    });
});

describe('jardineiro', () => {
    it('planta a erva em falta e distribui os canteiros', () => {
        expect(pickNeededSeed({ spirit_lotus: 50, star_leaf: 50, fireweed: 0 }, INITIAL_GARDEN, 1e6)).toBe('fireweed');
        let plots = INITIAL_GARDEN;
        for (let i = 0; i < 3; i++) plots = tendGarden(plots, {}, 1e6).plots;
        expect(new Set(plots.slice(0, 3).map(p => p.seed)).size).toBe(3);
    });

    it('não gasta mais de 20% do ouro', () => {
        expect(tendGarden(INITIAL_GARDEN, {}, 499).goldSpent).toBe(0);
        expect(tendGarden(INITIAL_GARDEN, {}, 500).goldSpent).toBe(100);
    });

    it('acelera o crescimento e colhe quando fica maduro', () => {
        const start = 1_000_000;
        const planted = INITIAL_GARDEN.map((p, i) => i === 0 ? { ...p, seed: 'moonleaf' as const, plantedAt: start } : p);
        const boosted = tickGarden(boostGrowth(planted, 10, 1), start + 10_000);
        expect(boosted[0].growth).toBeCloseTo(2 * tickGarden(planted, start + 10_000)[0].growth, 5);
        const res = tendGarden([{ ...planted[0], growth: 100 }], {}, 0);
        expect(res).toMatchObject({ herbId: 'spirit_lotus' });
        expect(res.herbs).toBeGreaterThan(0);
        expect(res.plots[0].seed).toBeNull();
    });
});

describe('Mestre de Expedições', () => {
    it('leva até 3 heróis livres, os de menor nível, e não mexe em mais ninguém', () => {
        const free = [40, 5, 20, 10].map((level, i) => hero('Warrior', { id: `f${i}`, level, assignment: 'none' }));
        const busy = [
            hero('Mage', { id: 'a', assignment: 'combat' }), hero('Mage', { id: 'b', assignment: 'office' }),
            hero('Mage', { id: 'c', assignment: 'none', isDead: true }), hero('Mage', { id: 'd', assignment: 'none', unlocked: false })
        ];
        expect(pickExpeditionTeam([...busy, ...free])).toEqual(['f1', 'f3', 'f2']);
    });

    it('encurta a viagem até o limite de 30%', () => {
        expect(getTravelBonus(null)).toBe(0);
        expect(getTravelBonus(hero('Ranger', { level: 1 }))).toBeCloseTo(0.1);
        expect(getTravelBonus(hero('Ranger', { level: 9999 }))).toBeLessThanOrEqual(0.3);
    });
});

describe('Mercador', () => {
    const item = (over = {}) => ({
        id: 'void_potion_2', name: '', description: '', cost: 50000, currency: 'gold' as const, stock: 1, type: 'potion' as const, emoji: '', ...over
    });
    const wallet = { gold: 250000, divinity: 0, voidMatter: 0 };

    it('só vende na alta, e mais caro', () => {
        expect((['boom', 'bull', 'monopoly'] as const).every(isSellersMarket)).toBe(true);
        expect((['neutral', 'bear', 'crash', 'volatile'] as const).some(isSellersMarket)).toBe(false);
        expect(getSellBonus(hero('Rogue', { level: 1 }))).toBeCloseTo(0.2);
    });

    it('compra só o que está na lista e custa até 20% da moeda', () => {
        expect(pickPurchase([item()], ['void_potion'], wallet)?.id).toBe('void_potion_2');
        expect(pickPurchase([item()], [], wallet)).toBeNull();
        expect(pickPurchase([item()], ['void_potion'], { ...wallet, gold: 249999 })).toBeNull();
        expect(pickPurchase([item({ stock: 0 })], ['void_potion'], wallet)).toBeNull();
    });
});

describe('escolhas salvas', () => {
    it('ignora expedição e itens que não existem e aceita save da etapa anterior', () => {
        expect(hydrateOffices({ settings: { expeditionId: 'exp_cave', wishlist: ['mystery_egg', 'x'] } }).settings)
            .toMatchObject({ expeditionId: 'exp_cave', wishlist: ['mystery_egg'] });
        expect(hydrateOffices({ settings: { expeditionId: 'x', wishlist: 3 } }).settings).toEqual(createOfficesState().settings);
        expect(hydrateOffices({ fishing: { slots: ['h25', null] } }).market.slots).toEqual([null, null]);
    });
});

describe('bônus entre os ofícios', () => {
    const base = { heroes: [] as Hero[], monuments: [null, null, null], patronDeity: null, deityLevel: 1, guardian: null };

    it('cada deus ajuda o seu ofício, até 50%', () => {
        expect(getOfficeBoosts(base).fishing).toEqual({ mult: 1, sources: [] });
        const gaya = getOfficeBoosts({ ...base, patronDeity: 'gaya', deityLevel: 2 });
        expect(gaya.fishing).toEqual({ mult: 1.2, sources: ['Gaya +20%'] });
        expect(gaya.garden.mult).toBe(1); // já acelerado pelo jogo
        expect(gaya.market.mult).toBe(1);
        expect(getOfficeBoosts({ ...base, patronDeity: 'aurelius', deityLevel: 999 }).market.mult).toBe(1.5);
        expect(getOfficeBoosts({ ...base, patronDeity: 'tenebris' }).expeditions.mult).toBeCloseTo(1.15);
    });

    it('a estátua de um herói desperto ajuda só o ofício dele, mesmo evoluído', () => {
        const statue = hero('Fisherman', { id: 's', class: 'Leviathan' as Hero['class'], isAwakened: true });
        const on = getOfficeBoosts({ ...base, heroes: [statue], monuments: ['s', null, null] });
        expect(on.fishing.mult).toBe(1.25);
        expect(on.garden.mult).toBe(1);
        const asleep = getOfficeBoosts({ ...base, heroes: [{ ...statue, isAwakened: false }], monuments: ['s', null, null] });
        expect(asleep.fishing.mult).toBe(1);
    });

    it('o guardião ajuda todos menos o próprio posto', () => {
        const boosts = getOfficeBoosts({ ...base, guardian: hero('Sage', { level: 1 }) });
        expect(boosts.pantheon.mult).toBe(1);
        (['fishing', 'garden', 'expeditions', 'market', 'altar', 'sanctuary'] as const).forEach(o => expect(boosts[o].mult).toBeCloseTo(1.2));
    });

    it('a viagem nunca encurta mais que a metade', () => {
        expect(getBoostedTravelBonus(hero('Ranger', { level: 9999 }), 10)).toBe(0.5);
    });
});

describe('Altar e Santuário', () => {
    it('a oferenda nunca invade a reserva', () => {
        const offerings = { souls: { enabled: true, reserve: 1000 }, divinity: { enabled: false, reserve: 0 } };
        expect(pickOffering(offerings, { souls: 6000, divinity: 9999 })).toBe('souls');
        expect(pickOffering(offerings, { souls: 5999, divinity: 9999 })).toBeNull();
        expect(getOfferingsPerMinute(null)).toBe(0);
    });

    it('atende o mais abalado e só remove maldição marcada que cabe no ouro', () => {
        const a = hero('Mage', { id: 'a', insanity: 10, curses: ['blood'] });
        const b = hero('Mage', { id: 'b', insanity: 60, curses: ['abyss'] });
        expect(pickPatient([a, b])?.id).toBe('b');
        expect(pickPatient([hero('Mage', { insanity: 0 })])).toBeNull();
        expect(pickCurse([a, b], ['abyss'], 250000)).toEqual({ heroId: 'b', curse: 'abyss' });
        expect(pickCurse([a, b], ['abyss'], 249999)).toBeNull();
        expect(pickCurse([a, b], [], 1e9)).toBeNull();
    });

    it('as escolhas sobrevivem ao save e valores ruins viram o padrão', () => {
        const { settings } = hydrateOffices({ settings: {
            forgeOre: 'mithril', alchemyPotionId: 'pot_sedative',
            cureCurses: ['blood', 'x'], offerings: { souls: { enabled: true, reserve: 7000 }, divinity: { enabled: 'sim', reserve: -5 } }
        } });
        expect(settings.forgeOre).toBe('mithril');
        expect(settings.alchemyPotionId).toBe('pot_sedative');
        expect(settings.cureCurses).toEqual(['blood']);
        expect(settings.offerings).toEqual({ souls: { enabled: true, reserve: 7000 }, divinity: { enabled: false, reserve: 0 } });

        const invalid = hydrateOffices({ settings: { forgeOre: 'gold', alchemyPotionId: 'inexistente' } }).settings;
        expect(invalid.forgeOre).toBe('copper');
        expect(invalid.alchemyPotionId).toBe('pot_str');
    });
});

describe('Forja e Alquimia nos Ofícios (AAA)', () => {
    it('calcula minérios por minuto priorizando Ferreiro/Minerador e 0 sem herói', () => {
        // Arrange
        const smith = hero('Blacksmith', { level: 1 });
        const warrior = hero('Warrior', { level: 1 });

        // Act & Assert
        expect(getOresPerMinute(null, 'copper')).toBe(0);
        expect(getOresPerMinute(null, 'copper', true)).toBe(2);
        expect(getOresPerMinute(null, 'iron', true)).toBe(1);
        expect(getOresPerMinute(null, 'mithril', true)).toBe(0.25);
        expect(getGardenBonus(null)).toBe(0);
        expect(getGardenBonus(null, true)).toBe(0.25);
        expect(getOresPerMinute(smith, 'copper')).toBe(8);
        expect(getOresPerMinute(warrior, 'copper')).toBe(4);
        expect(getOresPerMinute(smith, 'iron')).toBe(4);
        expect(getOresPerMinute(smith, 'mithril')).toBe(1);
    });

    it('calcula poções por minuto priorizando Alquimista/Sábio e 0 sem herói', () => {
        // Arrange
        const alchemist = hero('Alchemist', { level: 1 });
        const warrior = hero('Warrior', { level: 1 });

        // Act & Assert
        expect(getPotionsPerMinute(null)).toBe(0);
        expect(getPotionsPerMinute(alchemist)).toBe(0.5);
        expect(getPotionsPerMinute(warrior)).toBe(0.25);
    });

    it('decide corretamente quando preparar poções de buff, cura e sedativo', () => {
        // Arrange
        const now = 1_000_000;
        const strPotion = POTIONS.find(p => p.id === 'pot_str')!;
        const healPotion = POTIONS.find(p => p.id === 'pot_heal')!;
        const sedative = POTIONS.find(p => p.id === 'pot_sedative')!;
        const rich = { herbs: 50, fish: 10, mithril: 5 };
        const poor = { herbs: 1, fish: 0 };
        const base = hero('Warrior', { assignment: 'combat' });
        const hurt = { ...base, stats: { ...base.stats, hp: 10 } };
        const healthy = { ...base, stats: { ...base.stats, hp: base.stats.maxHp } };

        // Act & Assert
        expect(shouldBrewOfficePotion(strPotion, poor, [], [healthy], now)).toBe(false);
        expect(shouldBrewOfficePotion(strPotion, rich, [], [healthy], now)).toBe(true);
        expect(shouldBrewOfficePotion(strPotion, rich, [{ id: 'pot_str', endTime: now + 5000 }], [healthy], now)).toBe(false);
        expect(shouldBrewOfficePotion(strPotion, rich, [{ id: 'pot_str', endTime: now - 1 }], [healthy], now)).toBe(true);
        expect(shouldBrewOfficePotion(healPotion, rich, [], [healthy], now)).toBe(false);
        expect(shouldBrewOfficePotion(healPotion, rich, [], [hurt], now)).toBe(true);
        expect(shouldBrewOfficePotion(sedative, rich, [], [healthy], now)).toBe(true);
    });
});
