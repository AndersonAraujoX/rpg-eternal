import React from 'react';
import { 
    Award, Shield, Flame, Zap, Compass, Sparkles, CheckCircle2, Lock, 
    TrendingUp, Swords, Fish, Pickaxe, Dices, Sprout, Skull
} from 'lucide-react';
import { calculateBackroomsTechnology } from '../../engine/backroomsTechnology';

export interface BackroomsMilestonesProps {
    floor: number;
    isUnlocked?: boolean;
}

interface MilestoneDef {
    floor: number;
    title: string;
    description: string;
    effect: string;
    category: 'Combate' | 'Guilda' | 'Minijogos' | 'Cosmic';
    icon: React.ReactNode;
    color: string;
}

const MILESTONES_LIST: MilestoneDef[] = [
    {
        floor: 2,
        title: 'Sifão Criogênico',
        description: 'Drena a resistência elemental das anomalias liminares.',
        effect: '-25% Resistência ao Gelo de Inimigos',
        category: 'Combate',
        icon: <Flame size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 10,
        title: 'Isca de Almond Water',
        description: 'Utiliza néctar de amêndoa para atrair peixes míticos.',
        effect: '+15% Chance de Pesca Lendária',
        category: 'Minijogos',
        icon: <Fish size={16} />,
        color: 'text-emerald-400 border-stone-700 bg-stone-900'
    },
    {
        floor: 18,
        title: 'Estandarte de Combate M.E.G.',
        description: 'Bandeira tática para defesa territorial em guerras.',
        effect: '+5% de defesa em todos os seus territórios',
        category: 'Guilda',
        icon: <Shield size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 30,
        title: 'Injetor de Ocultamento Quântico',
        description: 'Campos de invisibilidade que amplificam o impacto crítico.',
        effect: '+100% Dano Crítico ao Atacar em Furtividade',
        category: 'Combate',
        icon: <Swords size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 38,
        title: 'Sobrecarga de Pulso Cinético',
        description: 'Vibrações ressonantes que duplicam impactos minerais.',
        effect: 'Dobra o acúmulo de combo no Mining Clicker (2x)',
        category: 'Minijogos',
        icon: <Pickaxe size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 45,
        title: 'Gerador de Escudo Territorial',
        description: 'Bateria de campo de força avançado para esquadrões de guilda.',
        effect: '+15% de defesa em todos os seus territórios',
        category: 'Guilda',
        icon: <Shield size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 55,
        title: 'Acelerador Temporal da Realidade',
        description: 'Distorce os segundos para recarga quase instantânea de magias.',
        effect: '-30% Tempo de Recarga das Habilidades de Heróis',
        category: 'Combate',
        icon: <Zap size={16} />,
        color: 'text-yellow-400 border-stone-700 bg-stone-900'
    },
    {
        floor: 65,
        title: 'Sorte Estabilizada por Dados',
        description: 'Previsão quântica de probabilidades de cassino e apostas.',
        effect: '+12% Modificador de Sorte no Dice Game',
        category: 'Minijogos',
        icon: <Dices size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 72,
        title: 'Drones de Cerco GvG',
        description: 'Aparelhos automatizados que abrem caminhos rápidos em território hostil.',
        effect: '+20% Aceleração de Expedições de Guilda',
        category: 'Guilda',
        icon: <Compass size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 85,
        title: 'Supercompressor de Matéria Escura',
        description: 'Armazena vácuo denso para detonações singulares em combate.',
        effect: '10% de Chance de Explosão de Vácuo em Ataques',
        category: 'Combate',
        icon: <Sparkles size={16} />,
        color: 'text-stone-200 border-stone-700 bg-stone-900'
    },
    {
        floor: 92,
        title: 'Solo Hipercorrompido do Vazio',
        description: 'Nutrientes de dimensões esquecidas que revitalizam a botânica.',
        effect: 'Desbloqueia aprimoramentos do Vazio no Jardim Místico',
        category: 'Minijogos',
        icon: <Sprout size={16} />,
        color: 'text-emerald-400 border-stone-700 bg-stone-900'
    },
    {
        floor: 100,
        title: 'Protocolo de Comando de Titãs',
        description: 'Acesso total à autoridade suprema contra monstros cósmicos.',
        effect: '+20% Dano Adicional contra Chefes Mundiais (World Boss)',
        category: 'Combate',
        icon: <Skull size={16} />,
        color: 'text-red-400 border-red-800 bg-red-950'
    }
];

