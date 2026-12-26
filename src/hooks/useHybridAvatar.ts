import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChamberRelic, Hero, LogEntry, Pet } from '../engine/types';
import { fuseHybridAvatar, type AvatarAffinity, type HybridAvatar } from '../engine/hybridAvatar';
import { resolveAvatarModifiers, type AvatarModifiers } from '../engine/modifiersManager';
import { CHAMBER_RELICS } from '../engine/relics';

export const AVATAR_MIN_HERO_LEVEL = 50;
export const AVATAR_SOULS_COST = 10000;
export const AVATAR_VOID_MATTER_COST = 100;
/** Amplificador dos atributos combinados; igual para todas, pois a relíquia é só o catalisador */
const RELIC_MULTIPLIER = 1.25;

const AFFINITIES: AvatarAffinity[] = ['solar_crusader', 'void_stalker', 'aether_archon', 'abyssal_titan', 'chronos_wanderer'];

export interface HybridAvatarState {
    avatar: HybridAvatar | null;
    /** Quimera guardada inteira, para voltar intacta na dissolução */
    sealedPet: Pet | null;
}

export const INITIAL_HYBRID_AVATAR_STATE: HybridAvatarState = { avatar: null, sealedPet: null };

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

const isAvatar = (value: unknown): value is HybridAvatar =>
    isRecord(value)
    && ['id', 'name', 'title', 'heroId', 'petId', 'relicId', 'uniqueAura'].every(key => typeof value[key] === 'string')
    && AFFINITIES.includes(value.affinity as AvatarAffinity)
    && Number.isFinite(value.tier) && (value.tier as number) >= 1
    && value.isAscended === true
    && isRecord(value.combinedStats);

const isPet = (value: unknown): value is Pet =>
    isRecord(value) && typeof value.id === 'string' && typeof value.name === 'string'
    && typeof value.bonus === 'string' && isRecord(value.stats);

/** Aceita saves antigos ou corrompidos: avatar inválido vira altar vazio; pet inválido não volta ao jogo. */
export const hydrateHybridAvatarState = (saved: unknown): HybridAvatarState => {
    if (!isRecord(saved) || !isAvatar(saved.avatar)) return INITIAL_HYBRID_AVATAR_STATE;
    const { avatar, sealedPet } = saved;
    return { avatar, sealedPet: isPet(sealedPet) && sealedPet.id === avatar.petId ? sealedPet : null };
};

export const isChimera = (pet: Pet): boolean => pet.rarity === 'chimera' || pet.chimera === true;

export interface AvatarSelection {
    heroId: string;
    petId: string;
    relicId: string;
}

export interface AvatarCandidate {
    id: string;
    name: string;
    emoji: string;
    detail: string;
    /** Motivo pelo qual não pode ser usado; null = disponível */
    blockedReason: string | null;
}

export interface AvatarEvaluation {
    /** Existe quando os três componentes servem, mesmo que falte moeda */
    preview: HybridAvatar | null;
    bonus: AvatarModifiers | null;
    /** Motivo pelo qual não pode fundir; null = pode */
    reason: string | null;
}

export interface HybridAvatarContext {
    heroes: Hero[];
    pets: Pet[];
    /** Ids das relíquias da Câmara (CHAMBER_RELICS) */
    ownedRelics: string[];
    equippedRelics: string[];
    souls: number;
    voidMatter: number;
    setPets: React.Dispatch<React.SetStateAction<Pet[]>>;
    setOwnedRelics: React.Dispatch<React.SetStateAction<string[]>>;
    setSouls: React.Dispatch<React.SetStateAction<number>>;
    setVoidMatter: React.Dispatch<React.SetStateAction<number>>;
    addLog: (message: string, type?: LogEntry['type']) => void;
}

type FusionResources = Pick<HybridAvatarContext, 'heroes' | 'pets' | 'ownedRelics' | 'equippedRelics' | 'souls' | 'voidMatter'>;

