import { petBonusLabel, rarityLabel } from '../../utils/labels';
import { useState } from 'react';
import { X, Heart, Sparkles, Dna, Info } from 'lucide-react';
import type { Pet } from '../../engine/types';
import { calculateBreedingResult } from '../../engine/breeding';
import {
    AVATAR_MIN_HERO_LEVEL, AVATAR_SOULS_COST, AVATAR_VOID_MATTER_COST,
    type AvatarCandidate, type AvatarSelection, type HybridAvatarSystem
} from '../../hooks/useHybridAvatar';
import { ChimeraPanel } from '../frontier/FrontierPanels';
import type { MegFrontier } from '../../hooks/useMegFrontier';
import { AVATAR_BONUS_CAP, type AvatarModifiers } from '../../engine/modifiersManager';

interface BreedingModalProps {
    isOpen: boolean;
    onClose: () => void;
    pets: Pet[];
    breedPets: (p1: Pet, p2: Pet) => void;
    gold: number;
    /** Altar Híbrido; sem a prop, a aba não aparece */
    hybridAvatar?: HybridAvatarSystem;
    megFrontier?: MegFrontier;
    embedded?: boolean;
}

export function BreedingModal({ isOpen, onClose, pets, breedPets, gold, hybridAvatar, megFrontier, embedded = false }: BreedingModalProps) {
    const [selected1, setParent1] = useState<Pet | null>(null);
    const [selected2, setParent2] = useState<Pet | null>(null);
    const [activeTab, setActiveTab] = useState<'breeding' | 'altar' | 'chimera'>('breeding');
    const [isHatching, setIsHatching] = useState(false);
    const [hatchedPet, setHatchedPet] = useState<Pet | null>(null);

    if (!isOpen) return null;

    // Um pet selado no Altar deixa de existir na lista e não pode seguir selecionado aqui
    const stillOwned = (pet: Pet | null) => pet && pets.some(p => p.id === pet.id) ? pet : null;
    const parent1 = stillOwned(selected1);
    const parent2 = stillOwned(selected2);
    const showAltar = hybridAvatar !== undefined && activeTab === 'altar';
    const showChimera = megFrontier !== undefined && activeTab === 'chimera';
    const tabs: Array<[typeof activeTab, string]> = [
        ['breeding', 'Fusão de Pets'],
        ...(hybridAvatar ? [['altar', 'Altar Híbrido'] as [typeof activeTab, string]] : []),
        ...(megFrontier ? [['chimera', 'Laboratório Quimérico'] as [typeof activeTab, string]] : [])
    ];

    const breedingCost = 5000;
    const canBreed = parent1 && parent2 && parent1.id !== parent2.id && gold >= breedingCost && !isHatching;

    const handleSelect = (pet: Pet) => {
        if (isHatching) return;
        if (!parent1) setParent1(pet);
        else if (!parent2 && pet.id !== parent1.id) setParent2(pet);
        else if (pet.id === parent1.id) setParent1(null);
        else if (pet.id === parent2?.id) setParent2(null);
    };

    const handleBreed = () => {
        if (canBreed) {
            const result = calculateBreedingResult(parent1!, parent2!);
            setIsHatching(true);
            setHatchedPet(result);

            // Animation sequence
            setTimeout(() => {
                breedPets(parent1!, parent2!);
                setIsHatching(false);
                setHatchedPet(null);
                setParent1(null);
                setParent2(null);
                onClose();
            }, 4000); // 4 seconds total for animation
        }
    };

    const preview = (parent1 && parent2) ? calculateBreedingResult(parent1, parent2) : null;

    const content = (
        <div className={embedded ? 'bg-stone-900 border border-stone-700 rounded w-full p-5 relative flex flex-col' : 'bg-stone-900 border border-stone-700 rounded w-full max-w-5xl p-6 relative flex flex-col max-h-[90vh]'}>
            {!embedded && (
                <button aria-label="Fechar" onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-100"><X className="w-6 h-6" /></button>
            )}

            <div className="mb-4 border-b border-stone-700 pb-3">
                {!embedded && (
                    <h2 className="text-3xl font-bold flex items-center gap-3 text-stone-200">
                        <Dna className="w-8 h-8" />
                        Laboratório de Quimeras
                    </h2>
                )}
                <p className="text-stone-400 text-xs mt-1">Funda dois pets para criar uma Quimera poderosa. <span className="text-red-400 font-bold">ATENÇÃO: os pais são consumidos!</span></p>
                    {tabs.length > 1 && (
                        <div className="flex gap-2 mt-4">
                            {tabs.map(([id, label]) => (
                                <button
                                    key={id}
                                    type="button"
                                    aria-pressed={activeTab === id}
                                    disabled={isHatching}
                                    onClick={() => setActiveTab(id)}
                                    className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors disabled:opacity-50 ${activeTab === id
                                        ? 'bg-amber-600 border-amber-500 text-stone-950'
                                        : 'bg-stone-800 border-stone-700 text-stone-400 hover:text-stone-100'}`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {showAltar && <HybridAltarSection system={hybridAvatar} />}
                {showChimera && <div className="overflow-y-auto"><ChimeraPanel frontier={megFrontier} pets={pets} /></div>}

                <div className={showAltar || showChimera ? 'hidden' : 'grid grid-cols-1 md:grid-cols-3 gap-8 flex-1 overflow-hidden'}>
                    {/* Parent Selection */}
                    <div className="col-span-1 flex flex-col min-h-0 bg-stone-950 rounded p-4 border border-stone-700">
                        <h3 className="font-bold text-stone-300 mb-3 flex items-center gap-2"><Sparkles size={16} /> Escolha os Espécimes</h3>
                        <div className="overflow-y-auto space-y-2 pr-2 flex-1 custom-scroll">
                            {pets.filter(p => !p.isDead).map(pet => {
                                const isSelected = parent1?.id === pet.id || parent2?.id === pet.id;
                                const isChimera = pet.rarity === 'chimera';
                                return (
                                    <div
                                        key={pet.id}
                                        onClick={() => handleSelect(pet)}
                                        className={`p-3 rounded border cursor-pointer transition-colors flex items-center gap-3 group relative
                                            ${isSelected
                                                ? 'bg-stone-900 border-stone-700'
                                                : isChimera
                                                    ? 'bg-stone-900 border-stone-700'
                                                    : 'bg-stone-800 border-stone-700 hover:border-stone-500 hover:bg-stone-800'}
                                        `}
                                    >
                                        <span className="text-3xl">{pet.emoji}</span>
                                        <div className="flex-1 min-w-0">
                                            <div className={`font-bold text-sm truncate ${isChimera ? 'text-amber-500' : 'text-stone-200'}`}>{pet.name}</div>
                                            <div className="text-xs text-stone-400 flex items-center gap-2">
                                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold
                                                    ${pet.rarity === 'common' ? 'bg-stone-700 text-stone-300' :
                                                        pet.rarity === 'rare' ? 'bg-blue-900 text-blue-300' :
                                                            pet.rarity === 'epic' ? 'bg-purple-900 text-purple-300' :
                                                                pet.rarity === 'legendary' ? 'bg-orange-900 text-orange-300' :
                                                                    'bg-stone-900 text-stone-200 border border-stone-700'
                                                    }
                                                `}>{rarityLabel(pet.rarity)}</span>
                                                <span>Nvl {pet.level}</span>
                                            </div>
                                        </div>
                                        {isSelected && <div className="absolute right-2 top-2 w-3 h-3 bg-emerald-500 rounded-full" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Fusion Chamber */}
                    <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center bg-stone-950 rounded p-4 sm:p-8 border border-stone-700 relative overflow-hidden">

                                                <div className="flex items-center gap-3 sm:gap-8 mb-8 sm:mb-12 z-10 w-full justify-center">
                            {/* Parent 1 Slot */}
                            <div className="flex flex-col items-center gap-2">
                                <div className={`w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 flex items-center justify-center text-4xl sm:text-5xl relative transition-colors duration-300
                                    ${parent1
                                        ? 'border-stone-700 bg-stone-900 scale-105'
                                        : 'border-stone-700 bg-stone-900 border-dashed'}
                                `}>
                                    {parent1 ? (
                                        <>
                                            <span>{parent1.emoji}</span>
                                            <button aria-label="Fechar" onClick={() => setParent1(null)} className="absolute -top-1 -right-1 bg-stone-800 hover:bg-red-500 text-stone-400 hover:text-stone-100 rounded p-1 border border-stone-600 transition-colors"><X size={14} /></button>
                                        </>
                                    ) : <span className="opacity-20 text-4xl">?</span>}
                                </div>
                                {parent1 && <div className="text-sm font-bold text-stone-300">{parent1.name}</div>}
                            </div>

                            <div className="flex flex-col items-center">
                                <Heart className={`w-10 h-10 ${canBreed ? 'text-stone-300' : 'text-stone-400'}`} />
                                <div className="h-px w-12 sm:w-32 bg-stone-800 my-2 relative">
                                    {canBreed && <div className="absolute inset-0 bg-amber-600" />}
                                </div>
                                <span className="text-[10px] text-stone-400 font-bold">Fusão</span>
                            </div>

                            {/* Parent 2 Slot */}
                            <div className="flex flex-col items-center gap-2">
                                <div className={`w-20 h-20 sm:w-28 sm:h-28 rounded-full border-2 flex items-center justify-center text-4xl sm:text-5xl relative transition-colors duration-300
                                    ${parent2
                                        ? 'border-stone-700 bg-stone-900 scale-105'
                                        : 'border-stone-700 bg-stone-900 border-dashed'}
                                    ${isHatching ? 'opacity-50' : ''}
                                `}>
                                    {parent2 ? (
                                        <>
                                            <span style={{ animationDelay: '0.1s' }}>{parent2.emoji}</span>
                                            {!isHatching && <button aria-label="Fechar" onClick={() => setParent2(null)} className="absolute -top-1 -right-1 bg-stone-800 hover:bg-red-500 text-stone-400 hover:text-stone-100 rounded p-1 border border-stone-600 transition-colors"><X size={14} /></button>}
                                        </>
                                    ) : <span className="opacity-20 text-4xl">?</span>}
                                </div>
                                {parent2 && <div className="text-sm font-bold text-stone-300">{parent2.name}</div>}
                            </div>
                        </div>

                        {/* Result Preview / Hatching Animation */}
                        {isHatching && hatchedPet ? (
                            <div className="relative z-20 flex flex-col items-center">
                                <div className="relative p-10 bg-stone-950 border border-stone-700 rounded animate-hatch-shake">
                                    <div className="text-8xl">
                                        🥚
                                    </div>
                                    <div className="absolute inset-0 bg-white rounded animate-egg-burst" />

                                    {/* Emerging Pet */}
                                    <div className="absolute inset-0 flex items-center justify-center bg-stone-950 rounded opacity-0 animate-reveal-pet">
                                        <div className="text-8xl">
                                            {hatchedPet.emoji}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 text-center">
                                    <div className="text-2xl font-bold text-stone-100 mb-2">
                                        Fundindo DNA...
                                    </div>
                                </div>
                            </div>
                        ) : preview ? (
                            <div className="relative z-10 -mt-4 duration-500">
                                <div className="bg-stone-900 border border-stone-700 p-6 rounded relative w-80 text-center group">
                                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-600 text-stone-950 text-[10px] font-bold px-3 py-1 rounded">
                                        Resultado Previsto
                                    </div>

                                    <div className="text-6xl mb-4">{preview.emoji}</div>
                                    <h3 className="text-2xl font-bold text-stone-100 mb-1">{preview.name}</h3>
                                    <div className="text-xs text-stone-200 mb-4 tabular-nums">{petBonusLabel(preview.bonus)}</div>

                                    <div className="grid grid-cols-2 gap-2 text-left p-3">
                                        <StatPreview label="Ataque" val={preview.stats.attack} oldVal={Math.floor((parent1!.stats.attack + parent2!.stats.attack) / 2)} />
                                        <StatPreview label="Vida" val={preview.stats.hp} oldVal={Math.floor((parent1!.stats.hp + parent2!.stats.hp) / 2)} />
                                        <StatPreview label="Velocidade" val={preview.stats.speed} oldVal={Math.floor((parent1!.stats.speed + parent2!.stats.speed) / 2)} />
                                        <StatPreview label="Defesa" val={preview.stats.defense} oldVal={Math.floor((parent1!.stats.defense + parent2!.stats.defense) / 2)} />
                                    </div>

                                    <div className="mt-2 text-[10px] text-stone-400">
                                        Atributos estimados pelo multiplicador da fusão.
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-stone-400 flex flex-col items-center">
                                <Info size={48} className="mb-2 opacity-50" />
                                <p>Escolha dois pets para ver o resultado da fusão.</p>
                            </div>
                        )}

                        <div className="mt-auto pt-8 z-10 w-full flex justify-center">
                            <button
                                onClick={handleBreed}
                                disabled={!canBreed}
                                className={`group relative px-10 py-4 rounded font-bold text-lg flex items-center gap-3 transition-colors overflow-hidden
                                    ${canBreed
                                        ? 'bg-amber-600 bg-size-200 hover:bg-pos-100 text-stone-950 scale-105'
                                        : 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'}
                                `}
                            >
                                <div className="absolute inset-0 bg-white translate-y-full transition-transform duration-300" />
                                <Sparkles className={`w-6 h-6 ${canBreed ? '' : ''}`} />
                                <div className="flex flex-col items-start leading-tight">
                                    <span>{canBreed ? 'INICIAR FUSÃO' : 'Iniciar Fusão'}</span>
                                    <span className="text-[10px] font-normal opacity-80">Custa {breedingCost} de Ouro</span>
                                </div>
                            </button>
                        </div>
                        {gold < breedingCost && parent1 && parent2 && (
                            <div className="text-red-400 text-sm font-bold mt-4">Ouro insuficiente: precisa de {breedingCost}</div>
                        )}
                    </div>
                </div>
            </div>
    );

    if (embedded) return content;

    return (
        <div data-place="wilds" className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 tabular-nums">
            {content}
        </div>
    );
}

const StatPreview = ({ label, val, oldVal }: { label: string, val: number, oldVal: number }) => {
    const increase = val - oldVal;
    return (
        <div className="flex justify-between items-center text-xs">
            <span className="text-stone-400">{label}</span>
            <div className="flex items-center gap-1">
                <span className="text-stone-400 line-through text-[10px]">{oldVal}</span>
                <span className="text-emerald-400 font-bold">{val}</span>
                {increase > 0 && <span className="text-[10px] text-emerald-400">(+{increase})</span>}
            </div>
        </div>
    );
};

const EMPTY_SELECTION: AvatarSelection = { heroId: '', petId: '', relicId: '' };

const percent = (value: number) => `+${+(value * 100).toFixed(1)}%`;

const AvatarBonusList = ({ bonus }: { bonus: AvatarModifiers }) => (
    <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-sm">
        {[
            { label: 'Ataque', value: bonus.attackBonus, cap: AVATAR_BONUS_CAP.attack },
            { label: 'Defesa', value: bonus.defenseBonus, cap: AVATAR_BONUS_CAP.defense },
            { label: 'Chance Crítica', value: bonus.critChanceBonus, cap: AVATAR_BONUS_CAP.critChance }
        ].map(({ label, value, cap }) => (
            <li key={label} className="bg-stone-950 border border-stone-700 rounded p-2">
                <div className="text-xs text-stone-400">{label}</div>
                <div className="font-bold text-emerald-400">{percent(value)}</div>
                <div className="text-[10px] text-stone-400">{value >= cap ? 'Teto atingido' : `Teto ${percent(cap)}`}</div>
            </li>
        ))}
    </ul>
);

const CandidateSelect = ({ label, value, options, emptyText, onChange }: {
    label: string; value: string; options: AvatarCandidate[]; emptyText: string; onChange: (id: string) => void;
}) => (
    <label className="flex flex-col gap-1 text-sm font-bold text-stone-300">
        {label}
        <select
            value={value}
            onChange={e => onChange(e.target.value)}
            className="bg-stone-800 border border-stone-700 rounded p-2 text-sm font-normal text-stone-200"
        >
            <option value="">{options.length > 0 ? 'Selecione...' : emptyText}</option>
            {options.map(o => (
                <option key={o.id} value={o.id} disabled={o.blockedReason !== null}>
                    {o.emoji} {o.name} ({o.blockedReason ?? o.detail})
                </option>
            ))}
        </select>
    </label>
);

const HybridAltarSection = ({ system }: { system: HybridAvatarSystem }) => {
    const [selection, setSelection] = useState<AvatarSelection>(EMPTY_SELECTION);
    const [confirming, setConfirming] = useState(false);
    const { avatar, sealedPet } = system.state;

    const pick = (changes: Partial<AvatarSelection>) => {
        setSelection(prev => ({ ...prev, ...changes }));
        setConfirming(false);
    };

    if (avatar) {
        const relic = system.sealedRelic;
        return (
            <section aria-label="Altar Híbrido" className="flex-1 overflow-y-auto space-y-4">
                <div className="bg-stone-950 border border-stone-700 rounded p-6 space-y-4">
                    <div className="text-center">
                        <div className="text-xs font-bold text-stone-200">Avatar ativo · Tier {avatar.tier}</div>
                        <h3 className="text-2xl font-bold text-stone-100">{avatar.name}</h3>
                        <p className="text-stone-200 text-sm">{avatar.title}</p>
                        <p className="text-stone-400 text-xs mt-1">{avatar.uniqueAura}</p>
                    </div>
                    <AvatarBonusList bonus={system.avatarBonus} />
                    {!system.activeAvatar && (
                        <p role="status" className="text-stone-200 text-sm text-center">Bônus suspenso: coloque o herói do avatar na formação de combate.</p>
                    )}
                    <p className="text-stone-400 text-sm text-center">
                        Selados no altar: {sealedPet ? `${sealedPet.emoji} ${sealedPet.name}` : 'nenhum pet'} e {relic ? `${relic.emoji} ${relic.name}` : 'nenhuma relíquia'}.
                    </p>
                    {confirming ? (
                        <div role="alert" className="border border-red-800 bg-red-950 rounded p-4 text-center space-y-3">
                            <p className="text-sm text-red-200">O bônus acaba e a quimera e a relíquia voltam para você. Almas e Matéria do Vazio não são devolvidas.</p>
                            <div className="flex justify-center gap-2">
                                <button type="button" onClick={() => { system.dissolve(); setConfirming(false); setSelection(EMPTY_SELECTION); }} className="px-4 py-2 rounded bg-red-700 hover:bg-red-600 text-stone-100 text-sm font-bold">Confirmar dissolução</button>
                                <button type="button" onClick={() => setConfirming(false)} className="px-4 py-2 rounded bg-stone-800 text-stone-300 text-sm font-bold">Cancelar</button>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center">
                            <button type="button" onClick={() => setConfirming(true)} className="px-4 py-2 rounded bg-stone-800 border border-stone-700 hover:border-red-500 text-stone-300 text-sm font-bold">Dissolver avatar</button>
                        </div>
                    )}
                </div>
            </section>
        );
    }

    const { preview, bonus, reason } = system.evaluate(selection);
    const { heroes, pets, relics } = system.candidates;

    return (
        <section aria-label="Altar Híbrido" className="flex-1 overflow-y-auto space-y-4">
            <p className="text-stone-400 text-sm">
                Una um herói, uma quimera e uma relíquia em um avatar que fortalece todo o grupo enquanto o herói estiver em combate.
                O herói continua seu. A quimera e a relíquia ficam seladas no altar e voltam se você dissolver o avatar.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <CandidateSelect label={`Herói (nível ${AVATAR_MIN_HERO_LEVEL}+)`} value={selection.heroId} options={heroes} emptyText="Nenhum herói desbloqueado" onChange={heroId => pick({ heroId })} />
                <CandidateSelect label="Pet Quimera" value={selection.petId} options={pets} emptyText="Nenhuma quimera: crie uma na Fusão de Pets" onChange={petId => pick({ petId })} />
                <CandidateSelect label="Relíquia" value={selection.relicId} options={relics} emptyText="Nenhuma relíquia: compre na Câmara" onChange={relicId => pick({ relicId })} />
            </div>
            <p className="text-xs text-stone-400">
                O tier vem do nível do herói (1 a cada 50) somado à geração da quimera e fica fixo após a fusão. A relíquia define só o nome da aura: escolha a que menos usa.
            </p>

            {preview && bonus && (
                <div className="bg-stone-950 border border-stone-700 rounded p-4 space-y-3">
                    <div className="text-center">
                        <div className="text-xs font-bold text-stone-200">Prévia · Tier {preview.tier}</div>
                        <h3 className="text-xl font-bold text-stone-100">{preview.name}</h3>
                        <p className="text-sm text-stone-200">Afinidade: {preview.title}</p>
                        <p className="text-xs text-stone-400">{preview.uniqueAura}</p>
                    </div>
                    <AvatarBonusList bonus={bonus} />
                </div>
            )}

            <p className="text-sm text-stone-300 text-center">
                Custo: {AVATAR_SOULS_COST.toLocaleString('pt-BR')} Almas e {AVATAR_VOID_MATTER_COST} Matéria do Vazio
            </p>
            {reason && <p role="status" className="text-stone-200 text-sm text-center">{reason}</p>}

            {confirming && !reason ? (
                <div role="alert" className="border border-red-800 bg-red-950 rounded p-4 text-center space-y-3">
                    <p className="text-sm text-red-200">
                        A quimera e a relíquia saem do seu inventário e deixam de dar seus bônus próprios até a dissolução. O custo não é devolvido.
                    </p>
                    <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => { system.fuse(selection); setConfirming(false); setSelection(EMPTY_SELECTION); }} className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-sm font-bold">Confirmar fusão</button>
                        <button type="button" onClick={() => setConfirming(false)} className="px-4 py-2 rounded bg-stone-800 text-stone-300 text-sm font-bold">Cancelar</button>
                    </div>
                </div>
            ) : (
                <div className="text-center">
                    <button type="button" disabled={reason !== null} onClick={() => setConfirming(true)} className="px-6 py-3 rounded bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-950 disabled:cursor-not-allowed text-stone-950 font-bold">Fundir avatar</button>
                </div>
            )}
        </section>
    );
};

// --- STYLES ---
// Animações do momento da fusão: são o retorno da ação, não enfeite
const STYLES = `
.animate-hatch-shake { animation: hatch-shake 1.2s ease-in-out infinite; }
.animate-egg-burst { animation: egg-burst 2s ease-out forwards; }
.animate-reveal-pet { animation: reveal-pet 2s ease-out forwards; }
`;

// Inject styles
if (typeof document !== 'undefined') {
    const styleTag = document.createElement('style');
    styleTag.textContent = STYLES;
    document.head.appendChild(styleTag);
}