export const BackroomsMilestones: React.FC<BackroomsMilestonesProps> = ({
    floor,
    isUnlocked = true
}) => {
    const techData = calculateBackroomsTechnology(floor, isUnlocked);
    const { scalars } = techData;

    const unlockedCount = MILESTONES_LIST.filter(m => floor >= m.floor).length;
    const totalCount = MILESTONES_LIST.length;
    const nextMilestone = MILESTONES_LIST.find(m => floor < m.floor);

    return (
        <div className="flex flex-col gap-5 tabular-nums text-stone-300">
            {/* Continuous Scalars Section */}
            <div className="bg-stone-900 border border-stone-700 rounded p-4 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-stone-700 pb-2">
                    <div className="flex items-center gap-2">
                        <TrendingUp size={18} className="text-stone-200" />
                        <h3 className="text-xs md:text-sm font-bold text-stone-200">
                            Escalares Contínuos Globais (Andar {floor}/100)
                        </h3>
                    </div>
                    <span className="text-[10px] text-stone-300 font-bold bg-stone-950 px-2 py-0.5 rounded border border-stone-700">
                        Crescimento Passivo por Profundidade
                    </span>
                </div>

                {/* 3 Scalar Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Elemental Damage */}
                    <div className="bg-stone-950 border border-red-800 p-3 rounded flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-[10px] text-red-400 font-bold">
                            <span>Dano Elemental Global</span>
                            <span className="text-xs text-red-300 font-bold">+{(scalars.globalElementalDamage * 100).toFixed(2)}%</span>
                        </div>
                        <div className="w-full bg-red-950 h-2 rounded overflow-hidden border border-red-800 p-0.5">
                            <div 
                                className="bg-red-600 h-full rounded transition-all duration-300"
                                style={{ width: `${Math.min(100, (scalars.globalElementalDamage / 0.25) * 100)}%` }}
                            />
                        </div>
                        <span className="text-[10px] text-red-400">Máximo: +25.0% no Andar 100</span>
                    </div>

                    {/* Industrial Speed */}
                    <div className="bg-stone-950 border border-stone-700 p-3 rounded flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-[10px] text-stone-200 font-bold">
                            <span>Velocidade Industrial</span>
                            <span className="text-xs text-stone-200 font-bold">+{(scalars.industrialSpeed * 100).toFixed(2)}%</span>
                        </div>
                        <div className="w-full bg-stone-900 h-2 rounded overflow-hidden border border-stone-700 p-0.5">
                            <div 
                                className="bg-amber-600 h-full rounded transition-all duration-300"
                                style={{ width: `${Math.min(100, (scalars.industrialSpeed / 0.50) * 100)}%` }}
                            />
                        </div>
                        <span className="text-[10px] text-stone-300">Máximo: +50.0% no Andar 100</span>
                    </div>

                    {/* Offline Gold */}
                    <div className="bg-stone-950 border border-stone-700 p-3 rounded flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-[10px] text-yellow-400 font-bold">
                            <span>Ouro Offline Passivo</span>
                            <span className="text-xs text-yellow-400 font-bold">+{(scalars.offlineGoldBonus * 100).toFixed(2)}%</span>
                        </div>
                        <div className="w-full bg-stone-900 h-2 rounded overflow-hidden border border-stone-700 p-0.5">
                            <div 
                                className="bg-yellow-400 h-full rounded transition-all duration-300"
                                style={{ width: `${Math.min(100, (scalars.offlineGoldBonus / 0.30) * 100)}%` }}
                            />
                        </div>
                        <span className="text-[10px] text-yellow-400">Máximo: +30.0% no Andar 100</span>
                    </div>
                </div>
            </div>

            {/* Milestones Header & Next Milestone Preview */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-2">
                    <Award size={18} className="text-stone-200" />
                    <h3 className="text-xs md:text-sm font-bold text-stone-200">
                        Marcos de Exploração Liminar ({unlockedCount}/{totalCount} Desbloqueados)
                    </h3>
                </div>

                {nextMilestone && (
                    <div className="bg-stone-900 border border-stone-700 px-3 py-1 rounded flex items-center gap-2 text-[10px]">
                        <span className="text-stone-200 font-bold">Próximo Marco:</span>
                        <span className="text-stone-200 font-bold">Andar {nextMilestone.floor}</span>
                        <span className="text-stone-300">({nextMilestone.title})</span>
                    </div>
                )}
            </div>

            {/* Milestones Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[55vh] overflow-y-auto custom-scroll pr-1">
                {MILESTONES_LIST.map(milestone => {
                    const isPassed = floor >= milestone.floor;

                    return (
                        <div
                            key={milestone.floor}
                            className={`rounded border-2 p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                                isPassed
                                    ? 'border-stone-700 bg-stone-900'
                                    : 'border-stone-700 bg-stone-950 opacity-60'
                            }`}
                        >
                            {/* Card Header */}
                            <div className="flex justify-between items-start gap-2">
                                <div className="flex items-center gap-2">
                                    <div className={`p-1.5 rounded border ${isPassed ? 'border-emerald-600 bg-stone-900 text-emerald-400' : 'border-stone-700 bg-stone-950 text-stone-400'}`}>
                                        {milestone.icon}
                                    </div>
                                    <div>
                                        <h4 className={`text-xs font-bold ${isPassed ? 'text-emerald-400' : 'text-stone-400'}`}>
                                            {milestone.title}
                                        </h4>
                                        <span className="text-[10px] text-stone-300 font-semibold">
                                            {milestone.category}
                                        </span>
                                    </div>
                                </div>

                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 ${
                                    isPassed
                                        ? 'bg-stone-900 text-emerald-400 border-emerald-600'
                                        : 'bg-stone-950 text-stone-400 border-stone-700'
                                }`}>
                                    {isPassed ? <CheckCircle2 size={10} /> : <Lock size={10} />}
                                    Andar {milestone.floor}
                                </span>
                            </div>

                            {/* Description */}
                            <p className="text-[10px] text-stone-300 leading-relaxed min-h-[32px]">
                                {milestone.description}
                            </p>

                            {/* Effect Pill */}
                            <div className={`p-2 rounded border text-[10px] font-bold flex items-center gap-1.5 ${
                                isPassed
                                    ? 'bg-stone-950 border-stone-700 text-emerald-400'
                                    : 'bg-stone-950 border-stone-700 text-stone-400'
                            }`}>
                                <Sparkles size={11} className={isPassed ? 'text-emerald-400 flex-shrink-0' : 'text-stone-400 flex-shrink-0'} />
                                <span>{milestone.effect}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
