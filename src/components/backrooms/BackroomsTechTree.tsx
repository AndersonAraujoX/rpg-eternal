import type { LucideIcon } from 'lucide-react';
import React, { useState, useMemo } from 'react';
import { Cpu, CheckCircle2, Lock, Sparkles, Zap, Search, Layers, Compass, Atom, Rocket, Eye, Castle, Settings, Monitor, Microscope, Orbit, FlaskConical, Sprout, Pickaxe, Wind, Factory, Mountain, RadioTower, Radiation, Bot, Laptop, TestTube, Satellite, CircuitBoard, Shield, Gauge, Gem, CircleDot, EyeOff, Dna, Landmark, Wrench, Droplets, Bug } from 'lucide-react';
import type { BackroomsResearch, BackroomsResources, ContainedEntity } from '../../engine/backrooms';
import { BACKROOMS_ENTITIES, BACKROOMS_RESEARCHES } from '../../engine/backrooms';
import { getStudiedCost, getStudyDiscount } from '../../engine/megSquadRoles';
import { getMissingCreature } from '../../engine/megContainment';
import { getIndustryUnlockText } from '../../engine/industryMachines';

const MachinesLine: React.FC<{ techId: string }> = ({ techId }) => {
    const text = getIndustryUnlockText(techId);
    return text ? <p className="text-[10px] text-stone-300 leading-snug"><b>Na Indústria:</b> {text}.</p> : null;
};

export interface BackroomsTechTreeProps {
    floor: number;
    resources: BackroomsResources;
    unlockedTechs: string[];
    containedEntities?: ContainedEntity[];
    onShowCreatures?: () => void;
    onResearchTech: (techId: string) => void;
    /** Estudo dos pesquisadores, de 0 a 100 */
    study?: number;
}

// Visual metadata for Era branding and categories
const ERA_CONFIG: Record<string, { icon: LucideIcon; color: string; border: string; bg: string; accent: string; label: string }> = {
    'Era Medieval': {
        icon: Castle,
        color: 'text-stone-200',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#d97706',
        label: 'Era 1: Medieval'
    },
    'Era Industrial & Vapor': {
        icon: Settings,
        color: 'text-stone-200',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#ea580c',
        label: 'Era 2: Industrial'
    },
    'Era Atômica & Digital': {
        icon: Monitor,
        color: 'text-emerald-400',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#10b981',
        label: 'Era 3: Atômica'
    },
    'Era Quântica & Fusão': {
        icon: Microscope,
        color: 'text-stone-200',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#06b6d4',
        label: 'Era 4: Quântica'
    },
    'Era Espacial': {
        icon: Rocket,
        color: 'text-stone-200',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#6366f1',
        label: 'Era 5: Espacial'
    },
    'Era Inter-Dimensional': {
        icon: Orbit,
        color: 'text-stone-200',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#c026d3',
        label: 'Era 6: Inter-Dimensional'
    },
    'Inovações Liminares': {
        icon: Orbit,
        color: 'text-stone-200',
        border: 'border-stone-700',
        bg: 'bg-stone-900',
        accent: '#f43f5e',
        label: 'Era 7: Inovações Liminares'
    }
};

