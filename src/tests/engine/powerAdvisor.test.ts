import { describe, expect, it } from 'vitest';
import { CLASS_TALENTS } from '../../data/masteryData';
import { PRESTIGE_NODES } from '../../data/prestige.constants';
import { ARSENAL_LINES } from '../../engine/arsenal';
import { CURSED_RELICS_CATALOG } from '../../engine/cursedRelics';
import { INITIAL_TALENTS } from '../../engine/initialData';
import {
    getPowerRecommendations, type PowerAdvisorSnapshot, type PowerDestination, type PowerSourceId
} from '../../engine/powerAdvisor';
import type { Hero } from '../../engine/types';

const DESTINATIONS: PowerDestination[] = [
    'forge', 'runes', 'elemental_resonance', 'void_infusion', 'relic_chamber', 'class_mastery',
    'arsenal', 'synergy_protocols', 'prestige', 'shop'
];
const ALL_OPEN = Object.fromEntries(DESTINATIONS.map(d => [d, true])) as Record<PowerDestination, boolean>;

const warrior = {
    id: 'h1', class: 'Warrior', unlocked: true, assignment: 'combat',
    stats: { attack: 100, magic: 10, hp: 100, maxHp: 100, defense: 10, speed: 10 }
} as unknown as Hero;

const ids = (snapshot: PowerAdvisorSnapshot, limit = 20): PowerSourceId[] =>
    getPowerRecommendations({ unlocked: ALL_OPEN, ...snapshot }, limit).map(r => r.id);
const only = (snapshot: PowerAdvisorSnapshot) => getPowerRecommendations({ unlocked: ALL_OPEN, ...snapshot }, 20)[0];

