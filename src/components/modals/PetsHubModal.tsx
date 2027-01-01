import React from 'react';
import { Dna, FlaskConical, PawPrint } from 'lucide-react';
import type { Pet } from '../../engine/types';
import type { BackroomsResources } from '../../engine/backrooms';
import type { FusionLoops } from '../../hooks/useFusionLoops';
import type { HybridAvatarSystem } from '../../hooks/useHybridAvatar';
import type { MegFrontier } from '../../hooks/useMegFrontier';
import { TabbedHubModal, type HubTabDef } from './TabbedHubModal';
import { PetSpaceModal } from './PetSpaceModal';
import { BreedingModal } from './BreedingModal';

export type PetsHubTab = 'care' | 'breeding' | 'genetics';

const PETS_HUB_TABS: ReadonlyArray<HubTabDef<PetsHubTab>> = [
    { id: 'care', label: 'Cuidado & Combate', icon: PawPrint },
    { id: 'breeding', label: 'Cruzamento & Altar', icon: Dna },
    { id: 'genetics', label: 'Gene-Hacking', icon: FlaskConical },
];

export interface PetsHubModalProps {
    isOpen: boolean;
    activeTab: PetsHubTab;
    onSelectTab: (tab: PetsHubTab) => void;
    onClose: () => void;
    pets: Pet[];
    gold: number;
    souls: number;
    autoFeedPets?: boolean;
    onToggleAutoFeed?: () => void;
    onFeedGold: (petId: string) => void;
    onFeedSouls: (petId: string) => void;
    onAssignPet: (petId: string, assignment: 'combat' | 'industry' | 'expedition') => void;
    breedPets: (p1: Pet, p2: Pet) => void;
    fusionLoops?: FusionLoops;
    backroomsResources?: BackroomsResources;
    industryInventory?: Record<string, number>;
    hybridAvatar?: HybridAvatarSystem;
    megFrontier?: MegFrontier;
}

export const PetsHubModal: React.FC<PetsHubModalProps> = ({
    isOpen,
    activeTab,
    onSelectTab,
    onClose,
    pets,
    gold,
    souls,
    autoFeedPets = false,
    onToggleAutoFeed,
    onFeedGold,
    onFeedSouls,
    onAssignPet,
    breedPets,
    fusionLoops,
    backroomsResources,
    industryInventory,
    hybridAvatar,
    megFrontier,
}) => {
    if (!isOpen) return null;

    const safePets = Array.isArray(pets) ? pets : [];
    const combatCount = safePets.filter(p => !p.assignment || p.assignment === 'combat').length;
    const maxLevel = safePets.reduce((max, p) => Math.max(max, p.level || 0), 0);

    return (
        <TabbedHubModal<PetsHubTab>
            isOpen={isOpen}
            title="Pets & Genética"
            subtitle="Cuidado, XP em combate, cruzamento de quimeras e gene-hacking"
            tabs={PETS_HUB_TABS}
            activeTab={activeTab}
            onSelectTab={onSelectTab}
            onClose={onClose}
            testIdPrefix="pets-hub"
            place="wilds"
            renderTab={(tab) => (
                <div className="space-y-3">
                    <div
                        data-testid="pets-hub-summary"
                        className="bg-stone-900 border border-stone-700 rounded px-3 py-2 flex flex-wrap items-center gap-4 text-xs tabular-nums"
                    >
                        <span className="text-stone-300">
                            Mascotes: <strong className="text-stone-100">{safePets.length}</strong>
                        </span>
                        <span className="text-stone-300">
                            Em combate (ganhando XP): <strong className="text-emerald-400">{combatCount}</strong>
                        </span>
                        <span className="text-stone-300">
                            Maior nível: <strong className="text-amber-400">Nv. {maxLevel}</strong>
                        </span>
                    </div>

                    {tab === 'breeding' ? (
                        <BreedingModal
                            embedded
                            isOpen
                            onClose={onClose}
                            pets={safePets}
                            breedPets={breedPets}
                            gold={gold}
                            hybridAvatar={hybridAvatar}
                            megFrontier={megFrontier}
                        />
                    ) : (
                        <PetSpaceModal
                            embedded
                            forcedTab={tab === 'genetics' ? 'genes' : 'details'}
                            isOpen
                            onClose={onClose}
                            pets={safePets}
                            gold={gold}
                            souls={souls}
                            autoFeedPets={autoFeedPets}
                            onToggleAutoFeed={onToggleAutoFeed}
                            onFeedGold={onFeedGold}
                            onFeedSouls={onFeedSouls}
                            onAssignPet={onAssignPet}
                            onBreed={() => onSelectTab('breeding')}
                            fusionLoops={fusionLoops}
                            backroomsResources={backroomsResources}
                            industryInventory={industryInventory}
                        />
                    )}
                </div>
            )}
        />
    );
};
