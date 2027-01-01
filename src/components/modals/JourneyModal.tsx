import React, { useState } from 'react';
import { UiIcon } from '../common/UiIcon';
import { EmpireFlowPanel } from '../EmpireFlowPanel';
import { X, Lock, CheckCircle2, Trophy, Sparkles, Map, ArrowRight, ArrowDown, Shield, Swords, Layers, ExternalLink, HelpCircle } from 'lucide-react';
import {
    FEATURES_LIST,
    type GameStateForUnlocks,
    PROGRESSION_NODES,
    evaluateProgressionTree,
    type EvaluatedProgressionNode,
    getBranchNodes
} from '../../engine/features';

interface JourneyModalProps {
    isOpen: boolean;
    onClose: () => void;
    state: GameStateForUnlocks;
    onNavigate?: (destination: string) => void;
    embedded?: boolean;
    flowMetrics?: {
        scrap?: number;
        steelPlates?: number;
        industryPowerDeficit?: boolean;
        starlight?: number;
    };
}

export const JourneyModal: React.FC<JourneyModalProps> = ({ isOpen, onClose, state, onNavigate, embedded = false, flowMetrics }) => {
    const [viewMode, setViewMode] = useState<'tree' | 'catalog'>('tree');

    if (!isOpen) return null;

    // Avalia a árvore de progressão com base no estado do jogo
    const evaluatedTree = evaluateProgressionTree(state);
    const mainNodes = getBranchNodes('main').map(n => evaluatedTree[n.id]);
    const leftNodes = getBranchNodes('left').map(n => evaluatedTree[n.id]);
    const rightNodes = getBranchNodes('right').map(n => evaluatedTree[n.id]);

    const totalTreeNodes = PROGRESSION_NODES.length;
    const unlockedTreeCount = Object.values(evaluatedTree).filter(n => n.isUnlocked).length;
    const treePercentage = Math.floor((unlockedTreeCount / totalTreeNodes) * 100);

    // Estatísticas do catálogo clássico
    const totalCatalogFeatures = FEATURES_LIST.length;
    const unlockedCatalogCount = FEATURES_LIST.filter(f => f.checkUnlocked(state)).length;

    const handleNavigate = (target?: string) => {
        if (!target || !onNavigate) return;
        onNavigate(target);
        onClose();
    };

    const content = (
        <div className={embedded ? 'relative w-full overflow-hidden flex flex-col' : 'relative bg-stone-950 border-2 border-stone-700 w-full max-w-6xl h-[92vh] rounded overflow-hidden flex flex-col'}>
                {/* Header Principal */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-6 sm:px-8 py-5 border-b border-stone-700 bg-stone-900 relative z-10 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center">
                            <Map className="text-stone-200" size={22} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-2xl font-bold text-stone-100">
                                    Jornada de Destino
                                </h2>
                                <span className="bg-stone-900 text-stone-200 text-[10px] tabular-nums px-2 py-0.5 rounded border border-stone-700 font-bold">
                                    Árvore de Progressão
                                </span>
                            </div>
                            <p className="text-xs text-stone-400">
                                Fluxo Principal e Ramificações Estratégicas do RPG
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        {/* Seletor de Modo */}
                        <div className="flex bg-stone-900 p-1 rounded border border-stone-700">
                            <button
                                onClick={() => setViewMode('tree')}
                                className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                    viewMode === 'tree'
                                        ? 'bg-amber-600 text-stone-950'
                                        : 'text-stone-400 hover:text-stone-100'
                                }`}
                            >
                                <Layers size={14} />
                                <span>Fluxograma</span>
                            </button>
                            <button
                                onClick={() => setViewMode('catalog')}
                                className={`px-3 py-1.5 rounded text-xs font-bold transition-colors flex items-center gap-1.5 ${
                                    viewMode === 'catalog'
                                        ? 'bg-amber-600 text-stone-950'
                                        : 'text-stone-400 hover:text-stone-100'
                                }`}
                            >
                                <HelpCircle size={14} />
                                <span>Catálogo</span>
                            </button>
                        </div>

                        {/* Barra de Progresso Geral */}
                        <div className="hidden lg:flex flex-col items-end">
                            <span className="text-[10px] text-stone-400 font-bold">
                                Conquistas da Árvore
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                                <div className="w-28 bg-stone-800 h-2 rounded overflow-hidden border border-stone-700">
                                    <div
                                        className="bg-amber-600 h-full rounded transition-all duration-700"
                                        style={{ width: `${treePercentage}%` }}
                                    />
                                </div>
                                <span className="text-sm tabular-nums font-bold text-stone-200">
                                    {unlockedTreeCount}/{totalTreeNodes}
                                </span>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="text-stone-400 hover:text-stone-100 transition-colors duration-200 p-1.5 rounded hover:bg-stone-800"
                            aria-label="Fechar"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Conteúdo Dinâmico com Scroll */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 relative z-10 custom-scrollbar space-y-8">
                    {viewMode === 'tree' ? (
                        <>
                            <EmpireFlowPanel
                                input={{ ...state, ...flowMetrics }}
                                onNavigate={onNavigate ? handleNavigate : undefined}
                            />

                            {/* ========================================================================= */}
                            {/* 1. LINHA SUPERIOR (FLUXO PRINCIPAL) */}
                            {/* ========================================================================= */}
                            <section className="space-y-4">
                                <div className="flex items-center justify-between border-b border-stone-700 pb-2.5">
                                    <div className="flex items-center gap-2">
                                        <span className="flex h-2.5 w-2.5 rounded-full bg-amber-500" />
                                        <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
                                            Linha Superior (Fluxo Principal)
                                        </h3>
                                    </div>
                                    <span className="text-[11px] text-stone-400 font-medium">
                                        Torre infinita Vila Boss mundial
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative">
                                    {mainNodes.map((node, idx) => (
                                        <React.Fragment key={node.id}>
                                            <ProgressionNodeCard
                                                node={node}
                                                stepNumber={idx + 1}
                                                theme="gold"
                                                onNavigate={handleNavigate}
                                            />
                                        </React.Fragment>
                                    ))}
                                </div>
                            </section>

                            {/* Separador e Indicador de Bifurcação Central */}
                            <div className="relative py-2">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-dashed border-stone-700" />
                                </div>
                                <div className="relative flex justify-center">
                                    <span className="bg-stone-950 px-4 py-1.5 rounded border border-stone-700 text-[11px] font-bold text-stone-400 flex items-center gap-2">
                                        <ArrowDown size={13} className="text-stone-200" />
                                        Bifurcação Estratégica (A partir da Vila)
                                        <ArrowDown size={13} className="text-stone-200" />
                                    </span>
                                </div>
                            </div>

                            {/* ========================================================================= */}
                            {/* RAMIFICAÇÕES: ESQUERDA (GUILDAS) E DIREITA (BACKROOM / CIÊNCIA / ESPAÇO) */}
                            {/* ========================================================================= */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                                {/* RAMIFICAÇÃO ESQUERDA: Vila → Guildas → GVG & Conquista do Andar */}
                                <section className="bg-stone-900 border border-stone-700 rounded p-5 sm:p-6 relative overflow-hidden space-y-5">

                                    <div className="flex items-center justify-between border-b border-stone-700 pb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded bg-stone-900 text-stone-200">
                                                <Shield size={16} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-stone-200">
                                                    Ramificação Esquerda
                                                </h4>
                                                <p className="text-[11px] text-stone-400">Vila Guildas</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-stone-200 border border-stone-700">
                                            Aliança de Guerra
                                        </span>
                                    </div>

                                    {/* Raiz da ramificação: Guildas */}
                                    <div className="space-y-4">
                                        {leftNodes.filter(n => n.id === 'guilds').map(node => (
                                            <ProgressionNodeCard
                                                key={node.id}
                                                node={node}
                                                theme="blue"
                                                onNavigate={handleNavigate}
                                            />
                                        ))}

                                        {/* Sub-nós de Guildas: GVG e Conquista do Andar */}
                                        <div className="pl-4 border-l-2 border-stone-700 space-y-3 pt-1">
                                            <div className="text-[10px] font-bold text-stone-200 flex items-center gap-1.5">
                                                <ArrowRight size={12} className="text-stone-200" />
                                                Evolução da Guilda:
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {leftNodes.filter(n => n.id !== 'guilds').map(node => (
                                                    <ProgressionNodeCard
                                                        key={node.id}
                                                        node={node}
                                                        theme="blue"
                                                        compact
                                                        onNavigate={handleNavigate}
                                                    />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* RAMIFICAÇÃO DIREITA: Vila → Backroom → Conquista / Tecnologia → Indústria → Galáxia */}
                                <section className="bg-stone-900 border border-stone-700 rounded p-5 sm:p-6 relative overflow-hidden space-y-5">

                                    <div className="flex items-center justify-between border-b border-stone-700 pb-3">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded bg-stone-900 text-stone-200">
                                                <Swords size={16} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-bold text-stone-200">
                                                    Ramificação Direita
                                                </h4>
                                                <p className="text-[11px] text-stone-400">Vila Backroom</p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-stone-200 border border-stone-700">
                                            Ciência & Cosmos
                                        </span>
                                    </div>

                                    {/* Raiz da ramificação: Backroom */}
                                    <div className="space-y-4">
                                        {rightNodes.filter(n => n.id === 'backroom').map(node => (
                                            <ProgressionNodeCard
                                                key={node.id}
                                                node={node}
                                                theme="purple"
                                                onNavigate={handleNavigate}
                                            />
                                        ))}

                                        {/* Sub-ramificações de Backroom */}
                                        <div className="pl-4 border-l-2 border-stone-700 space-y-4 pt-1">
                                            {/* Ramo 1: Conquista do Andar do Limiar */}
                                            <div>
                                                <div className="text-[10px] font-bold text-stone-200 mb-2 flex items-center gap-1.5">
                                                    <ArrowRight size={12} className="text-stone-200" />
                                                    Exploração de Níveis:
                                                </div>
                                                {rightNodes.filter(n => n.id === 'backrooms_conquest').map(node => (
                                                    <ProgressionNodeCard
                                                        key={node.id}
                                                        node={node}
                                                        theme="purple"
                                                        compact
                                                        onNavigate={handleNavigate}
                                                    />
                                                ))}
                                            </div>

                                            {/* Ramo 2: Tecnologia → Indústria → Galáxia */}
                                            <div>
                                                <div className="text-[10px] font-bold text-stone-200 mb-2 flex items-center gap-1.5">
                                                    <ArrowRight size={12} className="text-stone-200" />
                                                    Cadeia Tecnológica & Espacial:
                                                </div>
                                                <div className="space-y-2.5">
                                                    {rightNodes.filter(n => ['backrooms_tech', 'industry', 'galaxy'].includes(n.id)).map((node, idx) => (
                                                        <React.Fragment key={node.id}>
                                                            <ProgressionNodeCard
                                                                node={node}
                                                                theme="purple"
                                                                compact
                                                                onNavigate={handleNavigate}
                                                            />
                                                            {idx < 2 && (
                                                                <div className="flex justify-center py-0.5 text-stone-400">
                                                                    <ArrowDown size={14} className="text-stone-300" />
                                                                </div>
                                                            )}
                                                        </React.Fragment>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        </>
                    ) : (
                        /* ========================================================================= */
                        /* 2. CATÁLOGO COMPLETO DE RECURSOS (VISÃO CLÁSSICA) */
                        /* ========================================================================= */
                        <div className="space-y-4">
                            <div className="flex items-center justify-between border-b border-stone-700 pb-3">
                                <div>
                                    <h3 className="text-base font-bold text-stone-100">Catálogo Geral de Recursos</h3>
                                    <p className="text-xs text-stone-400">Lista exaustiva de todos os sistemas, edifícios e mecânicas auxiliares</p>
                                </div>
                                <span className="text-xs tabular-nums font-bold text-stone-200">
                                    {unlockedCatalogCount} / {totalCatalogFeatures} Ativos
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {FEATURES_LIST.map((feature, idx) => {
                                    const isUnlocked = feature.checkUnlocked(state);
                                    const progress = feature.getProgress(state);

                                    return (
                                        <div
                                            key={feature.id}
                                            className={`p-4 rounded border transition-colors flex items-center justify-between gap-4 ${
                                                isUnlocked
                                                    ? 'bg-stone-900 border-stone-700 hover:border-stone-500'
                                                    : 'bg-stone-950 border-stone-700 opacity-60'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-9 h-9 rounded flex items-center justify-center text-lg ${
                                                    isUnlocked ? 'bg-stone-900 text-emerald-400' : 'bg-stone-900 text-stone-400'
                                                }`}>
                                                    <UiIcon glyph={feature.icon} size={20} />
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <h4 className="text-sm font-bold text-stone-100">{feature.name}</h4>
                                                        <span className="text-[10px] text-stone-400 tabular-nums">#{idx + 1}</span>
                                                    </div>
                                                    <p className="text-xs text-stone-400 line-clamp-1">{feature.description}</p>
                                                </div>
                                            </div>

                                            <div className="text-right min-w-[130px]">
                                                {isUnlocked ? (
                                                    <span className="text-[10px] text-emerald-400 font-bold flex items-center justify-end gap-1">
                                                        <CheckCircle2 size={12} /> Liberado
                                                    </span>
                                                ) : (
                                                    <div>
                                                        <span className="text-[10px] text-stone-300 font-medium block">
                                                            {feature.unlockRequirementText}
                                                        </span>
                                                        {progress.max > 1 && (
                                                            <div className="w-full bg-stone-900 h-1.5 rounded overflow-hidden mt-1">
                                                                <div
                                                                    className="bg-amber-600 h-full rounded"
                                                                    style={{ width: `${progress.percentage}%` }}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Informativo */}
                <div className="border-t border-stone-700 px-6 sm:px-8 py-3.5 bg-stone-950 text-center flex items-center justify-between text-xs text-stone-400 relative z-10">
                    <div className="flex items-center gap-2">
                        <Trophy size={14} className="text-stone-300" />
                        <span>Avance na Torre e na Vila para expandir as ramificações de Guildas e Limiar.</span>
                    </div>
                    <span className="tabular-nums text-[11px] text-stone-400 hidden sm:inline">
                        Esquema de Progressão v2.0
                    </span>
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="book" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 transition-colors duration-300 p-2 sm:p-4 tabular-nums">
            {content}
        </div>
    );
};

// =========================================================================
// SUB-COMPONENTE: CARD DO NÓ DE PROGRESSÃO (ÁRVORE)
// =========================================================================
interface ProgressionNodeCardProps {
    node: EvaluatedProgressionNode;
    stepNumber?: number;
    theme?: 'gold' | 'blue' | 'purple';
    compact?: boolean;
    onNavigate?: (destination?: string) => void;
}

const ProgressionNodeCard: React.FC<ProgressionNodeCardProps> = ({
    node,
    stepNumber,
    theme = 'gold',
    compact = false,
    onNavigate
}) => {
    const isUnlocked = node.isUnlocked;
    const inProgress = node.status === 'in_progress';

    // Definição das cores por tema
    const borderColors = {
        gold: isUnlocked
            ? 'border-stone-700 bg-stone-900'
            : inProgress
                ? 'border-stone-700 bg-stone-900'
                : 'border-stone-700 bg-stone-900 opacity-60',
        blue: isUnlocked
            ? 'border-stone-700 bg-stone-900'
            : inProgress
                ? 'border-stone-700 bg-stone-900'
                : 'border-stone-700 bg-stone-900 opacity-60',
        purple: isUnlocked
            ? 'border-stone-700 bg-stone-900'
            : inProgress
                ? 'border-stone-700 bg-stone-900'
                : 'border-stone-700 bg-stone-900 opacity-60'
    };

    return (
        <div
            className={`rounded border p-4 transition-colors duration-300 relative group flex flex-col justify-between ${
                borderColors[theme]
            } ${compact ? 'py-3' : 'p-4'}`}
        >
            {/* Linha Superior do Card: Ícone, Título e Badge de Status */}
            <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                        <div
                            className={`w-10 h-10 rounded flex items-center justify-center text-xl ${
                                isUnlocked
                                    ? 'bg-stone-800 text-stone-100'
                                    : 'bg-stone-900 text-stone-400'
                            }`}
                        >
                            <UiIcon glyph={node.icon} size={20} />
                        </div>
                        <div>
                            <div className="flex items-center gap-1.5">
                                <h4 className={`font-bold ${compact ? 'text-sm' : 'text-base'} ${
                                    isUnlocked ? 'text-stone-100' : 'text-stone-300'
                                }`}>
                                    {node.shortName}
                                </h4>
                                {stepNumber && (
                                    <span className="text-[10px] text-stone-400 tabular-nums font-bold">
                                        #{stepNumber}
                                    </span>
                                )}
                            </div>
                            <span className="text-[11px] text-stone-400 block leading-tight font-medium">
                                {node.name}
                            </span>
                        </div>
                    </div>

                    {/* Badge do Status */}
                    {isUnlocked ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-emerald-400 border border-stone-700 flex items-center gap-1">
                            <Sparkles size={9} /> Ativo
                        </span>
                    ) : inProgress ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-900 text-stone-200 border border-stone-700 flex items-center gap-1">
                            Em Foco
                        </span>
                    ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-stone-800 text-stone-400 border border-stone-700 flex items-center gap-1">
                            <Lock size={9} /> Bloqueado
                        </span>
                    )}
                </div>

                {/* Descrição resumida */}
                {!compact && (
                    <p className="text-xs text-stone-400 leading-relaxed mb-3">
                        {node.description}
                    </p>
                )}
            </div>

            {/* Parte Inferior: Requisitos, Progresso e Ação */}
            <div className="mt-2 pt-2 border-t border-stone-700 space-y-2">
                {!isUnlocked ? (
                    <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-stone-400 font-medium">Requisito:</span>
                            <span className="text-stone-200 tabular-nums font-semibold text-[10px]">
                                {node.unlockRequirementText}
                            </span>
                        </div>
                        {node.progress.max > 1 && (
                            <div>
                                <div className="flex justify-between text-[10px] text-stone-400 tabular-nums mb-0.5">
                                    <span>Progresso</span>
                                    <span>{node.progress.current} / {node.progress.max}</span>
                                </div>
                                <div className="w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700">
                                    <div
                                        className="bg-amber-600 h-full rounded transition-all duration-500"
                                        style={{ width: `${node.progress.percentage}%` }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 size={11} /> Mecânica Pronta
                        </span>
                        {node.navigationTarget && onNavigate && (
                            <button
                                onClick={() => onNavigate(node.navigationTarget)}
                                className="text-[10px] font-bold px-2.5 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-200 hover:text-stone-100 transition-colors flex items-center gap-1 border border-stone-700"
                            >
                                <span>Acessar</span>
                                <ExternalLink size={10} />
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
