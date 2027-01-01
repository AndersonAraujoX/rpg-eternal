import React from 'react';
import { LifeBuoy, Lock, MapPin, Minus, Plus, Shield, ShieldOff } from 'lucide-react';
import type { BackroomsClass, BackroomsExplorer } from '../../engine/backrooms';
import { MEG_ROLE_LABELS } from '../../engine/megEras';
import {
    findFreeAgent, getLostQueue, getSectorOverview, getStudyDiscount, needsEmergencyRescue, type SectorOverview, type SectorRisk
} from '../../engine/megSquadRoles';

interface MegSectorBoardProps {
    explorers: BackroomsExplorer[];
    floor: number;
    study: number;
    onAdjust?: (sectorId: string, role: BackroomsClass, change: 1 | -1) => void;
    onEmergencyRescue?: () => void;
}

const ROLES: BackroomsClass[] = ['soldier', 'scientist', 'scout'];
const ROLE_PLURAL: Record<BackroomsClass, string> = { soldier: 'Guardas', scientist: 'Pesquisadores', scout: 'Exploradores' };
const RISK: Record<SectorRisk, { label: string; tone: string }> = {
    low: { label: 'Risco baixo', tone: 'text-emerald-400' },
    medium: { label: 'Risco médio', tone: 'text-yellow-400' },
    high: { label: 'Risco alto', tone: 'text-red-400' }
};
const STEP_BUTTON = 'w-8 h-8 flex items-center justify-center rounded border border-stone-700 bg-stone-950 text-stone-100 hover:bg-stone-800 '
    + 'disabled:text-stone-600 disabled:hover:bg-stone-950 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

const formatYield = (mult: number): string => mult.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

const escortText = (sector: SectorOverview): string =>
    sector.escorted ? 'Com escolta' : sector.escortResting ? 'Escolta fora de campo' : 'Sem escolta';

/** Quem está em cada setor, o risco de se perder ali e a busca de emergência. */
export const MegSectorBoard: React.FC<MegSectorBoardProps> = ({ explorers, floor, study, onAdjust, onEmergencyRescue }) => {
    const sectors = getSectorOverview(explorers, floor);
    const open = sectors.filter(s => s.unlocked);
    const next = sectors.find(s => !s.unlocked);
    const lost = getLostQueue(explorers);
    const needsHelp = needsEmergencyRescue(explorers);
    const searching = needsHelp ? lost.find(e => e.emergencyRescue) : undefined;
    const waiting = needsHelp && lost.some(e => !e.emergencyRescue);
    const discount = Math.round(getStudyDiscount(study) * 100);

    return (
        <section data-testid="meg-sector-board" className="border-2 border-stone-700 bg-stone-900 rounded text-xs">
            <div className="flex flex-wrap justify-between items-center gap-x-4 gap-y-1 px-3 py-2 border-b border-stone-700">
                <h3 className="font-bold text-stone-200 flex items-center gap-1.5"><MapPin size={13} aria-hidden /> Equipe por setor</h3>
                <span className="text-[11px] text-stone-300 tabular-nums" title="Pesquisadores em campo estudam. O desconto vale para a próxima tecnologia e recomeça depois dela.">
                    Estudo {Math.floor(study)}%: próxima tecnologia {discount}% mais barata
                </span>
            </div>

            {needsHelp && (
                <div role="status" className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-red-950 border-b border-red-800 text-red-200">
                    <span>
                        {searching
                            ? `Busca de emergência: ${searching.name} ${Math.floor(searching.rescueProgress ?? 0)}%`
                            : `${lost.map(e => e.name).join(', ')}: ninguém pode ir atrás sem um explorador.`}
                    </span>
                    {waiting && onEmergencyRescue && (
                        <button
                            type="button"
                            onClick={onEmergencyRescue}
                            title="Não custa nada, mas leva o triplo do tempo de um explorador"
                            className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                        >
                            <LifeBuoy size={14} aria-hidden /> Resgate de Emergência (grátis, 3x mais lento)
                        </button>
                    )}
                </div>
            )}

            <ul className="divide-y divide-stone-700">
                {[...open].reverse().map(sector => (
                    <li key={sector.level.id} data-testid={`meg-sector-${sector.level.id}`} className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <div className="min-w-0 flex-1 basis-56">
                            <p className="font-semibold text-stone-100">
                                {sector.level.name}
                                {sector.isFront && <span className="ml-2 text-amber-400 font-bold">Frente de avanço</span>}
                            </p>
                            <p className="text-[11px] text-stone-300 flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5 tabular-nums">
                                <span className="flex items-center gap-1">
                                    {sector.escorted ? <Shield size={12} aria-hidden /> : <ShieldOff size={12} aria-hidden />} {escortText(sector)}
                                </span>
                                <span className={RISK[sector.risk].tone}>{RISK[sector.risk].label}</span>
                                <span>Rende {formatYield(sector.yieldMultiplier)}x</span>
                                {sector.lost > 0 && <span className="text-red-400 font-bold">{sector.lost} {sector.lost === 1 ? 'perdido' : 'perdidos'}</span>}
                            </p>
                        </div>
                        <div className="grid grid-cols-3 gap-x-2 sm:gap-x-4 w-full sm:w-auto">
                            {ROLES.map(role => {
                                const count = sector.posted[role];
                                const label = MEG_ROLE_LABELS[role].label;
                                const free = findFreeAgent(explorers, role) !== null;
                                return (
                                    <div key={role} role="group" aria-label={`${ROLE_PLURAL[role]} no ${sector.level.name}`} className="flex flex-col items-center gap-1">
                                        <span className="text-[11px] text-stone-300">{ROLE_PLURAL[role]}</span>
                                        <div className="flex items-center gap-0.5">
                                            <button type="button" className={STEP_BUTTON} disabled={!onAdjust || count === 0}
                                                aria-label={`Tirar ${label}`} onClick={() => onAdjust?.(sector.level.id, role, -1)}>
                                                <Minus size={14} aria-hidden />
                                            </button>
                                            <span className="w-6 text-center text-sm font-bold text-stone-100 tabular-nums" data-testid={`count-${role}`}>{count}</span>
                                            <button type="button" className={STEP_BUTTON} disabled={!onAdjust || !free}
                                                title={free ? undefined : `Nenhum ${label.toLowerCase()} sem setor`}
                                                aria-label={`Alocar ${label}`} onClick={() => onAdjust?.(sector.level.id, role, 1)}>
                                                <Plus size={14} aria-hidden />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </li>
                ))}
                {next && (
                    <li className="px-3 py-2 text-[11px] text-stone-400 flex items-center gap-1.5">
                        <Lock size={12} aria-hidden /> {next.level.name}: abre no andar {next.level.minFloor}
                    </li>
                )}
            </ul>
        </section>
    );
};
