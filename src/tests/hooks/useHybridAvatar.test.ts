import { createElement, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import {
    AVATAR_SOULS_COST, AVATAR_VOID_MATTER_COST, INITIAL_HYBRID_AVATAR_STATE,
    hydrateHybridAvatarState, useHybridAvatar
} from '../../hooks/useHybridAvatar';
import {
    AVATAR_BONUS_CAP, buildPowerFactors, calculateGlobalModifiers, calculatePowerBreakdown, resolveAvatarModifiers
} from '../../engine/modifiersManager';
import { fuseHybridAvatar } from '../../engine/hybridAvatar';
import { INITIAL_HEROES, INITIAL_PETS } from '../../engine/initialData';
import { getDoctrineEffects } from '../../data/prestige.constants';
import { BreedingModal } from '../../components/modals/BreedingModal';
import type { Hero, Pet } from '../../engine/types';

const hero: Hero = { ...INITIAL_HEROES[0], id: 'h1', name: 'Arthas', class: 'Paladin', level: 100, unlocked: true, assignment: 'combat' };
const chimera: Pet = { ...INITIAL_PETS[0], id: 'c1', name: 'Lobo-Urso', rarity: 'chimera', chimera: true, fusionCount: 2 };
const RELIC = 'relic_chalice';
const selection = { heroId: 'h1', petId: 'c1', relicId: RELIC };

interface Wallet { heroes: Hero[]; pets: Pet[]; ownedRelics: string[]; equippedRelics: string[]; souls: number; voidMatter: number }

/** Hook ligado a estados reais do React, como no useGame. */
const useAltar = (initial: Partial<Wallet>) => {
    const [heroes, setHeroes] = useState(initial.heroes ?? [hero]);
    const [pets, setPets] = useState(initial.pets ?? [chimera]);
    const [ownedRelics, setOwnedRelics] = useState(initial.ownedRelics ?? [RELIC]);
    const [souls, setSouls] = useState(initial.souls ?? AVATAR_SOULS_COST * 3);
    const [voidMatter, setVoidMatter] = useState(initial.voidMatter ?? AVATAR_VOID_MATTER_COST * 3);
    const [addLog] = useState(() => vi.fn());
    const system = useHybridAvatar({
        heroes, pets, ownedRelics, equippedRelics: initial.equippedRelics ?? [], souls, voidMatter,
        setPets, setOwnedRelics, setSouls, setVoidMatter, addLog
    });
    return { system, heroes, setHeroes, pets, ownedRelics, souls, voidMatter };
};
const setup = (initial: Partial<Wallet> = {}) => renderHook(() => useAltar(initial)).result;

const avatarOfTier = (generation: number) => fuseHybridAvatar(
    { ...hero, level: 1 },
    { id: 'c1', name: 'Quimera', stats: chimera.stats, generation },
    { id: RELIC, name: 'Cálice', multiplier: 1.25, rarity: 'ancient', bonusAura: 'Eco' }
);
const modifiers = (extra: object = {}) =>
    calculateGlobalModifiers({ heroes: [], activeSynergies: [], buildings: [], items: [], ...extra });

describe('useHybridAvatar', () => {
    it('funde, cobra o custo, sela pet e relíquia e preserva o herói', () => {
        const result = setup();

        act(() => { result.current.system.fuse(selection); });

        expect(result.current.system.activeAvatar).toMatchObject({ heroId: 'h1', petId: 'c1', relicId: RELIC, tier: 4, affinity: 'solar_crusader' });
        expect(result.current).toMatchObject({
            heroes: [hero], pets: [], ownedRelics: [], souls: AVATAR_SOULS_COST * 2, voidMatter: AVATAR_VOID_MATTER_COST * 2
        });
    });

    it.each<[string, Partial<Wallet>, RegExp]>([
        ['herói de nível baixo', { heroes: [{ ...hero, level: 49 }] }, /nível 50/],
        ['herói bloqueado', { heroes: [{ ...hero, unlocked: false }] }, /herói desbloqueado/],
        ['pet que não é quimera', { pets: [{ ...INITIAL_PETS[0], id: 'c1' }] }, /quimera/],
        ['pet em uso', { pets: [{ ...chimera, assignment: 'industry' }] }, /Indústria/],
        ['relíquia não possuída', { ownedRelics: [] }, /relíquia/],
        ['relíquia equipada', { equippedRelics: [RELIC] }, /Equipada/],
        ['almas insuficientes', { souls: AVATAR_SOULS_COST - 1 }, /Almas/],
        ['matéria do vazio insuficiente', { voidMatter: 0 }, /Matéria do Vazio/]
    ])('recusa sem gastar nada: %s', (_caso, initial, motivo) => {
        const result = setup(initial);
        const { pets, ownedRelics, souls, voidMatter } = result.current;

        act(() => { result.current.system.fuse(selection); });

        expect(result.current.system.evaluate(selection).reason).toMatch(motivo);
        expect(result.current.system.state).toEqual(INITIAL_HYBRID_AVATAR_STATE);
        expect(result.current).toMatchObject({ pets, ownedRelics, souls, voidMatter });
    });

    it('clique duplo no mesmo render não gasta duas vezes', () => {
        const result = setup();

        act(() => {
            result.current.system.fuse(selection);
            result.current.system.fuse(selection);
        });

        expect(result.current.souls).toBe(AVATAR_SOULS_COST * 2);
        expect(result.current.voidMatter).toBe(AVATAR_VOID_MATTER_COST * 2);
    });

    it('fundir, dissolver e fundir no mesmo render não deixa o saldo negativo', () => {
        const result = setup({ souls: AVATAR_SOULS_COST });

        act(() => {
            result.current.system.fuse(selection);
            result.current.system.dissolve();
            result.current.system.fuse(selection);
        });

        expect(result.current.souls).toBe(0);
        expect(result.current.system.state.avatar).toBeNull();
    });

    it('dissolver duas vezes devolve pet e relíquia uma única vez, sem reembolso', () => {
        const result = setup();
        act(() => { result.current.system.fuse(selection); });

        act(() => {
            result.current.system.dissolve();
            result.current.system.dissolve();
        });

        expect(result.current).toMatchObject({ pets: [chimera], ownedRelics: [RELIC], souls: AVATAR_SOULS_COST * 2 });
        expect(result.current.system.state).toEqual(INITIAL_HYBRID_AVATAR_STATE);
    });

    it('suspende o bônus quando o herói sai do combate', () => {
        const result = setup();
        act(() => { result.current.system.fuse(selection); });

        act(() => { result.current.setHeroes([{ ...hero, assignment: 'mine' }]); });

        expect(result.current.system.activeAvatar).toBeNull();
        expect(result.current.system.state.avatar).not.toBeNull();
    });

    it('o estado sobrevive ao JSON do save', () => {
        const first = setup();
        act(() => { first.current.system.fuse(selection); });
        const saved = JSON.parse(JSON.stringify(first.current.system.state));
        const second = setup({ pets: [], ownedRelics: [] });

        act(() => { second.current.system.hydrate(saved); });

        expect(second.current.system.state).toEqual(first.current.system.state);
    });

    it('save antigo ou corrompido volta ao altar vazio', () => {
        const avatar = avatarOfTier(2);
        const invalid = [undefined, null, 'x', [], {}, { avatar: {} }, { avatar: { ...avatar, tier: null } }, { avatar: { ...avatar, affinity: 'x' } }];

        const states = invalid.map(hydrateHybridAvatarState);

        states.forEach(s => expect(s).toEqual(INITIAL_HYBRID_AVATAR_STATE));
        expect(hydrateHybridAvatarState({ avatar, sealedPet: { id: 'outro' } })).toEqual({ avatar, sealedPet: null });
    });
});

describe('Avatar no modifiersManager', () => {
    it('é neutro sem avatar', () => {
        const mods = modifiers();

        expect(mods.combat.avatar).toEqual({ name: null, title: null, tier: 0, attackBonus: 0, defenseBonus: 0, critChanceBonus: 0 });
        expect(mods.activeSynergyIds).not.toContain('avatar_hibrido');
    });

    it('expõe nome e bônus do avatar ativo', () => {
        const activeAvatar = avatarOfTier(2);

        const { avatar } = modifiers({ activeAvatar }).combat;

        expect(avatar).toMatchObject({ name: activeAvatar.name, tier: 2, attackBonus: 0.25, defenseBonus: 0.2, critChanceBonus: 0.1 });
    });

    it('respeita o teto em tiers extremos', () => {
        const { avatar } = modifiers({ activeAvatar: avatarOfTier(500) }).combat;

        expect(avatar).toMatchObject({
            attackBonus: AVATAR_BONUS_CAP.attack, defenseBonus: AVATAR_BONUS_CAP.defense, critChanceBonus: AVATAR_BONUS_CAP.critChance
        });
    });

    it('vira fatia do DPS e as fatias seguem somando 100%', () => {
        const input = {
            heroAttack: 100, gearAttack: 50, synergies: { attackSpeed: 0, critDamage: 0 },
            resonance: { attackSpeed: 0, critDamage: 0, damageMult: 1 }, fusion: modifiers().combat.fusion, doctrine: getDoctrineEffects(null),
            vitality: 1, critChance: 0.1, legacyMult: 1, artifactMult: 1, monumentMult: 1, voidGearMult: 1, moraleMult: 1, divinity: 0
        };
        const sources = { heroes: 80, reactions: 15, pets: 5 };

        const without = calculatePowerBreakdown(sources, buildPowerFactors(input));
        const factors = buildPowerFactors({ ...input, avatar: resolveAvatarModifiers(avatarOfTier(2)) });
        const withAvatar = calculatePowerBreakdown(sources, factors);

        // +25% de ataque e crítico de 10% para 20% com dano crítico em dobro
        expect(factors.find(f => f.id === 'avatar')?.mult).toBeCloseTo(1.25 * 1.2 / 1.1);
        expect(without.shares.some(s => s.id === 'avatar')).toBe(false);
        expect(withAvatar.shares.find(s => s.id === 'avatar')?.share).toBeGreaterThan(0);
        expect(withAvatar.shares.reduce((sum, s) => sum + s.share, 0)).toBeCloseTo(1);
    });
});

describe('Altar Híbrido no BreedingModal', () => {
    const base = { isOpen: true, onClose: vi.fn(), breedPets: vi.fn(), gold: 0 };
    const Altar = () => {
        const { system, pets, souls } = useAltar({});
        return createElement('div', null,
            createElement('output', null, souls),
            createElement(BreedingModal, { ...base, pets, hybridAvatar: system }));
    };

    it('não aparece sem a prop', () => {
        render(createElement(BreedingModal, { ...base, pets: [chimera] }));

        expect(screen.queryByText('✨ Altar Híbrido')).toBeNull();
    });

    it('mostra prévia, exige confirmação para fundir e permite dissolver', () => {
        render(createElement(Altar));
        fireEvent.click(screen.getByText('✨ Altar Híbrido'));
        expect((screen.getByText('Fundir avatar') as HTMLButtonElement).disabled).toBe(true);
        fireEvent.change(screen.getByLabelText(/^Herói/), { target: { value: 'h1' } });
        fireEvent.change(screen.getByLabelText(/^Pet Quimera/), { target: { value: 'c1' } });
        fireEvent.change(screen.getByLabelText(/^Relíquia/), { target: { value: RELIC } });
        expect(screen.getByText('Afinidade: Cruzado Solar Primordial')).toBeTruthy();

        fireEvent.click(screen.getByText('Fundir avatar'));
        expect(document.querySelector('output')?.textContent).toBe(String(AVATAR_SOULS_COST * 3));
        fireEvent.click(screen.getByText('Confirmar fusão'));
        expect(screen.getByText(/Avatar ativo/)).toBeTruthy();

        fireEvent.click(screen.getByText('Dissolver avatar'));
        fireEvent.click(screen.getByText('Confirmar dissolução'));
        expect(screen.getByText('Fundir avatar')).toBeTruthy();
        expect(screen.getByRole('option', { name: /Lobo-Urso/ })).toBeTruthy();
    });
});
