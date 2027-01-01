import { heroClassLabel } from '../../utils/labels';
import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Radio, Settings, ShieldAlert, Wrench } from 'lucide-react';
import type { Scp914Mode, Scp914Result, ScpFoundationState } from '../../engine/types';
import { INITIAL_SCP_STATE, calculateScpPassiveBuffs } from '../../engine/scpFoundation';

type BreachMethod = 'blast_doors' | 'mtf_strike' | 'sedative';

export interface ScpSite {
    inventory: Record<string, number>;
    scpFoundation?: ScpFoundationState;
    toggleScpChamber?: (anomalyId: string) => void;
    assignHeroToScp?: (anomalyId: string, heroId: string | null) => void;
    executeScp914?: (inputItemId: string, mode: Scp914Mode) => Scp914Result;
    respondToBreach?: (anomalyId: string, method: BreachMethod, partyPower?: number) => { success: boolean; message: string };
    unlockScpSite?: () => void;
}

interface ScpSitePanelProps {
    site: ScpSite;
    heroes?: Array<{ id: string; name: string; class?: string }>;
    partyPower?: number;
}

/** Sítio-19: câmaras de anomalias e a máquina SCP-914. Usa o estoque e a energia da Indústria. */
export const ScpSitePanel: React.FC<ScpSitePanelProps> = ({ site, heroes = [], partyPower = 1000 }) => {
    const { inventory, toggleScpChamber, assignHeroToScp, executeScp914, respondToBreach, unlockScpSite } = site;
    const scpFoundation = site.scpFoundation || INITIAL_SCP_STATE;
    const scpPassiveBuffs = calculateScpPassiveBuffs(scpFoundation.anomalies);
    const [scp914Item, setScp914Item] = useState<string>('iron_ingot');
    const [scp914Mode, setScp914Mode] = useState<Scp914Mode>('Fine');
    const [scp914Message, setScp914Message] = useState<string | null>(null);
    const [breachResponseMsg, setBreachResponseMsg] = useState<string | null>(null);

    // A primeira visita põe o Sítio-19 em operação
    const isOperating = scpFoundation.unlocked;
    useEffect(() => {
        if (!isOperating) unlockScpSite?.();
    }, [isOperating, unlockScpSite]);

    return (
        <div className="space-y-6">
            {/* Header do Sítio-19 */}
            <div className="bg-stone-900 p-4 rounded border border-red-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded bg-red-950 border border-red-800 flex items-center justify-center text-2xl">
                        <ShieldAlert size={20} aria-hidden />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-lg font-bold text-red-400 tabular-nums">
                                SÍTIO-19 • INSTALAÇÃO SUBTERRÂNEA SCP
                            </h3>
                            <span className="text-[10px] bg-red-950 text-red-200 border border-red-800 px-2 py-0.5 rounded tabular-nums font-bold">
                                NÍVEL -4 FACTORIO
                            </span>
                        </div>
                        <p className="text-xs text-stone-400 tabular-nums">
                            Contenção de Anomalias • Estação de Transmutação SCP-914 • Comandantes MTF
                        </p>
                    </div>
                </div>

                {/* Status em tempo real do Sítio */}
                <div className="flex items-center gap-2 flex-wrap">
                    <div className="px-3 py-1.5 border-red-800 text-center">
                        <div className="text-[10px] text-stone-400 tabular-nums">Câmaras Ativas</div>
                        <div className="text-sm font-bold tabular-nums text-red-400">
                            {scpFoundation.anomalies.filter(a => a.active).length} / {scpFoundation.anomalies.length}
                        </div>
                    </div>
                    <div className="px-3 py-1.5 border-red-800 text-center">
                        <div className="text-[10px] text-stone-400 tabular-nums">Dreno da Rede</div>
                        <div className="text-sm font-bold tabular-nums text-stone-200">
                            {scpFoundation.anomalies.filter(a => a.active).reduce((sum, a) => sum + a.powerRequired, 0)} MW
                        </div>
                    </div>
                    <div className="px-3 py-1.5 border-red-800 text-center">
                        <div className="text-[10px] text-stone-400 tabular-nums">Status de Alerta</div>
                        <div className={`text-sm font-bold tabular-nums ${scpFoundation.activeBreach ? 'text-red-400 animate-pulse' : 'text-emerald-400'}`}>
                            {scpFoundation.activeBreach ? 'BRECHA ATIVA' : 'CONTIDO'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Bônus Passivos Globais Ativos */}
            <div className="bg-stone-900 border border-stone-700 p-3 rounded flex items-center justify-between gap-2 text-xs tabular-nums text-stone-300 flex-wrap">
                <span className="font-bold text-stone-400 flex items-center gap-1.5">
                    <Activity size={14} className="text-red-400" /> Bônus Globais do Sítio:
                </span>
                <div className="flex gap-4 flex-wrap">
                    <span className={scpPassiveBuffs.attackSpeedBonus > 0 ? 'text-emerald-400' : 'text-stone-400'}>
                        +{(scpPassiveBuffs.attackSpeedBonus * 100).toFixed(0)}% Velocidade (SCP-999)
                    </span>
                    <span className={scpPassiveBuffs.defenseBonus > 0 ? 'text-stone-200' : 'text-stone-400'}>
                        +{(scpPassiveBuffs.defenseBonus * 100).toFixed(0)}% Defesa (SCP-173)
                    </span>
                    <span className={scpPassiveBuffs.lifestealBonus > 0 ? 'text-stone-200' : 'text-stone-400'}>
                        +{(scpPassiveBuffs.lifestealBonus * 100).toFixed(0)}% Roubo de Vida (SCP-049)
                    </span>
                    <span className={scpPassiveBuffs.siegeDamageBonus > 0 ? 'text-red-400' : 'text-stone-400'}>
                        +{(scpPassiveBuffs.siegeDamageBonus * 100).toFixed(0)}% Cerco (SCP-682)
                    </span>
                </div>
            </div>

            {/* Banner de Brecha de Contenção (Se Ativa) */}
            {scpFoundation.activeBreach && (
                <div className="bg-red-950 border-2 border-red-500 p-4 rounded space-y-3">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <AlertTriangle size={24} className="text-red-400" />
                            <div>
                                <h4 className="text-sm font-bold text-stone-100 tabular-nums">
                                    ALARME CÓDIGO VERMELHO: BRECHA DE CONTENÇÃO ATIVA!
                                </h4>
                                <p className="text-xs text-red-400 tabular-nums">
                                    {scpFoundation.activeBreach.penaltyDescription}
                                </p>
                            </div>
                        </div>
                        <div className="bg-stone-950 px-3 py-1.5 rounded border border-red-500 tabular-nums text-center">
                            <div className="text-[10px] text-stone-400">Tempo Restante</div>
                            <div className="text-lg font-bold text-red-400">
                                {Math.ceil(scpFoundation.activeBreach.timer)}s
                            </div>
                        </div>
                    </div>

                    {/* Botões Táticos de Intervenção */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2">
                        <button
                            data-testid="breach-blast-doors-btn"
                            onClick={() => {
                                const res = respondToBreach?.(scpFoundation.activeBreach!.anomalyId, 'blast_doors', partyPower);
                                if (res) setBreachResponseMsg(res.message);
                            }}
                            className="bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group"
                        >
                            <span className="text-sm">Comportas Pneumáticas</span>
                            <span className="text-[10px] text-stone-400 tabular-nums mt-0.5">Custo: 15 Placas de Aço</span>
                        </button>

                        <button
                            data-testid="breach-mtf-strike-btn"
                            onClick={() => {
                                const res = respondToBreach?.(scpFoundation.activeBreach!.anomalyId, 'mtf_strike', partyPower);
                                if (res) setBreachResponseMsg(res.message);
                            }}
                            className="bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group"
                        >
                            <span className="text-sm">Força-Tarefa MTF</span>
                            <span className="text-[10px] text-stone-400 tabular-nums mt-0.5">Requer: Poder {partyPower}/800</span>
                        </button>

                        <button
                            data-testid="breach-sedative-btn"
                            onClick={() => {
                                const res = respondToBreach?.(scpFoundation.activeBreach!.anomalyId, 'sedative', partyPower);
                                if (res) setBreachResponseMsg(res.message);
                            }}
                            className="bg-stone-900 hover:bg-stone-800 border border-red-800 p-2.5 rounded flex flex-col items-center text-center transition-colors group"
                        >
                            <span className="text-sm">Sedativo Químico</span>
                            <span className="text-[10px] text-stone-400 tabular-nums mt-0.5">Custo: 2 Sedativos (Alquimia) ou 5 Ácido Sulfúrico</span>
                        </button>
                    </div>

                    {breachResponseMsg && (
                        <div className="text-xs tabular-nums text-center p-2 rounded bg-stone-950 border border-red-800 text-stone-100">
                            {breachResponseMsg}
                        </div>
                    )}
                </div>
            )}

            {/* Câmaras de Contenção Especial */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-stone-400 tabular-nums flex items-center gap-1.5">
                        <Radio size={14} className="text-red-400" /> Câmaras de Contenção de Anomalias:
                    </h4>
                    <span className="text-[10px] tabular-nums text-stone-400">
                        Mantenha a rede elétrica estável para evitar perdas de contenção.
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {scpFoundation.anomalies.map(anomaly => {
                        const classColor = 
                            anomaly.classification === 'Safe' 
                                ? 'bg-stone-900 text-emerald-400 border-stone-700' 
                                : anomaly.classification === 'Euclid' 
                                    ? 'bg-stone-900 text-stone-200 border-stone-700' 
                                    : 'bg-red-950 text-red-400 border-red-800';

                        const stabilityColor = 
                            anomaly.stability > 60 
                                ? '' 
                                : anomaly.stability > 30 
                                    ? '' 
                                    : '';

                        return (
                            <div
                                key={anomaly.id}
                                className={`bg-stone-900 border rounded p-3.5 flex flex-col justify-between transition-colors ${
                                    anomaly.breached 
                                        ? 'border-red-500 ring-2 ring-red-800' 
                                        : anomaly.active 
                                            ? 'border-stone-700' 
                                            : 'border-stone-700 opacity-65'
                                }`}
                            >
                                <div className="space-y-2">
                                    {/* Top Bar com Classificação */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xl">{anomaly.icon}</span>
                                            <div>
                                                <div className="text-xs font-bold tabular-nums text-stone-100 flex items-center gap-1.5">
                                                    <span>{anomaly.itemNumber}</span>
                                                    <span className="text-[10px] text-stone-400 truncate max-w-[120px] font-normal">{anomaly.name}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${classColor}`}>
                                            {anomaly.classification}
                                        </span>
                                    </div>

                                    {/* Descrição & Efeito */}
                                    <p className="text-[10px] text-stone-400 leading-tight">
                                        {anomaly.description}
                                    </p>

                                    {/* Barra de Estabilidade */}
                                    <div className="space-y-1 pt-1">
                                        <div className="flex justify-between text-[10px] tabular-nums">
                                            <span className="text-stone-400">Estabilidade da Câmara:</span>
                                            <span className={anomaly.stability < 30 ? 'text-red-400 font-bold' : 'text-stone-300'}>
                                                {anomaly.stability.toFixed(0)}%
                                            </span>
                                        </div>
                                        <div className="w-full bg-stone-950 rounded h-1.5 overflow-hidden border border-stone-700">
                                            <div
                                                className={`h-full bg-amber-600 ${stabilityColor} transition-all duration-300`}
                                                style={{ width: `${Math.max(0, Math.min(100, anomaly.stability))}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Requisitos & Produção */}
                                    <div className="bg-stone-950 p-2 rounded border border-stone-700 space-y-1 text-[10px] tabular-nums">
                                        <div className="flex justify-between text-stone-400">
                                            <span>Consumo de Energia:</span>
                                            <span className="text-stone-200 font-bold">{anomaly.powerRequired} MW</span>
                                        </div>
                                        <div className="flex justify-between text-stone-400">
                                            <span>Subproduto:</span>
                                            <span className="text-emerald-400 font-bold">
                                                {anomaly.outputItemIcon} {anomaly.outputItemName} (+{anomaly.outputRate})
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-stone-400 pt-0.5 border-t border-stone-700">
                                            <span>No Estoque:</span>
                                            <span className="text-stone-100 font-bold">{inventory[anomaly.outputItemId] || 0}</span>
                                        </div>
                                    </div>

                                    {/* Oficial MTF Designado */}
                                    <div className="pt-1">
                                        <label className="text-[10px] text-stone-400 tabular-nums block mb-1">
                                            Oficial MTF Designado:
                                        </label>
                                        <select
                                            value={anomaly.assignedHeroId || ''}
                                            onChange={(e) => assignHeroToScp?.(anomaly.id, e.target.value || null)}
                                            className="w-full bg-stone-950 border border-stone-700 text-stone-200 text-xs rounded p-1.5 tabular-nums focus:outline-none focus:border-red-500"
                                        >
                                            <option value="">Nenhum Oficial Designado</option>
                                            {heroes.map(hero => (
                                                <option key={hero.id} value={hero.id}>
                                                    {hero.name} ({heroClassLabel(hero.class) || 'Herói'})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Botão Ligar/Desligar */}
                                <button
                                    onClick={() => toggleScpChamber?.(anomaly.id)}
                                    className={`mt-3 w-full py-1.5 rounded tabular-nums text-xs font-bold transition-colors ${
                                        anomaly.active
                                            ? 'bg-red-950 hover:bg-red-950 border border-red-800 text-red-200'
                                            : 'bg-stone-800 hover:bg-stone-700 border border-stone-600 text-stone-300'
                                    }`}
                                >
                                    {anomaly.active ? 'DESLIGAR CÂMARA' : 'ATIVAR CONTENÇÃO'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ── SEÇÃO 2: ESTAÇÃO SCP-914 (THE CLOCKWORKS) ── */}
            <div className="bg-stone-900 border-2 border-stone-700 p-4 rounded space-y-4">
                <div className="flex items-center justify-between border-b border-stone-700 pb-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded bg-stone-900 border border-stone-700 flex items-center justify-center text-xl">
                            <Settings size={20} aria-hidden />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-stone-200 tabular-nums">
                                SCP-914 • "O MECANISMO DE TRANSMUTAÇÃO"
                            </h4>
                            <p className="text-xs text-stone-400 tabular-nums">
                                Insira um item industrial no compartimento de entrada e regule o mostrador mecânico.
                            </p>
                        </div>
                    </div>
                    <span className="text-xs tabular-nums text-stone-200 bg-stone-900 px-3 py-1 rounded border border-stone-700">
                        CLASSIFICAÇÃO: SAFE
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Entrada & Mostrador */}
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs tabular-nums text-stone-300 block mb-1 font-bold">
                                1. Compartimento de Entrada (Item a Inserir):
                            </label>
                            <select
                                data-testid="scp914-item-select"
                                value={scp914Item}
                                onChange={(e) => setScp914Item(e.target.value)}
                                className="w-full bg-stone-950 border border-stone-700 text-stone-200 text-xs rounded p-2 tabular-nums focus:outline-none focus:border-amber-600"
                            >
                                {Object.keys(inventory).filter(k => (inventory[k] || 0) > 0 && k !== 'gold').map(k => (
                                    <option key={k} value={k}>
                                        {k} (Disponível: {inventory[k]})
                                    </option>
                                ))}
                                {Object.keys(inventory).filter(k => (inventory[k] || 0) > 0 && k !== 'gold').length === 0 && (
                                    <option value="">Nenhum item industrial no estoque</option>
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="text-xs tabular-nums text-stone-300 block mb-1 font-bold">
                                2. Regulagem da Chave (Mostrador dos 5 Modos):
                            </label>
                            <div className="grid grid-cols-5 gap-1.5">
                                {(['Rough', 'Coarse', '1:1', 'Fine', 'Very Fine'] as Scp914Mode[]).map(mode => (
                                    <button
                                        key={mode}
                                        data-testid={`scp914-mode-${mode.toLowerCase().replace(' ', '-')}`}
                                        onClick={() => setScp914Mode(mode)}
                                        className={`py-2 px-1 rounded text-xs tabular-nums font-bold transition-colors border text-center ${
                                            scp914Mode === mode
                                                ? 'bg-amber-600 text-stone-950 border-amber-500 scale-105'
                                                : 'bg-stone-950 text-stone-400 border-stone-700 hover:text-stone-100 hover:bg-stone-800'
                                        }`}
                                    >
                                        {mode}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Botão Girar a Chave */}
                        <button
                            data-testid="scp914-transmute-btn"
                            onClick={() => {
                                if (!scp914Item) return;
                                const res = executeScp914?.(scp914Item, scp914Mode);
                                if (res) {
                                    setScp914Message(res.message);
                                }
                            }}
                            disabled={!scp914Item || (inventory[scp914Item] || 0) < 1}
                            className="w-full bg-amber-600 hover:bg-amber-500 text-stone-950 tabular-nums font-bold py-2.5 rounded text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <Wrench size={16} /> GIRAR A CHAVE DO SCP-914
                        </button>
                    </div>

                    {/* Saída & Histórico */}
                    <div className="bg-stone-950 p-3 rounded border border-stone-700 flex flex-col justify-between space-y-2 tabular-nums">
                        <div className="text-xs font-bold text-stone-400">
                            Resultado da Câmara de Saída:
                        </div>

                        <div className="flex-1 flex items-center justify-center p-3 text-center">
                            {scp914Message ? (
                                <div className="text-xs text-stone-200">
                                    {scp914Message}
                                </div>
                            ) : (
                                <div className="text-xs text-stone-400">
                                    Aguardando acionamento da engrenagem central...
                                </div>
                            )}
                        </div>

                        {/* Histórico recente */}
                        <div className="pt-2 border-t border-stone-700">
                            <div className="text-[10px] text-stone-400 mb-1">Últimos Registros:</div>
                            <div className="space-y-1 max-h-20 overflow-y-auto">
                                {(scpFoundation.transmuterHistory || []).slice(0, 3).map((hist, idx) => (
                                    <div key={idx} className="text-[10px] text-stone-400 flex justify-between">
                                        <span>{hist.inputItem} {hist.outputItem}</span>
                                        <span className="text-stone-200 font-bold">[{hist.mode}]</span>
                                    </div>
                                ))}
                                {(scpFoundation.transmuterHistory || []).length === 0 && (
                                    <div className="text-[10px] text-stone-400">Nenhuma transmutação no registro.</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