// Tech icons and categories
const TECH_META: Record<string, { icon: LucideIcon; category: 'Economia' | 'Combate' | 'Exploração' | 'Cósmico'; targetModule: 'industry' | 'galaxy' | 'combat' | 'economy' | 'cosmic' }> = {
    alchemical_distill: { icon: FlaskConical, category: 'Exploração', targetModule: 'economy' },
    cult_rotation: { icon: Sprout, category: 'Economia', targetModule: 'economy' },
    iron_metallurgy: { icon: Pickaxe, category: 'Economia', targetModule: 'economy' },
    windmills: { icon: Wind, category: 'Economia', targetModule: 'economy' },
    steam_engine: { icon: Factory, category: 'Economia', targetModule: 'economy' },
    superconductors_liminal: { icon: Zap, category: 'Economia', targetModule: 'industry' },
    large_mining: { icon: Mountain, category: 'Economia', targetModule: 'economy' },
    liminal_beacons: { icon: RadioTower, category: 'Economia', targetModule: 'industry' },
    fission_nuclear: { icon: Radiation, category: 'Combate', targetModule: 'combat' },
    quantum_automation: { icon: Bot, category: 'Economia', targetModule: 'industry' },
    silicon_network: { icon: Laptop, category: 'Combate', targetModule: 'combat' },
    dimensional_science_pack: { icon: TestTube, category: 'Economia', targetModule: 'industry' },
    cosmic_radar: { icon: Satellite, category: 'Exploração', targetModule: 'galaxy' },
    clean_fusion: { icon: Zap, category: 'Economia', targetModule: 'economy' },
    quantum_computing: { icon: CircuitBoard, category: 'Combate', targetModule: 'combat' },
    antimatter_reactor: { icon: Atom, category: 'Economia', targetModule: 'industry' },
    hyperdense_alloy_hull: { icon: Shield, category: 'Cósmico', targetModule: 'galaxy' },
    antimatter_prop: { icon: Gauge, category: 'Cósmico', targetModule: 'galaxy' },
    asteroid_mining: { icon: Gem, category: 'Cósmico', targetModule: 'galaxy' },
    space_warp: { icon: Orbit, category: 'Cósmico', targetModule: 'galaxy' },
    stellar_void_portal: { icon: Orbit, category: 'Cósmico', targetModule: 'galaxy' },
    vacuum_siphon: { icon: CircleDot, category: 'Cósmico', targetModule: 'cosmic' },
    dimensional_singularity: { icon: Eye, category: 'Cósmico', targetModule: 'cosmic' },
    tech_black_market: { icon: EyeOff, category: 'Economia', targetModule: 'economy' },
    tech_deep_dive: { icon: Compass, category: 'Exploração', targetModule: 'combat' },
    tech_pet_bioengineering: { icon: Dna, category: 'Exploração', targetModule: 'economy' },
    tech_colosseum: { icon: Landmark, category: 'Combate', targetModule: 'combat' },
    tech_cosmic_fleets: { icon: Rocket, category: 'Cósmico', targetModule: 'galaxy' }
};

// Tech branch lineage / flow connections
const TECH_FLOW: { from: string; to: string }[] = [
    { from: 'iron_metallurgy', to: 'windmills' },
    { from: 'windmills', to: 'steam_engine' },
    { from: 'steam_engine', to: 'superconductors_liminal' },
    { from: 'superconductors_liminal', to: 'large_mining' },
    { from: 'large_mining', to: 'liminal_beacons' },
    { from: 'liminal_beacons', to: 'fission_nuclear' },
    { from: 'fission_nuclear', to: 'quantum_automation' },
    { from: 'quantum_automation', to: 'silicon_network' },
    { from: 'silicon_network', to: 'dimensional_science_pack' },
    { from: 'dimensional_science_pack', to: 'cosmic_radar' },
    { from: 'cosmic_radar', to: 'clean_fusion' },
    { from: 'clean_fusion', to: 'quantum_computing' },
    { from: 'quantum_computing', to: 'antimatter_reactor' },
    { from: 'antimatter_reactor', to: 'hyperdense_alloy_hull' },
    { from: 'hyperdense_alloy_hull', to: 'antimatter_prop' },
    { from: 'antimatter_prop', to: 'asteroid_mining' },
    { from: 'asteroid_mining', to: 'space_warp' },
    { from: 'space_warp', to: 'stellar_void_portal' },
    { from: 'stellar_void_portal', to: 'vacuum_siphon' },
    { from: 'superconductors_liminal', to: 'tech_black_market' },
    { from: 'tech_black_market', to: 'tech_deep_dive' },
    { from: 'tech_deep_dive', to: 'tech_pet_bioengineering' },
    { from: 'tech_pet_bioengineering', to: 'tech_colosseum' },
    { from: 'space_warp', to: 'tech_cosmic_fleets' },
    { from: 'tech_colosseum', to: 'tech_cosmic_fleets' },
    { from: 'vacuum_siphon', to: 'dimensional_singularity' }
];

