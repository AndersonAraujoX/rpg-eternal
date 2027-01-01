import React from 'react';
import { Skull, Users, Clock, Award, Shield, Swords, X } from 'lucide-react';
import type { WorldBoss } from '../../engine/types';
import { SIEGE_SHIELD_DAMAGE_BONUS, SIEGE_SHIELD_DURATION_MS } from '../../engine/worldBoss';
import { formatNumber } from '../../utils';

interface WorldBossModalProps {
    isOpen: boolean;
    onClose: () => void;
    worldBoss: WorldBoss | null;
    personalDamage: number;
    canClaim: boolean;
    cooldownUntil?: number | null;
    siegeShieldStock?: number;
    siegeShieldUntil?: number;
    attackAction: () => void;
    claimAction: () => void;
}

export const WorldBossModal: React.FC<WorldBossModalProps> = ({
    isOpen, onClose, worldBoss, personalDamage, canClaim, cooldownUntil, siegeShieldStock = 0, siegeShieldUntil = 0, attackAction, claimAction
}) => {
    if (!isOpen) return null;

    if (!worldBoss) {
        const cdLeft = cooldownUntil ? Math.max(0, Math.floor((cooldownUntil - Date.now()) / 1000)) : 0;
        const cMins = Math.floor(cdLeft / 60);
        const cSecs = cdLeft % 60;

        return (
            <div data-place="war" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 tabular-nums">
                <div className="bg-stone-900 p-6 rounded border-2 border-stone-600 text-center max-w-md w-full">
                    <h2 className="text-2xl font-bold text-stone-400 mb-4">Chefe Mundial</h2>
                    <p className="text-stone-400 mb-4">O chefe fugiu ou foi derrotado. Um novo titã surgirá em breve...</p>
                    {cooldownUntil ? (
                        <div className="text-3xl tabular-nums text-red-400 font-bold mb-4">
                            {cMins.toString().padStart(2, '0')}:{cSecs.toString().padStart(2, '0')}
                        </div>
                    ) : null}
                    <button onClick={onClose} className="mt-6 px-4 py-2 bg-stone-700 rounded hover:bg-stone-600 w-full">Fechar</button>
                </div>
            </div>
        );
    }

    const hpPercent = (worldBoss.globalHp / worldBoss.maxGlobalHp) * 100;
    const timeLeft = Math.max(0, Math.floor((worldBoss.endTime - Date.now()) / 1000));
    const shieldLeft = Math.max(0, Math.ceil((siegeShieldUntil - Date.now()) / 1000));
    const shieldBonus = `+${Math.round(SIEGE_SHIELD_DAMAGE_BONUS * 100)}% de dano`;
    const shieldText = shieldLeft > 0
        ? `${shieldBonus} por mais ${shieldLeft}s`
        : siegeShieldStock > 0
            ? `Atacar gasta 1 e dá ${shieldBonus} por ${SIEGE_SHIELD_DURATION_MS / 1000}s`
            : `Fabrique na Indústria para ganhar ${shieldBonus}`;
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);

    return (
        <div data-place="war" className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 tabular-nums">
            <div className="bg-stone-900 w-full max-w-2xl rounded border-2 border-red-800 overflow-hidden flex flex-col max-h-[90vh]">

                {/* Cabeçalho */}
                <div className="bg-red-950 p-4 border-b border-red-800 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-stone-100 flex items-center gap-2">
                        <Skull className="text-red-400" /> Reide Global: {worldBoss.name}
                    </h2>
                    <button onClick={onClose} className="text-red-400 hover:text-stone-100" aria-label="Fechar"><X size={16} aria-hidden /></button>
                </div>

                {/* Conteúdo Principal */}
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1 flex flex-col items-center gap-6">

                    {/* Visual do Chefe */}
                    <div className="relative group">
                        <div className="text-9xl">
                            {worldBoss.emoji}
                        </div>
                        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-stone-950 px-3 py-1 rounded text-red-400 text-sm tabular-nums border border-red-800 whitespace-nowrap">
                            Titã Nível {worldBoss.tier}
                        </div>
                    </div>

                    {/* Barra de HP Global */}
                    <div className="w-full max-w-lg space-y-1">
                        <div className="flex justify-between text-xs text-red-200 font-bold">
                            <span>HP Global</span>
                            <span>{formatNumber(worldBoss.globalHp)} / {formatNumber(worldBoss.maxGlobalHp)}</span>
                        </div>
                        <div className="h-4 bg-stone-950 rounded border border-red-800 overflow-hidden relative">
                            <div
                                className="h-full bg-red-600 transition-all duration-300"
                                style={{ width: `${hpPercent}%` }}
                            />
                        </div>
                    </div>

                    {/* Grade de Estatísticas */}
                    <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                        <div className="bg-stone-800 p-3 rounded border border-stone-700 flex items-center gap-3">
                            <Users className="text-stone-200" size={20} />
                            <div>
                                <div className="text-xs text-stone-400">Participantes</div>
                                <div className="text-stone-200 tabular-nums">{formatNumber(worldBoss.participants)}</div>
                            </div>
                        </div>
                        <div className="bg-stone-800 p-3 rounded border border-stone-700 flex items-center gap-3">
                            <Clock className="text-stone-200" size={20} />
                            <div>
                                <div className="text-xs text-stone-400">Tempo Restante</div>
                                <div className="text-stone-200 tabular-nums">{hours}h {minutes}m</div>
                            </div>
                        </div>
                    </div>

                    {/* Contribuição Pessoal */}
                    <div className="w-full max-w-lg bg-stone-800 p-4 rounded border border-stone-700 flex flex-col gap-2">
                        <div className="flex justify-between items-center border-b border-stone-700 pb-2">
                            <span className="text-stone-300 font-bold flex items-center gap-2">
                                <Award className="text-yellow-400" size={16} /> Sua Contribuição
                            </span>
                            <span className="text-yellow-400 tabular-nums text-lg">{formatNumber(personalDamage)} Dano</span>
                        </div>

                        <div className="text-xs text-stone-400 text-center mt-1">
                            As recompensas são baseadas no seu dano total causado.
                        </div>
                    </div>

                    {/* Escudos de Cerco */}
                    <div data-testid="siege-shield-status" className={`w-full max-w-lg bg-stone-950 px-3 py-2 rounded border flex items-center gap-2 text-xs ${shieldLeft > 0 ? 'border-amber-600' : 'border-stone-700'}`}>
                        <Shield size={14} className="text-stone-300 flex-shrink-0" aria-hidden />
                        <span className="text-stone-100 font-bold whitespace-nowrap">Escudos de Cerco: {siegeShieldStock}</span>
                        <span className="text-stone-300">{shieldText}</span>
                    </div>

                    {/* Área de Ação */}
                    <div className="w-full max-w-lg flex flex-col gap-3 mt-auto">
                        {canClaim ? (
                            <button
                                onClick={claimAction}
                                className="w-full py-4 bg-amber-600 text-stone-950 font-bold rounded border-2 border-amber-500 transition-colors flex justify-center items-center gap-2 text-xl"
                            >
                                <Award size={24} /> RESGATAR RECOMPENSAS
                            </button>
                        ) : (
                            <button
                                onClick={attackAction}
                                disabled={worldBoss.isDead}
                                className="w-full py-4 bg-stone-900 text-stone-100 font-bold rounded border-2 border-red-500 transition-colors flex justify-center items-center gap-2 text-xl disabled:opacity-50 disabled:grayscale group"
                            >
                                <Swords className="group-hover:rotate-12 transition-transform" size={24} />
                                {worldBoss.isDead ? 'CHEFE DERROTADO' : 'ATACAR CHEFE'}
                            </button>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};