const getHeroBlock = (hero: Hero): string | null =>
    hero.level < AVATAR_MIN_HERO_LEVEL ? `Requer herói nível ${AVATAR_MIN_HERO_LEVEL}` : null;

// Combate é a designação padrão e não tem como ser removida, então não conta como "em uso"
const getPetBlock = (pet: Pet): string | null =>
    pet.assignment === 'industry' ? 'Em uso na Indústria'
        : pet.assignment === 'expedition' ? 'Em uso na Expedição'
            : null;

const getRelicBlock = (relic: ChamberRelic, equipped: string[]): string | null =>
    equipped.includes(relic.id) ? 'Equipada na Câmara' : null;

const listHeroes = (heroes: Hero[]) => heroes.filter(h => h.unlocked);
const listChimeras = (pets: Pet[]) => pets.filter(p => isChimera(p) && !p.isDead);
const listRelics = (owned: string[]) => CHAMBER_RELICS.filter(r => owned.includes(r.id));

/** Regras da fusão, sem efeitos: a mesma avaliação alimenta a prévia e a ação. */
export const evaluateAvatarFusion = (
    { heroes, pets, ownedRelics, equippedRelics, souls, voidMatter }: FusionResources,
    { heroId, petId, relicId }: AvatarSelection
): AvatarEvaluation => {
    const refuse = (reason: string): AvatarEvaluation => ({ preview: null, bonus: null, reason });

    const hero = listHeroes(heroes).find(h => h.id === heroId);
    if (!hero) return refuse('Selecione um herói desbloqueado.');
    const pet = listChimeras(pets).find(p => p.id === petId);
    if (!pet) return refuse('Selecione um pet quimera.');
    const relic = listRelics(ownedRelics).find(r => r.id === relicId);
    if (!relic) return refuse('Selecione uma relíquia da Câmara.');

    const blocked = getHeroBlock(hero) ?? getPetBlock(pet) ?? getRelicBlock(relic, equippedRelics);
    if (blocked) return refuse(`${blocked}.`);

    const preview = fuseHybridAvatar(
        hero,
        { id: pet.id, name: pet.name, stats: pet.stats, generation: pet.fusionCount || 1 },
        { id: relic.id, name: relic.name, multiplier: RELIC_MULTIPLIER, rarity: 'ancient', bonusAura: `Eco de ${relic.name}` }
    );
    const reason = souls < AVATAR_SOULS_COST ? `Requer ${AVATAR_SOULS_COST.toLocaleString('pt-BR')} Almas.`
        : voidMatter < AVATAR_VOID_MATTER_COST ? `Requer ${AVATAR_VOID_MATTER_COST} Matéria do Vazio.`
            : null;
    return { preview, bonus: resolveAvatarModifiers(preview), reason };
};

/**
 * Altar Híbrido: sela uma quimera e uma relíquia em um herói. O herói não é consumido;
 * pet e relíquia voltam na dissolução, as moedas não.
 */
