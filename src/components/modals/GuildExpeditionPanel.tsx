import { Flag } from 'lucide-react';
import { formatAssaultTime } from '../../engine/clanAssault';
import {
    EXPEDITION_GUILD_LEVEL, getExpeditionChance, getExpeditionPower, getExpeditionTargets, isExpeditionUnlocked, type GuildExpeditionState
} from '../../engine/guildExpedition';
import type { Guild, Territory } from '../../engine/types';
import { getReachableTargets } from '../../engine/warFront';
import { formatNumber } from '../../utils';

interface GuildExpeditionPanelProps {
    expedition: GuildExpeditionState;
    guild: Guild;
    territories: Territory[];
    partyPower: number;
    onToggle: () => void;
}

export function GuildExpeditionPanel({ expedition, guild, territories, partyPower, onToggle }: GuildExpeditionPanelProps) {
    const unlocked = isExpeditionUnlocked(guild);
    const power = getExpeditionPower(partyPower, guild);

    const describe = (): string => {
        if (!unlocked) return `No nível ${EXPEDITION_GUILD_LEVEL} da guilda (agora ${guild.level}), os membros passam a conquistar territórios sozinhos.`;
        if (!expedition.enabled) return 'Desligadas: os membros esperam as suas ordens.';
        if (expedition.march) {
            const target = territories.find(t => t.id === expedition.march!.territoryId);
            if (target) return `Marchando contra ${target.name}: chegam em ${formatAssaultTime(expedition.march.remainingMs)}, com ${Math.round(getExpeditionChance(power, target) * 100)}% de chance.`;
        }
        if (getExpeditionTargets(territories, power).length === 0) {
            const weakest = getReachableTargets(territories)[0];
            return weakest
                ? `Sem poder sobrando: os membros têm ${formatNumber(power)} e ${weakest.name}, o alvo mais fraco, pede ${formatNumber(weakest.difficulty)}.`
                : 'Todos os territórios deste mapa já são seus.';
        }
        return `Poder dos membros: ${formatNumber(power)}. Próxima tentativa em ${formatAssaultTime(expedition.nextInMs)}.`;
    };

    return (
        <section data-testid="guild-expedition" aria-label="Conquistas automáticas"
            className="shrink-0 flex items-center gap-3 border-b border-stone-700 bg-stone-950 px-4 py-2 text-xs tabular-nums">
            <Flag size={14} className="text-stone-400 shrink-0" aria-hidden />
            <p className="flex-1 min-w-0 text-stone-300"><span className="font-bold text-stone-100">Conquistas automáticas. </span>{describe()}</p>
            {unlocked && (
                <button type="button" role="switch" aria-checked={expedition.enabled} aria-label="Conquistas automáticas" onClick={onToggle}
                    className={`shrink-0 rounded border px-3 py-1.5 font-bold transition-colors ${expedition.enabled
                        ? 'bg-amber-600 border-amber-500 text-stone-950 hover:bg-amber-500' : 'bg-stone-800 border-stone-700 text-stone-300 hover:text-stone-100'}`}>
                    {expedition.enabled ? 'Ligadas' : 'Desligadas'}
                </button>
            )}
        </section>
    );
}
