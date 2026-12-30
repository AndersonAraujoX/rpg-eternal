import { describe, it, expect } from 'vitest';
import {
    BASE_PROTOCOL_SLOTS,
    EXPEDITION_REDUCTION_CAP,
    GLOBAL_SYNERGY_DEFINITIONS,
    MAX_PROTOCOL_SLOTS,
    aggregateProtocolEffects,
    checkGlobalSynergies,
    getProtocolSlotLimit,
    hydrateEquippedProtocols,
    resolveActiveProtocols,
    toggleSynergyProtocolSlot,
    type GlobalSynergyCheckState
} from '../../engine/globalSynergies';


describe('Global Synergies Verification Logic', () => {
    const defaultState = (): GlobalSynergyCheckState => ({
        activeSynergies: [],
        unlockedFeatures: {},
        heroes: [],
        backroomsExplorers: [],
        buildings: [],
        riftsActive: false
    });

    it('1. should activate Ignição Laboratorial when reaction_burn is active and alchemy_lab is unlocked', () => {
        const state = defaultState();
        state.activeSynergies = [{ id: 'reaction_burn', name: 'Inferno', description: '', icon: '', isActive: true, type: 'burn', value: 0.05 }];
        state.unlockedFeatures['alchemy_lab'] = true;

        const active = checkGlobalSynergies(state);
        expect(active).toHaveLength(1);
        expect(active[0].id).toBe('global_synergy_ignition');
    });

    it('1. should NOT activate Ignição Laboratorial if alchemy_lab is locked', () => {
        const state = defaultState();
        state.activeSynergies = [{ id: 'reaction_burn', name: 'Inferno', description: '', icon: '', isActive: true, type: 'burn', value: 0.05 }];
        state.unlockedFeatures['alchemy_lab'] = false;

        const active = checkGlobalSynergies(state);
        expect(active).toHaveLength(0);
    });

    it('2. should activate Exploradores Ocultos when backrooms_manager is unlocked, explorers are exploring, and a Dark hero is unlocked', () => {
        const state = defaultState();
        state.unlockedFeatures['backrooms_manager'] = true;
        state.backroomsExplorers = [
            {
                id: 'exp1',
                name: 'Scout',
                classType: 'scout',
                emoji: '',
                hp: 100,
                maxHp: 100,
                sanity: 100,
                maxSanity: 100,
                status: 'exploring',
                assignedLevel: 'lvl1',
                equipment: { flashlight: 0, suit: 0, tracker: 0 }
            }
        ];
        state.heroes = [
            {
                id: 'h1',
                name: 'Dark Assassin',
                class: 'Assassin',
                emoji: '',
                unlocked: true,
                isDead: false,
                element: 'dark',
                assignment: 'none',
                insanity: 0,
                level: 1,
                xp: 0,
                maxXp: 100,
                fatigue: 0,
                maxFatigue: 100,
                statPoints: 0,
                stats: { hp: 100, maxHp: 100, mp: 0, maxMp: 0, attack: 10, defense: 5, speed: 10, magic: 0 },
                skills: []
            }
        ];

        const active = checkGlobalSynergies(state);
        expect(active).toHaveLength(1);
        expect(active[0].id).toBe('global_synergy_explorers');
    });

    it('2. should NOT activate Exploradores Ocultos if no explorers are exploring', () => {
        const state = defaultState();
        state.unlockedFeatures['backrooms_manager'] = true;
        state.backroomsExplorers = [
            {
                id: 'exp1',
                name: 'Scout',
                classType: 'scout',
                emoji: '',
                hp: 100,
                maxHp: 100,
                sanity: 100,
                maxSanity: 100,
                status: 'idle',
                assignedLevel: null,
                equipment: { flashlight: 0, suit: 0, tracker: 0 }
            }
        ];
        state.heroes = [
            {
                id: 'h1',
                name: 'Dark Assassin',
                class: 'Assassin',
                emoji: '',
                unlocked: true,
                isDead: false,
                element: 'dark',
                assignment: 'none',
                insanity: 0,
                level: 1,
                xp: 0,
                maxXp: 100,
                fatigue: 0,
                maxFatigue: 100,
                statPoints: 0,
                stats: { hp: 100, maxHp: 100, mp: 0, maxMp: 0, attack: 10, defense: 5, speed: 10, magic: 0 },
                skills: []
            }
        ];

        const active = checkGlobalSynergies(state);
        expect(active).toHaveLength(0);
    });

    it('3. should activate Linha de Montagem Mecânica when starlight and town features are unlocked and industry level > 0', () => {
        const state = defaultState();
        state.unlockedFeatures['starlight'] = true;
        state.unlockedFeatures['town'] = true;
        state.buildings = [
            {
                id: 'industry',
                name: 'Industry',
                description: '',
                level: 1,
                maxLevel: 10,
                cost: 1000,
                costScaling: 1.5,
                bonus: '',
                effectValue: 0.15,
                currency: 'gold',
                emoji: '',
                width: 2,
                height: 2
            }
        ];

        const active = checkGlobalSynergies(state);
        expect(active).toHaveLength(1);
        expect(active[0].id).toBe('global_synergy_assembly');
    });

    it('4. should activate Mapeamento Estelar when rifts are active and outer_space is unlocked', () => {
        const state = defaultState();
        state.riftsActive = true;
        state.unlockedFeatures['outer_space'] = true;

        const active = checkGlobalSynergies(state);
        expect(active).toHaveLength(1);
        expect(active[0].id).toBe('global_synergy_mapping');
    });

    it('5. defines 14 Synergy Protocols with impact badges and modifiers', () => {
        // Arrange & Act
        const count = GLOBAL_SYNERGY_DEFINITIONS.length;
        const allHaveBadges = GLOBAL_SYNERGY_DEFINITIONS.every(d => d.impactBadges.length > 0);
        const allHaveModifiers = GLOBAL_SYNERGY_DEFINITIONS.every(d => Object.keys(d.modifiers).length > 0);

        // Assert
        expect(count).toBe(14);
        expect(allHaveBadges).toBe(true);
        expect(allHaveModifiers).toBe(true);
    });

    it('6. activates new cross-system protocols (Banquete Bélico, Contenção Industrial, Frota Fantasma, Alquimia Abissal, Fornalha Rúnica, Cartel Dourado, Ressonância do Vazio)', () => {
        // Arrange
        const state = defaultState();
        state.heroes = [{
            id: 'h1', name: 'Guerreiro', class: 'Warrior', emoji: '⚔️', unlocked: true, isDead: false,
            element: 'fire', assignment: 'combat', insanity: 0, level: 10, xp: 0, maxXp: 100,
            statPoints: 0, stats: { hp: 100, maxHp: 100, mp: 10, maxMp: 10, attack: 20, defense: 10, speed: 10, magic: 5 },
            skills: []
        }];
        state.activeDishCount = 1;
        state.voidAscensions = 1;
        state.arenaUnlocked = true;
        state.equippedRelicsCount = 2;
        state.riftsActive = true;
        state.unlockedFeatures = {
            backrooms_manager: true,
            outer_space: true,
            alchemy_lab: true,
            forge_workshop: true,
            fishing_dock: true,
            mystic_garden: true,
            elemental_resonance: true,
        };
        state.buildings = [
            { id: 'industry', level: 1 } as never,
            { id: 'expedition_post', level: 1 } as never,
            { id: 'rune_sanctuary', level: 1 } as never,
            { id: 'market_hall', level: 1 } as never,
            { id: 'guild_hall', level: 1 } as never,
        ];

        // Act
        const ids = checkGlobalSynergies(state).map(s => s.id);

        // Assert
        expect(ids).toContain('protocol_war_banquet');
        expect(ids).toContain('protocol_industrial_containment');
        expect(ids).toContain('protocol_ghost_fleet');
        expect(ids).toContain('protocol_abyssal_alchemy');
        expect(ids).toContain('protocol_runic_smelter');
        expect(ids).toContain('protocol_gilded_cartel');
        expect(ids).toContain('protocol_botanical_remedy');
        expect(ids).toContain('protocol_void_resonance');
        expect(ids).toContain('protocol_relic_vanguard');
        expect(ids).toContain('protocol_tidal_forge');
    });

    it('7. calculates slot limit accurately (2 early, 3 at floor 100 / ascension / galaxy)', () => {
        // Arrange & Act & Assert
        expect(getProtocolSlotLimit(null)).toBe(BASE_PROTOCOL_SLOTS);
        expect(getProtocolSlotLimit({ highestFloor: 50, voidAscensions: 0, outerSpaceUnlocked: false })).toBe(BASE_PROTOCOL_SLOTS);
        expect(getProtocolSlotLimit({ highestFloor: 100 })).toBe(MAX_PROTOCOL_SLOTS);
        expect(getProtocolSlotLimit({ voidAscensions: 1 })).toBe(MAX_PROTOCOL_SLOTS);
        expect(getProtocolSlotLimit({ outerSpaceUnlocked: true })).toBe(MAX_PROTOCOL_SLOTS);
    });

    it('8. sanitizes saved protocol ids in hydrateEquippedProtocols', () => {
        // Arrange
        const dirty = ['protocol_war_banquet', 'invalid_id', 'protocol_war_banquet', 'protocol_ghost_fleet', 'protocol_tidal_forge', 'protocol_gilded_cartel'];

        // Act & Assert
        expect(hydrateEquippedProtocols(null)).toEqual([]);
        expect(hydrateEquippedProtocols(dirty, 2)).toEqual(['protocol_war_banquet', 'protocol_ghost_fleet']);
        expect(hydrateEquippedProtocols(dirty, 3)).toEqual(['protocol_war_banquet', 'protocol_ghost_fleet', 'protocol_tidal_forge']);
    });

    it('9. enforces eligibility, slot cap, unequip, and combat lock in toggleSynergyProtocolSlot', () => {
        // Arrange
        const eligible = ['protocol_war_banquet', 'protocol_ghost_fleet', 'protocol_tidal_forge'] as const;

        // Act: equip
        const equipped = toggleSynergyProtocolSlot(['protocol_war_banquet'], 'protocol_ghost_fleet', eligible, 2, false);
        // Act: hit limit
        const full = toggleSynergyProtocolSlot(['protocol_war_banquet', 'protocol_ghost_fleet'], 'protocol_tidal_forge', eligible, 2, false);
        // Act: unequip
        const unequipped = toggleSynergyProtocolSlot(['protocol_war_banquet', 'protocol_ghost_fleet'], 'protocol_war_banquet', eligible, 2, false);
        // Act: ineligible
        const ineligible = toggleSynergyProtocolSlot([], 'protocol_void_resonance', eligible, 2, false);
        // Act: locked in special combat
        const locked = toggleSynergyProtocolSlot(['protocol_war_banquet'], 'protocol_ghost_fleet', eligible, 2, true);

        // Assert
        expect(equipped).toEqual({ nextEquipped: ['protocol_war_banquet', 'protocol_ghost_fleet'], changed: true });
        expect(full.changed).toBe(false);
        expect(full.error).toMatch(/Limite de 2 slots/i);
        expect(unequipped).toEqual({ nextEquipped: ['protocol_ghost_fleet'], changed: true });
        expect(ineligible.changed).toBe(false);
        expect(ineligible.error).toMatch(/elegível/i);
        expect(locked.changed).toBe(false);
        expect(locked.error).toMatch(/combate especial/i);
    });

    it('10. resolves active protocols with fallback and aggregates capped numeric effects', () => {
        // Arrange
        const p1 = { ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'protocol_war_banquet')!, isActive: true };
        const p2 = { ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'protocol_ghost_fleet')!, isActive: true };
        const p3 = { ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'protocol_botanical_remedy')!, isActive: true };
        const p4 = { ...GLOBAL_SYNERGY_DEFINITIONS.find(d => d.id === 'global_synergy_explorers')!, isActive: true };

        // Act
        const fallback = resolveActiveProtocols([p1, p2, p3], [], 2);
        const explicit = resolveActiveProtocols([p1, p2, p3], ['protocol_botanical_remedy'], 2);
        const effects = aggregateProtocolEffects([p2, p3, p4]);
        const emptyEffects = aggregateProtocolEffects(null);

        // Assert
        expect(fallback.map(p => p.id)).toEqual(['protocol_war_banquet', 'protocol_ghost_fleet']);
        expect(explicit.map(p => p.id)).toEqual(['protocol_botanical_remedy']);
        expect(effects.expeditionTimeReduction).toBe(EXPEDITION_REDUCTION_CAP);
        expect(effects.summaryBadges).toContain('-50% Expedição');
        expect(effects.summaryBadges).toContain('+15% Sucata');
        expect(emptyEffects.summaryBadges).toEqual([]);
        expect(emptyEffects.dpsBonus).toBe(0);
    });
});