export function useHybridAvatar(ctx: HybridAvatarContext) {
    const [state, setState] = useState<HybridAvatarState>(INITIAL_HYBRID_AVATAR_STATE);
    const stateRef = useRef(state);
    const ctxRef = useRef(ctx);
    useEffect(() => { ctxRef.current = ctx; });

    // A ref é a fonte de verdade: cliques seguidos no mesmo render não gastam o recurso duas vezes.
    const commit = useCallback((next: HybridAvatarState) => {
        stateRef.current = next;
        setState(next);
    }, []);

    const hydrate = useCallback((saved: unknown) => commit(hydrateHybridAvatarState(saved)), [commit]);

    /** Funde e devolve se deu certo. A tela deve pedir confirmação antes de chamar. */
    const fuse = useCallback((selection: AvatarSelection): boolean => {
        const c = ctxRef.current;
        if (stateRef.current.avatar) {
            c.addLog('❌ Dissolva o avatar atual antes de criar outro.', 'error');
            return false;
        }
        const { preview: avatar, reason } = evaluateAvatarFusion(c, selection);
        const sealedPet = c.pets.find(p => p.id === selection.petId);
        if (!avatar || !sealedPet || reason) {
            c.addLog(`❌ ${reason ?? 'Fusão indisponível.'}`, 'error');
            return false;
        }

        c.setSouls(v => v - AVATAR_SOULS_COST);
        c.setVoidMatter(v => v - AVATAR_VOID_MATTER_COST);
        c.setPets(prev => prev.filter(p => p.id !== sealedPet.id));
        c.setOwnedRelics(prev => prev.filter(id => id !== avatar.relicId));
        // Até o próximo render, novas ações já enxergam o que foi gasto
        ctxRef.current = {
            ...c,
            souls: c.souls - AVATAR_SOULS_COST,
            voidMatter: c.voidMatter - AVATAR_VOID_MATTER_COST,
            pets: c.pets.filter(p => p.id !== sealedPet.id),
            ownedRelics: c.ownedRelics.filter(id => id !== avatar.relicId)
        };
        commit({ avatar, sealedPet });
        c.addLog(`✨ ${avatar.name} ascendeu como ${avatar.title}!`, 'achievement');
        return true;
    }, [commit]);

    /** Desfaz o avatar e devolve a quimera e a relíquia. */
    const dissolve = useCallback((): boolean => {
        const c = ctxRef.current;
        const { avatar, sealedPet } = stateRef.current;
        if (!avatar) return false;

        const returnPet = (pets: Pet[]) => !sealedPet || pets.some(p => p.id === sealedPet.id) ? pets : [...pets, sealedPet];
        // A relíquia pode ter sido recomprada enquanto estava selada
        const returnRelic = (owned: string[]) => owned.includes(avatar.relicId) ? owned : [...owned, avatar.relicId];
        c.setPets(returnPet);
        c.setOwnedRelics(returnRelic);
        ctxRef.current = { ...c, pets: returnPet(c.pets), ownedRelics: returnRelic(c.ownedRelics) };
        commit(INITIAL_HYBRID_AVATAR_STATE);
        c.addLog(`🕊️ ${avatar.name} foi dissolvido. A quimera e a relíquia voltaram.`, 'info');
        return true;
    }, [commit]);

    const { heroes, pets, ownedRelics, equippedRelics, souls, voidMatter } = ctx;
    const { avatar } = state;

    const isHeroFighting = avatar !== null
        && heroes.some(h => h.id === avatar.heroId && h.unlocked && h.assignment === 'combat');
    /** Avatar que dá bônus agora: exige o herói na formação de combate */
    const activeAvatar = isHeroFighting ? avatar : null;

    return useMemo(() => ({
        state,
        hydrate,
        activeAvatar,
        /** Bônus do avatar criado, mesmo suspenso (neutro sem avatar) */
        avatarBonus: resolveAvatarModifiers(avatar),
        sealedRelic: CHAMBER_RELICS.find(r => r.id === avatar?.relicId) ?? null,
        candidates: {
            heroes: listHeroes(heroes).map((h): AvatarCandidate => ({
                id: h.id, name: h.name, emoji: h.emoji, detail: `Nível ${h.level}`, blockedReason: getHeroBlock(h)
            })),
            pets: listChimeras(pets).map((p): AvatarCandidate => ({
                id: p.id, name: p.name, emoji: p.emoji, detail: `Geração ${p.fusionCount || 1}`, blockedReason: getPetBlock(p)
            })),
            relics: listRelics(ownedRelics).map((r): AvatarCandidate => ({
                id: r.id, name: r.name, emoji: r.emoji, detail: r.description, blockedReason: getRelicBlock(r, equippedRelics)
            }))
        },
        evaluate: (selection: AvatarSelection) =>
            evaluateAvatarFusion({ heroes, pets, ownedRelics, equippedRelics, souls, voidMatter }, selection),
        fuse,
        dissolve
    }), [state, avatar, activeAvatar, heroes, pets, ownedRelics, equippedRelics, souls, voidMatter, hydrate, fuse, dissolve]);
}

export type HybridAvatarSystem = ReturnType<typeof useHybridAvatar>;