describe('getPowerRecommendations', () => {
    it('devolve as 3 ações mais fortes, em ordem de prioridade e com destino', () => {
        // Arrange
        const snapshot: PowerAdvisorSnapshot = {
            unlocked: ALL_OPEN,
            heroes: [warrior],
            ownedRelics: ['relic_chalice'],
            industryInventory: { overcharged_ammo: 100 },
            eligibleProtocols: [{ id: 'protocol_tidal_forge', name: 'Forja das Marés' }],
            protocolSlotLimit: 2,
            classMastery: { Warrior: { points: 1, unlockedTalents: [] } },
            souls: 200,
            talents: INITIAL_TALENTS
        };

        // Act
        const result = getPowerRecommendations(snapshot);

        // Assert
        expect(result).toHaveLength(3);
        expect(result.map(r => r.priority)).toEqual(result.map(r => r.priority).sort((a, b) => b - a));
        result.forEach(r => {
            expect(r.title && r.reason && r.estimatedImpactLabel).toBeTruthy();
            expect(DESTINATIONS).toContain(r.targetDestination);
        });
    });

    it('não sugere nada num save inicial', () => {
        // Arrange
        const initial: PowerAdvisorSnapshot = {
            unlocked: { class_mastery: true, shop: true, synergy_protocols: true },
            heroes: [warrior], gold: 0, souls: 0, items: [], runes: [], talents: INITIAL_TALENTS, protocolSlotLimit: 2
        };

        // Act
        const result = getPowerRecommendations(initial);

        // Assert
        expect(result).toEqual([]);
    });

    it('não sugere nada com tudo maximizado, mesmo com recursos sobrando', () => {
        // Arrange
        const maxed: PowerAdvisorSnapshot = {
            gold: 1e12, souls: 1e12, resources: { copper: 1e6, iron: 1e6, mithril: 1e6 },
            heroes: [warrior],
            items: Array.from({ length: 50 }, (_, i) => ({ id: `i${i}`, stat: 'attack' as const, value: 999, sockets: 1, runes: [{ id: `r${i}`, name: 'Runa', stat: 'attack', value: 10, rarity: 'epic' as const }] })),
            ownedRelics: ['relic_chalice', 'relic_hourglass'], equippedRelics: ['relic_chalice', 'relic_hourglass'],
            ownedCursedRelics: Object.values(CURSED_RELICS_CATALOG),
            equippedCursedRelicIds: Object.keys(CURSED_RELICS_CATALOG).slice(0, 2), maxCursedSlots: 2,
            classMastery: { Warrior: { points: 9, unlockedTalents: CLASS_TALENTS.Warrior.map(t => t.id) } },
            arsenal: { enabled: ARSENAL_LINES.map(l => l.id) },
            industryInventory: Object.fromEntries(ARSENAL_LINES.map(l => [l.itemId, 1000])),
            eligibleProtocols: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }, { id: 'c', name: 'C' }],
            activeProtocolIds: ['a', 'b'], protocolSlotLimit: 2,
            prestigeNodes: Object.fromEntries(PRESTIGE_NODES.map(n => [n.id, n.maxLevel])),
            talents: INITIAL_TALENTS.map(t => ({ ...t, level: t.maxLevel }))
        };

        // Act & Assert
        expect(ids(maxed)).toEqual([]);
    });

    it.each([null, undefined, {}, { unlocked: null }, { unlocked: ALL_OPEN }])('aceita retrato vazio: %j', snapshot => {
        // Act & Assert
        expect(getPowerRecommendations(snapshot)).toEqual([]);
    });

    it('ignora NaN, nulos e valores infinitos sem quebrar nem inventar conselho', () => {
        // Arrange
        const broken = {
            gold: NaN, souls: Infinity, lifetimeSouls: -5, resources: { copper: NaN, iron: null, mithril: undefined },
            heroes: [null, undefined, {}, { unlocked: true, assignment: 'combat', stats: null }],
            items: [null, { value: NaN, sockets: NaN, runes: null }], runes: [undefined, { value: NaN }],
            elementalResonance: { fire: NaN }, elementalEssences: { fire: NaN, water: null },
            ownedRelics: [null, ''], equippedRelics: 'x', ownedCursedRelics: [null, {}], maxCursedSlots: NaN,
            classMastery: { Warrior: null, Mage: { points: NaN, unlockedTalents: null } },
            arsenal: { enabled: null }, industryInventory: { overcharged_ammo: NaN }, industryNetPerSecond: null,
            eligibleProtocols: [null, {}], protocolSlotLimit: NaN, prestigeNodes: null,
            talents: [null, { level: NaN, maxLevel: 5, cost: NaN, costScaling: NaN }]
        } as unknown as PowerAdvisorSnapshot;

        // Act & Assert
        expect(ids(broken)).toEqual([]);
    });

    it('esconde toda fonte cuja tela ainda está bloqueada', () => {
        // Arrange
        const rich: PowerAdvisorSnapshot = {
            unlocked: { shop: true }, souls: 1e6, resources: { mithril: 1000 }, talents: INITIAL_TALENTS,
            ownedRelics: ['relic_chalice'], industryInventory: { overcharged_ammo: 100 }, elementalEssences: { fire: 500 }
        };

        // Act
        const result = getPowerRecommendations(rich, 20);

        // Assert
        expect(result.map(r => r.id)).toEqual(['soul_talents']);
    });

    describe('Relíquias', () => {
        it('sugere equipar a que já é do jogador e, sem nenhuma, comprar a que ele pode pagar', () => {
            // Act
            const equip = only({ ownedRelics: ['relic_chalice'], equippedRelics: ['', ''] });
            const buy = only({ gold: 50000 });

            // Assert
            expect(equip).toMatchObject({ title: 'Slot de Relíquia vazio', targetDestination: 'relic_chamber', estimatedImpactLabel: '+25% de Vida' });
            expect(buy.title).toBe('Compre Cálice da Eternidade');
            expect(ids({ gold: 49999 })).toEqual([]);
        });

        it('avisa o risco da Relíquia Amaldiçoada e respeita o limite de slots', () => {
            // Arrange
            const owned = [CURSED_RELICS_CATALOG.chalice_of_eternal_hunger];

            // Act
            const advice = only({ ownedCursedRelics: owned, maxCursedSlots: 2 });

            // Assert
            expect(advice.id).toBe('cursed_relics');
            expect(advice.reason).toContain('Risco:');
            expect(advice.estimatedImpactLabel).toBe('até +200% de dano');
            expect(ids({ ownedCursedRelics: owned, maxCursedSlots: 0 })).toEqual([]);
        });
    });

    it('só sugere linha do Arsenal com estoque para a luta ou produção que a sustente', () => {
        // Act & Assert
        expect(ids({ industryInventory: { overcharged_ammo: 3 } })).toEqual([]);
        expect(only({ industryInventory: { overcharged_ammo: 4 } }).estimatedImpactLabel).toBe('+15% de dano');
        expect(only({ industryInventory: { overcharged_ammo: 1 }, industryNetPerSecond: { overcharged_ammo: 1 } }).reason).toContain('sustenta');
        expect(ids({ industryInventory: { overcharged_ammo: 99 }, arsenal: { enabled: ['ammo'] } })).toEqual([]);
    });

    it('sugere Protocolo só com slot livre, um elegível fora de uso e a troca liberada', () => {
        // Arrange
        const base: PowerAdvisorSnapshot = {
            eligibleProtocols: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }], activeProtocolIds: ['a'], protocolSlotLimit: 2
        };

        // Act & Assert
        expect(only(base)).toMatchObject({ targetDestination: 'synergy_protocols', estimatedImpactLabel: '1 slot livre' });
        expect(only(base).reason).toContain('B já pode');
        expect(ids({ ...base, activeProtocolIds: ['a', 'b'] })).toEqual([]);
        expect(ids({ ...base, protocolSwapLocked: true })).toEqual([]);
    });

    it('sugere a Forja só quando a peça nova supera a Mochila cheia', () => {
        // Arrange
        const bag = (value: number) => Array.from({ length: 50 }, () => ({ stat: 'attack' as const, value }));

        // Act & Assert
        expect(only({ heroes: [warrior], resources: { mithril: 10 } }).targetDestination).toBe('forge');
        expect(ids({ heroes: [warrior], resources: { mithril: 9 } })).toEqual([]);
        expect(ids({ resources: { mithril: 10 }, items: bag(50) })).toEqual([]);
        expect(ids({ resources: { mithril: 10 }, items: bag(5) })).toEqual(['forge']);
    });

    it('sugere engastar com runa e encaixe livre, e criar quando só falta a runa', () => {
        // Arrange
        const items = [{ sockets: 1, runes: [] }];
        const rune = { id: 'r', name: 'Runa', stat: 'attack', value: 50, rarity: 'epic' as const };

        // Act & Assert
        expect(only({ items, runes: [rune] })).toMatchObject({ title: 'Engaste suas Runas', estimatedImpactLabel: '+10% de dano' });
        expect(ids({ items: [], runes: [rune] })).toEqual([]);
        expect(getPowerRecommendations({ unlocked: { runes: true }, items, souls: 50, resources: { mithril: 10 } })[0].title).toBe('Crie uma Runa');
    });

    it('conta quantos níveis de Ressonância as essências pagam', () => {
        // Act
        const advice = only({ elementalEssences: { fire: 25, neutral: 1000 } });

        // Assert
        expect(advice).toMatchObject({ title: 'Suba a Ressonância de Fogo', estimatedImpactLabel: '+5% de dano' });
        expect(ids({ elementalEssences: { fire: 9 } })).toEqual([]);
    });

    it('sugere Maestria só para classes em combate, contando heróis evoluídos', () => {
        // Arrange
        const classMastery = { Warrior: { points: 1, unlockedTalents: [] } };

        // Act & Assert
        expect(only({ classMastery, heroes: [{ ...warrior, class: 'Warlord' } as unknown as Hero] }).targetDestination).toBe('class_mastery');
        expect(ids({ classMastery, heroes: [{ ...warrior, assignment: 'none' } as unknown as Hero] })).toEqual([]);
    });

    it('só oferece nós da Árvore Eterna liberados e que as Almas pagam', () => {
        // Arrange
        const tree = (souls: number, prestigeNodes: Record<string, number> = {}) =>
            getPowerRecommendations({ unlocked: { prestige: true }, souls, prestigeNodes })[0];

        // Act & Assert
        expect(tree(0)).toBeUndefined();
        expect(tree(1)).toMatchObject({ estimatedImpactLabel: '+10% de Ataque', targetDestination: 'prestige' });
        expect(tree(3, { atk_1: 10 }).reason).not.toContain('Alma Feroz');
    });
});
