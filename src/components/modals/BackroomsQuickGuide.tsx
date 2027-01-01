import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';

export interface BackroomsTabDescription {
    title: string;
    summary: string;
}

export const TAB_DESCRIPTIONS: Record<string, BackroomsTabDescription> = {
    exploradores: {
        title: 'Esquadrão',
        summary: 'Aloque guardas, pesquisadores e exploradores nos setores. Cada um trabalha sozinho.',
    },
    entidades: {
        title: 'Bestiário',
        summary: 'A equipe contém as criaturas que aparecem. Cada uma dá um bônus e libera o estudo de tecnologias.',
    },
    sitio19: {
        title: 'Sítio-19',
        summary: 'Mantenha anomalias presas com a energia da Indústria e transforme itens no SCP-914.',
    },
    laplace: {
        title: 'Laplace',
        summary: 'Peça ajuda ao Laplace para a expedição e acompanhe o papel dele na M.E.G.',
    },
    conquista: {
        title: 'Fortificações',
        summary: 'Reforce o Posto Avançado para reduzir danos e conter invasões dimensionais.',
    },
    noclip: {
        title: 'Salas Secretas',
        summary: 'Expedições especiais de alto impacto: cura total (Poolrooms) ou loot raro.',
    },
    instabilidade: {
        title: 'Fendas & Vila',
        summary: 'Monitore a instabilidade da membrana e neutralize ameaças ligadas à Vila.',
    },
    techTree: {
        title: 'Tech Tree',
        summary: 'Cada tecnologia nasce do estudo de uma criatura que a equipe já conteve.',
    },
    marcos: {
        title: 'Marcos',
        summary: 'Resgate recompensas permanentes ao atingir andares específicos (1 a 100).',
    },
    contrabando: {
        title: 'Contrabando',
        summary: 'Despache comboios de risco em troca de ouro e Marcas do Caos.',
    },
    deepDive: {
        title: 'Deep-Dive',
        summary: 'Desça cinco salas com seus heróis em troca de sucata, peças e relíquias.',
    },
};

export const GEAR_META: Array<{
    key: 'flashlight' | 'suit' | 'tracker';
    effect: string;
}> = [
    { key: 'flashlight', effect: '+Coleta e dano' },
    { key: 'suit', effect: '+Defesa' },
    { key: 'tracker', effect: '-Sanidade' },
];

export const getGearUpgradeCost = (level: number): number | null => {
    if (!Number.isFinite(level) || level < 0 || level >= 3) {
        return null;
    }
    return (Math.floor(level) + 1) * 15;
};

const QUICK_STEPS = [
    {
        step: '1',
        title: 'Alocar',
        text: 'Guardas avançam os andares e escoltam. Pesquisadores coletam e estudam. Exploradores reconhecem o setor.',
    },
    {
        step: '2',
        title: 'Sobreviver',
        text: 'A equipe descansa e volta ao setor sozinha. Pesquisador sem guarda pode se perder; um explorador vai buscá-lo.',
    },
    {
        step: '3',
        title: 'Equipar e Evoluir',
        text: 'Melhore a luz, a roupa e o guia de cada agente com sucata. Cada era libera equipamento melhor.',
    },
    {
        step: '4',
        title: 'Pesquisar e Capturar',
        text: 'Gaste Peças de Anomalia na Tech Tree e no Bestiário para liberar bônus permanentes no jogo.',
    },
];

export interface BackroomsQuickGuideProps {
    activeTab: string;
    currentFloor?: number;
    defaultExpanded?: boolean;
}

export const BackroomsQuickGuide: React.FC<BackroomsQuickGuideProps> = ({
    activeTab,
    currentFloor = 1,
    defaultExpanded,
}) => {
    const [expanded, setExpanded] = useState<boolean>(
        defaultExpanded !== undefined ? defaultExpanded : currentFloor <= 2
    );

    const tabInfo = TAB_DESCRIPTIONS[activeTab] ?? {
        title: 'Terminal M.E.G.',
        summary: 'Gerencie agentes, recursos e pesquisas do Limiar.',
    };

    return (
        <section
            data-testid="backrooms-quick-guide"
            className="mx-3 md:mx-4 mt-3 bg-stone-900 border border-stone-700 rounded text-stone-200"
        >
            <div className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="flex items-center gap-2 min-w-0 text-[11px]">
                    <Info size={14} className="text-amber-500 flex-shrink-0" aria-hidden />
                    <span className="font-bold text-stone-100 whitespace-nowrap">{tabInfo.title}:</span>
                    <span className="text-stone-300 truncate">{tabInfo.summary}</span>
                </div>
                <button
                    type="button"
                    data-testid="toggle-backrooms-guide"
                    onClick={() => setExpanded(prev => !prev)}
                    aria-expanded={expanded}
                    className="flex-shrink-0 px-2 py-1 rounded border border-stone-700 bg-stone-950 hover:bg-stone-800 text-[10px] font-semibold text-stone-200 flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                    <span>{expanded ? 'Ocultar guia' : 'Como funciona?'}</span>
                    {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>
            </div>

            {expanded && (
                <div
                    data-testid="backrooms-quick-guide-steps"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-800 border-t border-stone-800 text-[10px]"
                >
                    {QUICK_STEPS.map(item => (
                        <div key={item.step} className="p-2.5 flex flex-col gap-1">
                            <div className="flex items-center gap-1.5 font-bold text-stone-100">
                                <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-amber-600 text-stone-950 text-[10px] tabular-nums">
                                    {item.step}
                                </span>
                                <span>{item.title}</span>
                            </div>
                            <p className="text-stone-400 leading-snug">{item.text}</p>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
};