export const BackroomsTechTree: React.FC<BackroomsTechTreeProps> = ({
    floor,
    resources,
    unlockedTechs,
    study = 0,
    containedEntities = [],
    onShowCreatures,
    onResearchTech
}) => {
    // Os custos já aparecem com o desconto do estudo
    const researches = useMemo(() => BACKROOMS_RESEARCHES.map(t => ({ ...t, cost: getStudiedCost(t.cost, study) })), [study]);
    const discount = Math.round(getStudyDiscount(study) * 100);
    const [viewMode, setViewMode] = useState<'tree' | 'matrix'>('tree');
    const [selectedEra, setSelectedEra] = useState<string>('all');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [selectedTechId, setSelectedTechId] = useState<string>(researches[0]?.id || '');

    const eras = Object.keys(ERA_CONFIG);

    // Selected tech object
    const selectedTech = useMemo(() => {
        return researches.find(t => t.id === selectedTechId) || researches[0];
    }, [researches, selectedTechId]);

    // Progress statistics
    const totalTechs = researches.length;
    const completedTechs = unlockedTechs.length;
    const progressPercent = Math.round((completedTechs / totalTechs) * 100);

    // Filtered techs
    const filteredTechs = useMemo(() => {
        return researches.filter(tech => {
            const matchesEra = selectedEra === 'all' || tech.era === selectedEra;
            const meta = TECH_META[tech.id];
            const matchesCategory = selectedCategory === 'all' || (meta && meta.category === selectedCategory);
            const matchesSearch = searchQuery.trim() === '' || 
                tech.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tech.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tech.effectText.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesEra && matchesCategory && matchesSearch;
        });
    }, [researches, selectedEra, selectedCategory, searchQuery]);

    // Check afford status
    const canAfford = (tech: BackroomsResearch) => {
        return (
            getMissingCreature(tech, containedEntities) === null &&
            resources.scrap >= tech.cost.scrap &&
            resources.almondWater >= tech.cost.almondWater &&
            resources.anomalyParts >= tech.cost.anomalyParts
        );
    };

    return (
        <div className="flex flex-col gap-4 tabular-nums text-stone-300">
            {/* Top Stats & Mode Bar */}
            <div className="bg-stone-900 border border-stone-700 rounded p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl">
                        <Cpu className="text-stone-200" size={20} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-xs md:text-sm font-bold text-stone-200">
                                M.E.G. Matriz de Pesquisas Tecnológicas
                            </h3>
                            <span className="text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700">
                                v4.8 Quantum
                            </span>
                        </div>
                        <p className="text-[10px] text-stone-300 mt-0.5">
                            Avance pelas Eras dimensionais estudando as criaturas que a equipe contém.
                            {discount > 0 && ` O estudo dos pesquisadores já poupa ${discount}% na próxima.`}
                        </p>
                    </div>
                </div>

                {/* Overall Research Meter & View Switcher */}
                <div className="flex items-center gap-3">
                    <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2 text-[10px]">
                            <span className="text-stone-300 font-bold">Índice Científico:</span>
                            <span className="font-bold text-emerald-400">{completedTechs}/{totalTechs} ({progressPercent}%)</span>
                        </div>
                        <div className="w-36 md:w-44 bg-stone-950 h-2 rounded overflow-hidden border border-stone-700 p-0.5">
                            <div 
                                className="bg-amber-600 h-full rounded transition-all duration-500"
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                    </div>

                    {/* View Switcher Buttons */}
                    <div className="flex rounded border border-stone-700 bg-stone-950 p-0.5 text-[10px] font-bold">
                        <button
                            onClick={() => setViewMode('tree')}
                            className={`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${
                                viewMode === 'tree'
                                    ? 'bg-amber-600 text-stone-950 font-bold'
                                    : 'text-stone-300 hover:text-stone-200'
                            }`}
                            title="Modo Árvore de Conexões"
                        >
                            <Sparkles size={12} /> Árvore
                        </button>
                        <button
                            onClick={() => setViewMode('matrix')}
                            className={`px-2.5 py-1 rounded flex items-center gap-1 transition-colors ${
                                viewMode === 'matrix'
                                    ? 'bg-amber-600 text-stone-950 font-bold'
                                    : 'text-stone-300 hover:text-stone-200'
                            }`}
                            title="Modo Matriz de Grade"
                        >
                            <Layers size={12} /> Matriz
                        </button>
                    </div>
                </div>
            </div>

            {/* Filters and Search Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                {/* Era Selector Pills */}
                <div className="flex flex-wrap gap-1 items-center">
                    <button
                        onClick={() => setSelectedEra('all')}
                        className={`px-2.5 py-1 rounded border transition-colors ${
                            selectedEra === 'all'
                                ? 'bg-amber-600 text-stone-950 font-bold border-amber-500'
                                : 'bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500'
                        }`}
                    >
                        TODAS AS ERAS
                    </button>
                    {eras.map(era => {
                        const countInEra = researches.filter(t => t.era === era).length;
                        const unlockedInEra = researches.filter(t => t.era === era && unlockedTechs.includes(t.id)).length;
                        const isEraComplete = countInEra > 0 && unlockedInEra === countInEra;
                        const cfg = ERA_CONFIG[era];

                        return (
                            <button
                                key={era}
                                onClick={() => setSelectedEra(era)}
                                className={`px-2 py-1 rounded border flex items-center gap-1 transition-colors ${
                                    selectedEra === era
                                        ? 'bg-stone-900 text-stone-100 border-amber-600 font-bold'
                                        : 'bg-stone-950 text-stone-300 border-stone-700 hover:border-stone-500'
                                }`}
                            >
                                <cfg.icon size={16} aria-hidden />
                                <span className="hidden sm:inline">{era.replace('Era ', '')}</span>
                                <span className={`text-[10px] px-1 rounded ${isEraComplete ? 'bg-stone-900 text-emerald-400 border border-stone-700' : 'bg-stone-900 text-stone-300'}`}>
                                    {unlockedInEra}/{countInEra}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Category & Search Input */}
                <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="flex rounded border border-stone-700 bg-stone-950 p-0.5 text-[10px]">
                        {['all', 'Economia', 'Combate', 'Exploração', 'Cósmico'].map(cat => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-2 py-0.5 rounded transition-colors ${
                                    selectedCategory === cat
                                        ? 'bg-stone-800 text-stone-100 font-bold'
                                        : 'text-stone-300 hover:text-stone-200'
                                }`}
                            >
                                {cat === 'all' ? 'Todos' : cat}
                            </button>
                        ))}
                    </div>

                    <div className="relative flex-1 sm:w-40">
                        <input
                            type="text"
                            placeholder="Buscar pesquisa..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-stone-950 border border-stone-700 text-stone-200 placeholder-stone-300 text-[10px] rounded px-2 py-1 pl-6 focus:outline-none focus:border-amber-600"
                        />
                        <Search size={11} className="absolute left-1.5 top-2 text-stone-300" />
                    </div>
                </div>
            </div>

            {/* Main Interactive Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                
                {/* Tech Presentation Area (Left / Center) */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    {viewMode === 'tree' ? (
                        /* Visual Flow Tree by Eras */
                        <div className="flex flex-col gap-6 bg-stone-950 border border-stone-700 rounded p-4 max-h-[62vh] overflow-y-auto custom-scroll relative">
                            {eras.filter(e => selectedEra === 'all' || e === selectedEra).map(era => {
                                const cfg = ERA_CONFIG[era];
                                const techsInEra = researches.filter(t => t.era === era);
                                const eraCompleted = techsInEra.every(t => unlockedTechs.includes(t.id));

                                return (
                                    <div key={era} className="flex flex-col gap-3 relative">
                                        {/* Era Header Banner */}
                                        <div className={`flex justify-between items-center px-3 py-1.5 rounded border ${cfg.border} ${cfg.bg}`}>
                                            <div className="flex items-center gap-2">
                                                <cfg.icon size={16} aria-hidden />
                                                <span className={`text-xs font-bold ${cfg.color}`}>
                                                    {era}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] text-stone-300">
                                                    Andares Requeridos: {Math.min(...techsInEra.map(t => t.minFloor))} - {Math.max(...techsInEra.map(t => t.minFloor))}
                                                </span>
                                                {eraCompleted && (
                                                    <span className="text-[10px] bg-stone-900 text-emerald-400 border border-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">
                                                        <CheckCircle2 size={10} /> 100%
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Era Nodes Row / Grid */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-2 sm:pl-4 border-l-2 border-stone-700 ml-2">
                                            {techsInEra.map(tech => {
                                                const isUnlocked = unlockedTechs.includes(tech.id);
                                                const isFloorLocked = floor < tech.minFloor;
                                                const isSelected = selectedTechId === tech.id;
                                                const affordable = canAfford(tech);
                                                const meta = TECH_META[tech.id] || { icon: Microscope, category: 'Exploração' };

                                                return (
                                                    <div
                                                        key={tech.id}
                                                        onClick={() => setSelectedTechId(tech.id)}
                                                        className={`relative cursor-pointer rounded border-2 p-3 flex flex-col gap-2 transition-colors group ${
                                                            isSelected
                                                                ? 'border-amber-600 bg-stone-900 scale-[1.01]'
                                                                : isUnlocked
                                                                ? 'border-stone-700 bg-stone-900 hover:border-emerald-500'
                                                                : isFloorLocked
                                                                ? 'border-red-800 bg-stone-950 opacity-60 hover:opacity-85'
                                                                : affordable
                                                                ? 'border-stone-700 bg-stone-900 hover:border-amber-600'
                                                                : 'border-stone-700 bg-stone-950 hover:border-stone-500'
                                                        }`}
                                                    >
                                                        {/* Node Header */}
                                                        <div className="flex justify-between items-start gap-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xl p-1 bg-stone-950 rounded border border-stone-700 flex items-center justify-center">
                                                                    <meta.icon size={20} aria-hidden />
                                                                </span>
                                                                <div className="flex flex-col">
                                                                    <span className={`text-xs font-bold ${
                                                                        isUnlocked ? 'text-emerald-400' : isFloorLocked ? 'text-red-400' : 'text-stone-200'
                                                                    }`}>
                                                                        {tech.name}
                                                                    </span>
                                                                    <div className="flex items-center gap-1 text-[10px] text-stone-300 mt-0.5">
                                                                        <span className="px-1 rounded bg-stone-950 border border-stone-700">{meta.category}</span>
                                                                        <span>• Andar {tech.minFloor}</span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Status Badge */}
                                                            <div>
                                                                {isUnlocked ? (
                                                                    <span className="text-[10px] bg-stone-900 text-emerald-400 border border-emerald-600 px-1.5 py-0.5 rounded flex items-center gap-1 font-bold">
                                                                        <CheckCircle2 size={10} /> Ativo
                                                                    </span>
                                                                ) : isFloorLocked ? (
                                                                    <span className="text-[10px] bg-red-950 text-red-400 border border-red-800 px-1.5 py-0.5 rounded flex items-center gap-1">
                                                                        <Lock size={10} /> Nv.{tech.minFloor}
                                                                    </span>
                                                                ) : affordable ? (
                                                                    <span className="text-[10px] bg-amber-600 text-stone-950 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                                                                        <Zap size={10} /> Pronto
                                                                    </span>
                                                                ) : (
                                                                    <span className="text-[10px] bg-stone-950 text-stone-300 border border-stone-700 px-1.5 py-0.5 rounded">
                                                                        {getMissingCreature(tech, containedEntities) ? 'Falta criatura' : 'Pendente'}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Effect Line */}
                                                        <div className="bg-stone-950 p-1.5 rounded border border-stone-700 text-[10px] text-stone-200 flex items-center gap-1">
                                                            <Sparkles size={11} className="text-stone-300 flex-shrink-0" />
                                                            <span className="truncate">{tech.effectText}</span>
                                                        </div>
                                                        <MachinesLine techId={tech.id} />

                                                        {/* Mini Cost bar */}
                                                        {!isUnlocked && (
                                                            <div className="flex items-center justify-between text-[10px] pt-1 border-t border-stone-700 font-bold">
                                                                <span className={resources.scrap >= tech.cost.scrap ? 'text-yellow-400' : 'text-red-400'}>
                                                                    <Wrench size={12} className="inline-block align-[-2px]" aria-label="Sucata" /> {tech.cost.scrap}
                                                                </span>
                                                                <span className={resources.almondWater >= tech.cost.almondWater ? 'text-emerald-400' : 'text-red-400'}>
                                                                    <Droplets size={12} className="inline-block align-[-2px]" aria-label="Água de Amêndoa" /> {tech.cost.almondWater}
                                                                </span>
                                                                <span className={resources.anomalyParts >= tech.cost.anomalyParts ? 'text-stone-200' : 'text-red-400'}>
                                                                    <Bug size={12} className="inline-block align-[-2px]" aria-label="Peças Anômalas" /> {tech.cost.anomalyParts}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        /* Matrix View (Grid of all filtered cards) */
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[62vh] overflow-y-auto custom-scroll p-1">
                            {filteredTechs.map(tech => {
                                const isUnlocked = unlockedTechs.includes(tech.id);
                                const isFloorLocked = floor < tech.minFloor;
                                const isSelected = selectedTechId === tech.id;
                                const affordable = canAfford(tech);
                                const meta = TECH_META[tech.id] || { icon: Microscope, category: 'Exploração' };

                                return (
                                    <div
                                        key={tech.id}
                                        onClick={() => setSelectedTechId(tech.id)}
                                        className={`cursor-pointer rounded border-2 p-3 flex flex-col justify-between gap-3 transition-colors ${
                                            isSelected
                                                ? 'border-amber-600 bg-stone-900'
                                                : isUnlocked
                                                ? 'border-stone-700 bg-stone-900 hover:border-emerald-500'
                                                : isFloorLocked
                                                ? 'border-red-800 bg-stone-950 opacity-65 hover:opacity-90'
                                                : 'border-stone-700 bg-stone-950 hover:border-amber-600'
                                        }`}
                                    >
                                        <div>
                                            <div className="flex justify-between items-start gap-1 pb-2 border-b border-stone-700">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-xl p-1 bg-stone-950 rounded border border-stone-700">
                                                        <meta.icon size={20} aria-hidden />
                                                    </span>
                                                    <div>
                                                        <h4 className={`text-xs font-bold ${isUnlocked ? 'text-emerald-400' : 'text-stone-200'}`}>
                                                            {tech.name}
                                                        </h4>
                                                        <span className="text-[10px] text-stone-300">{tech.era}</span>
                                                    </div>
                                                </div>
                                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                                                    isUnlocked ? 'bg-stone-900 text-emerald-400 border-stone-700' :
                                                    isFloorLocked ? 'bg-red-950 text-red-400 border-red-800' :
                                                    affordable ? 'bg-amber-600 text-stone-950 border-amber-500' : 'bg-stone-950 text-stone-300 border-stone-700'
                                                }`}>
                                                    {isUnlocked ? 'Pesquisado' : isFloorLocked ? `Andar ${tech.minFloor}` : 'Disponível'}
                                                </span>
                                            </div>

                                            <p className="text-[10px] text-stone-300 leading-relaxed mt-2 line-clamp-2">
                                                {tech.description}
                                            </p>
                                        </div>

                                        <div className="space-y-2 pt-2 border-t border-stone-700">
                                            <div className="bg-stone-950 p-1.5 rounded border border-stone-700 text-[10px] text-stone-200 flex items-center gap-1.5">
                                                <Zap size={11} className="text-stone-300 flex-shrink-0" />
                                                <span className="font-semibold">{tech.effectText}</span>
                                            </div>
                                            <MachinesLine techId={tech.id} />

                                            {!isUnlocked && (
                                                <div className="flex justify-between text-[10px] font-bold">
                                                    <span className={resources.scrap >= tech.cost.scrap ? 'text-yellow-400' : 'text-red-400'}>
                                                        <Wrench size={12} className="inline-block align-[-2px]" aria-label="Sucata" /> {tech.cost.scrap}
                                                    </span>
                                                    <span className={resources.almondWater >= tech.cost.almondWater ? 'text-emerald-400' : 'text-red-400'}>
                                                        <Droplets size={12} className="inline-block align-[-2px]" aria-label="Água de Amêndoa" /> {tech.cost.almondWater}
                                                    </span>
                                                    <span className={resources.anomalyParts >= tech.cost.anomalyParts ? 'text-stone-200' : 'text-red-400'}>
                                                        <Bug size={12} className="inline-block align-[-2px]" aria-label="Peças Anômalas" /> {tech.cost.anomalyParts}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Tech Inspector Panel (Right Column) */}
                <div className="lg:col-span-4 flex flex-col gap-3 bg-stone-950 border-2 border-amber-600 rounded p-4 relative">
                    <div className="flex items-center justify-between border-b border-stone-700 pb-2">
                        <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-stone-200">
                                Terminal Inspetor M.E.G.
                            </h4>
                        </div>
                        <span className="text-[10px] bg-stone-900 text-stone-200 px-1.5 py-0.5 rounded border border-stone-700">
                            Protocolo #{(selectedTech?.id || '').toUpperCase().slice(0, 8)}
                        </span>
                    </div>

                    {selectedTech ? (
                        (() => {
                            const isUnlocked = unlockedTechs.includes(selectedTech.id);
                            const isFloorLocked = floor < selectedTech.minFloor;
                            const affordable = canAfford(selectedTech);
                            const creatureToContain = getMissingCreature(selectedTech, containedEntities);
                            const meta = TECH_META[selectedTech.id] || { icon: Microscope, category: 'Exploração' };
                            const cfg = ERA_CONFIG[selectedTech.era] || ERA_CONFIG['Era Medieval'];

                            return (
                                <div className="flex flex-col gap-3">
                                    {/* Tech Identity */}
                                    <div className="flex items-start gap-3 bg-stone-900 p-2.5 rounded border border-stone-700">
                                        <div className="text-3xl p-2 rounded bg-stone-950 border border-stone-700 flex items-center justify-center">
                                            <meta.icon size={20} aria-hidden />
                                        </div>
                                        <div className="flex-1 flex flex-col">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-bold text-stone-200">
                                                    {selectedTech.name}
                                                </h3>
                                            </div>
                                            <span className={`text-[10px] font-bold mt-0.5 ${cfg.color}`}>
                                                {selectedTech.era} • {meta.category}
                                            </span>
                                            <span className="text-[10px] text-stone-300 mt-0.5">
                                                Requisito: Andar {selectedTech.minFloor} (Atual: {floor})
                                            </span>
                                            <span className={`text-[10px] mt-0.5 ${creatureToContain && !isUnlocked ? 'text-red-400' : 'text-stone-300'}`}>
                                                Criatura estudada: {BACKROOMS_ENTITIES.find(e => e.id === selectedTech.creatureId)?.name}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Description / Lore */}
                                    <div className="bg-stone-950 p-2.5 rounded border border-stone-700 text-[10px] text-stone-300 leading-relaxed space-y-1">
                                        <span className="text-[10px] font-bold text-stone-200 block">
                                            Registro de Pesquisa:
                                        </span>
                                        <p>{selectedTech.description}</p>
                                    </div>

                                    {/* Global Effect Box */}
                                    <div className="bg-stone-900 p-2.5 rounded border border-stone-700 text-[10px] space-y-1">
                                        <div className="flex items-center gap-1 text-stone-200 font-bold text-[10px]">
                                            <Zap size={12} className="text-stone-200" /> Efeito Global Ativo:
                                        </div>
                                        <div className="text-stone-200 font-semibold pl-4">
                                            {selectedTech.effectText}
                                        </div>
                                        <MachinesLine techId={selectedTech.id} />
                                    </div>

                                    {/* Resource Cost Breakdown */}
                                    <div className="bg-stone-950 p-2.5 rounded border border-stone-700 flex flex-col gap-2">
                                        <span className="text-[10px] font-bold text-stone-200">
                                            Custos de Pesquisa:
                                        </span>

                                        {/* Scrap */}
                                        <div className="flex flex-col gap-0.5 text-[10px]">
                                            <div className="flex justify-between">
                                                <span className="text-stone-200">Sucata Metálica:</span>
                                                <span className={resources.scrap >= selectedTech.cost.scrap ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                                                    {resources.scrap} / {selectedTech.cost.scrap}
                                                </span>
                                            </div>
                                            <div className="w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700">
                                                <div 
                                                    className={`h-full transition-all ${resources.scrap >= selectedTech.cost.scrap ? 'bg-amber-600' : 'bg-red-700'}`}
                                                    style={{ width: `${Math.min(100, (resources.scrap / Math.max(1, selectedTech.cost.scrap)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Almond Water */}
                                        <div className="flex flex-col gap-0.5 text-[10px]">
                                            <div className="flex justify-between">
                                                <span className="text-emerald-400">Água de Amêndoa:</span>
                                                <span className={resources.almondWater >= selectedTech.cost.almondWater ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                                                    {resources.almondWater} / {selectedTech.cost.almondWater}
                                                </span>
                                            </div>
                                            <div className="w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700">
                                                <div 
                                                    className={`h-full transition-all ${resources.almondWater >= selectedTech.cost.almondWater ? 'bg-emerald-500' : 'bg-red-700'}`}
                                                    style={{ width: `${Math.min(100, (resources.almondWater / Math.max(1, selectedTech.cost.almondWater)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>

                                        {/* Anomaly Parts */}
                                        <div className="flex flex-col gap-0.5 text-[10px]">
                                            <div className="flex justify-between">
                                                <span className="text-stone-200">Peças de Anomalia:</span>
                                                <span className={resources.anomalyParts >= selectedTech.cost.anomalyParts ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                                                    {resources.anomalyParts} / {selectedTech.cost.anomalyParts}
                                                </span>
                                            </div>
                                            <div className="w-full bg-stone-900 h-1.5 rounded overflow-hidden border border-stone-700">
                                                <div 
                                                    className={`h-full transition-all ${resources.anomalyParts >= selectedTech.cost.anomalyParts ? 'bg-amber-600' : 'bg-red-700'}`}
                                                    style={{ width: `${Math.min(100, (resources.anomalyParts / Math.max(1, selectedTech.cost.anomalyParts)) * 100)}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <div className="pt-1">
                                        {isUnlocked ? (
                                            <div className="w-full py-2.5 px-4 rounded border border-emerald-500 bg-stone-900 text-emerald-400 font-bold text-xs flex items-center justify-center gap-2">
                                                <CheckCircle2 size={16} /> Pesquisa Concluída & Ativa
                                            </div>
                                        ) : isFloorLocked ? (
                                            <div className="w-full py-2.5 px-4 rounded border border-red-800 bg-red-950 text-red-400 font-bold text-xs flex items-center justify-center gap-2 text-center">
                                                <Lock size={14} /> Bloqueado: Alcance o Andar {selectedTech.minFloor}
                                            </div>
                                        ) : creatureToContain ? (
                                            <button
                                                onClick={onShowCreatures}
                                                className="w-full py-2.5 px-4 rounded border border-amber-600 bg-stone-900 hover:bg-stone-800 text-stone-200 font-bold text-xs flex items-center justify-center gap-2 text-center"
                                            >
                                                <Lock size={14} aria-hidden /> Conter {creatureToContain.name}
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => onResearchTech(selectedTech.id)}
                                                disabled={!affordable}
                                                className={`w-full py-2.5 px-4 rounded text-xs font-bold flex items-center justify-center gap-2 transition-colors ${
                                                    affordable
                                                        ? 'bg-amber-600 hover:bg-amber-500 text-stone-950 border-2 border-amber-500 cursor-pointer'
                                                        : 'bg-stone-950 text-stone-300 border border-stone-700 cursor-not-allowed'
                                                }`}
                                            >
                                                <Zap size={14} /> Iniciar Pesquisa
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })()
                    ) : (
                        <div className="py-8 text-center text-xs text-stone-300">
                            Selecione uma tecnologia para inspecionar seus parâmetros.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
