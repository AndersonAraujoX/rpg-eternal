import React, { useState } from 'react';
import { TUTORIAL_STEPS, TUTORIAL_NPC } from '../data/npcTutorial';
import { MessageSquare, CheckCircle2, Lightbulb } from 'lucide-react';

interface NpcInstructorWidgetProps {
    currentTutorialIndex: number;
}

export const NpcInstructorWidget: React.FC<NpcInstructorWidgetProps> = ({ currentTutorialIndex }) => {
    const [showHint, setShowHint] = useState<boolean>(false);
    const [imgError, setImgError] = useState<boolean>(false);
    const isCompleted = currentTutorialIndex >= TUTORIAL_STEPS.length;
    const currentStep = !isCompleted ? TUTORIAL_STEPS[currentTutorialIndex] : null;

    if (isCompleted) {
        return (
            <div className="mx-4 mt-4 bg-stone-900 border-2 border-emerald-600 rounded p-3.5 relative tabular-nums overflow-hidden">
                {/* Visual completion banner */}
                <div className="absolute top-0 right-0 bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-bl">
                    SISTEMA SEGURO
                </div>
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-stone-900 border border-emerald-500 flex items-center justify-center text-lg flex-shrink-0">
                        {TUTORIAL_NPC.image && !imgError ? (
                            <img src={TUTORIAL_NPC.image} alt={TUTORIAL_NPC.name} className="w-full h-full object-cover object-top" onError={() => setImgError(true)} />
                        ) : (
                            <span>{TUTORIAL_NPC.avatar}</span>
                        )}
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                            <CheckCircle2 size={16} /> DIRETRIZ TUTORIAL CONCLUÍDA
                        </h4>
                        <p className="text-[10px] text-stone-300 leading-relaxed mt-1">
                            {TUTORIAL_NPC.completedBanner} Todas as tarefas de transição e estabelecimento do terminal foram concluídas com sucesso. O setor está estabilizado.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    if (!currentStep) return null;

    const avatar = currentStep.npcAvatar || TUTORIAL_NPC.avatar;
    const npcImage = currentStep.npcImage || TUTORIAL_NPC.image;

    return (
        <div className="mx-4 mt-4 flex-shrink-0 bg-stone-900 text-stone-300 border border-stone-700 rounded p-4 relative tabular-nums overflow-hidden">
            {/* Ancient Seal/Stamp style corner label */}
            <div className="absolute top-0 right-0 bg-stone-800 text-stone-300 text-[10px] font-bold px-2 py-0.5 rounded-bl">
                TRANSMISSÃO M.E.G.
            </div>

            <div className="flex flex-col gap-3 relative z-10">
                {/* Header (NPC Identity) */}
                <div className="flex items-center justify-between border-b border-stone-700 pb-1.5">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-stone-800 border border-stone-700 flex items-center justify-center text-sm flex-shrink-0">
                            {npcImage && !imgError ? (
                                <img src={npcImage} alt={currentStep.npcName} className="w-full h-full object-cover object-top" onError={() => setImgError(true)} />
                            ) : (
                                <span>{avatar}</span>
                            )}
                        </div>
                        <div>
                            <span className="text-xs font-bold text-stone-300 block">
                                {currentStep.npcName}
                            </span>
                            {currentStep.npcRole && (
                                <span className="text-[10px] text-stone-300 font-bold block">
                                    {currentStep.npcRole}
                                </span>
                            )}
                        </div>
                    </div>

                    {currentStep.hint && (
                        <button
                            onClick={() => setShowHint(!showHint)}
                            className="text-[10px] font-bold bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700 px-2 py-0.5 rounded flex items-center gap-1 transition-colors"
                        >
                            <Lightbulb size={11} />
                            <span>{showHint ? 'Ocultar Dica' : 'Ver Dica'}</span>
                        </button>
                    )}
                </div>

                {/* Dialogue Area */}
                <div className="text-[11px] leading-relaxed text-stone-300 font-medium bg-stone-900 p-2.5 rounded border border-stone-700">
                    "{currentStep.dialogue}"
                </div>

                {/* Optional Hint Box */}
                {showHint && currentStep.hint && (
                    <div className="text-[10px] bg-stone-900 border border-stone-700 p-2 rounded text-stone-300 flex items-start gap-1.5">
                        <Lightbulb size={12} className="text-stone-300 flex-shrink-0 mt-0.5" />
                        <div>
                            <strong>Dica da Guia:</strong> {currentStep.hint}
                        </div>
                    </div>
                )}

                {/* Highlighted Objective Box */}
                <div className="bg-stone-900 text-stone-200 p-2.5 rounded border-2 border-amber-600">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-stone-300">
                        <MessageSquare size={10} /> OBJETIVO ATUAL:
                    </div>
                    <div className="text-xs font-bold mt-1 text-stone-100 leading-tight">
                        {currentStep.objectiveDescription}
                    </div>
                </div>

                {/* Rewards Preview */}
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-stone-300">
                    <span>Recompensa:</span>
                    <div className="flex flex-wrap gap-1.5">
                        {currentStep.reward.gold && (
                            <span className="bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300">
                                {currentStep.reward.gold} Ouro
                            </span>
                        )}
                        {currentStep.reward.backroomsScrap && (
                            <span className="bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300">
                                {currentStep.reward.backroomsScrap} Sucata
                            </span>
                        )}
                        {currentStep.reward.almondWater && (
                            <span className="bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300">
                                {currentStep.reward.almondWater} Água de Amêndoa
                            </span>
                        )}
                        {currentStep.reward.anomalyParts && (
                            <span className="bg-stone-800 px-1.5 py-0.5 rounded border border-stone-700 text-stone-300">
                                {currentStep.reward.anomalyParts} Peças
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

