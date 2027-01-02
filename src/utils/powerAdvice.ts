import { getDoctrineEffects } from '../data/prestige.constants';
import { getPowerRecommendations, type PowerRecommendation } from '../engine/powerAdvisor';
import { getPowerHubLockedTabs, POWER_TAB_IDS } from '../engine/powerHub';
import { isDestinationUnlocked, type ModalAccessState } from '../engine/shortcutGuard';
import type { useGame } from '../hooks/useGame';
import type { useIndustry } from '../hooks/useIndustry';

/** Monta o retrato do save e devolve as melhores ações do momento. */
export function getPowerAdvice(
    game: ReturnType<typeof useGame>, industry: ReturnType<typeof useIndustry>, access: ModalAccessState
): PowerRecommendation[] {
    const lockedTabs = getPowerHubLockedTabs(access);
    const tickSpeed = industry.tickSpeed ?? 1;
    return getPowerRecommendations({
        unlocked: {
            ...Object.fromEntries(POWER_TAB_IDS.map(id => [id, !lockedTabs[id]])),
            arsenal: isDestinationUnlocked('industry', access).unlocked,
            synergy_protocols: true,
            // Mesma regra da aba no hub Eternidade: quem tem Almas já pode gastá-las
            prestige: game.souls > 0 || isDestinationUnlocked('prestige', access).unlocked,
            shop: isDestinationUnlocked('shop', access).unlocked
        },
        gold: game.gold,
        souls: game.souls,
        lifetimeSouls: game.gameStats?.totalSoulsEarned,
        resources: game.resources,
        starlightUpgrades: game.starlightUpgrades,
        heroes: game.heroes,
        items: game.items,
        runes: game.runes,
        elementalResonance: game.elementalResonance,
        elementalEssences: game.elementalEssences,
        ownedRelics: game.ownedRelics,
        equippedRelics: game.equippedRelics,
        ownedCursedRelics: game.fusion?.state?.ownedCursedRelics,
        equippedCursedRelicIds: game.fusion?.state?.equippedCursedRelicIds,
        maxCursedSlots: getDoctrineEffects(game.fusion?.state?.doctrine || null).cursedRelicSlots,
        classMastery: game.classMastery,
        arsenal: industry.arsenal,
        industryInventory: industry.inventory,
        industryNetPerSecond: Object.fromEntries(
            Object.entries(industry.metrics?.flowPerSecond ?? {}).map(([id, rate]) => [id, rate * tickSpeed])
        ),
        eligibleProtocols: game.availableProtocols,
        activeProtocolIds: game.globalSynergies?.map(p => p.id),
        protocolSlotLimit: game.protocolSlotLimit,
        protocolSwapLocked: game.isProtocolSwapLocked,
        prestigeNodes: game.prestigeNodes,
        talents: game.talents
    });
}
