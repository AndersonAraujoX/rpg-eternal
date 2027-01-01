import { UiIcon } from '../common/UiIcon';
import React from 'react';
import { X } from 'lucide-react';
import type { GameStats, Hero } from '../../engine/types';
import type { PowerBreakdown } from '../../engine/modifiersManager';
import { formatNumber, formatPlayTime } from '../../utils';

interface StatisticsModalProps {
    isOpen: boolean;
    onClose: () => void;
    stats: GameStats;
    partyPower?: number;
    partyDps?: number;
    powerBreakdown?: PowerBreakdown;
    /** Heróis em combate, já com os bônus aplicados */
    team?: Hero[];
    recordBossLevel?: number;
    towerRecord?: number;
    voidAscensions?: number;
    achievements?: { unlocked: number; total: number };
    embedded?: boolean;
}

const count = (value: number | undefined): string => formatNumber(Number.isFinite(value) ? Math.max(0, value as number) : 0);

const formatShare = (share: number): string => share < 0.01 ? '<1%' : `${Math.round(share * 100)}%`;

export const StatisticsModal: React.FC<StatisticsModalProps> = ({
    isOpen, onClose, stats, partyPower = 0, partyDps = 0, powerBreakdown, team = [],
    recordBossLevel = 1, towerRecord = 1, voidAscensions = 0, achievements, embedded = false
}) => {
    if (!isOpen) return null;

    const shares = [...(powerBreakdown?.shares ?? [])].sort((a, b) => b.share - a.share);
    const penalties = powerBreakdown?.penalties ?? [];

    const content = (
        <div
            role={embedded ? undefined : 'dialog'}
            aria-modal={embedded ? undefined : 'true'}
            aria-labelledby="status-title"
            className={embedded ? 'w-full flex flex-col overflow-hidden' : 'bg-stone-900 border border-stone-700 w-full max-w-3xl max-h-[90vh] rounded flex flex-col overflow-hidden'}
        >
            {!embedded && (
                <header className="flex items-center justify-between gap-4 px-5 py-4 border-b border-stone-700">
                    <div className="min-w-0">
                        <h2 id="status-title" className="text-2xl font-bold text-stone-100">Status</h2>
                        <p className="text-xs text-stone-400">{formatPlayTime(stats.playTime)} de jogo</p>
                    </div>
                    <button aria-label="Fechar" onClick={onClose} className="p-2 rounded text-stone-400 hover:text-stone-100 hover:bg-stone-800 transition-colors">
                        <X size={20} aria-hidden />
                    </button>
                </header>
            )}

                <div className="overflow-y-auto custom-scrollbar">
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-stone-700 border-b border-stone-700">
                        <Headline label="Poder da equipe" value={count(partyPower)} accent />
                        <Headline label="Dano por segundo" value={count(partyDps)} />
                        <Headline label="Recorde de chefe" value={`Nv. ${count(recordBossLevel)}`} />
                        <Headline label="Recorde na Torre" value={`Andar ${count(towerRecord)}`} />
                    </dl>

                    <div className="grid md:grid-cols-2 gap-x-8 gap-y-6 p-5 border-b border-stone-700">
                        <section aria-labelledby="status-team">
                            <SectionTitle id="status-team">Equipe em combate</SectionTitle>
                            {team.length === 0 ? (
                                <p className="text-sm text-stone-400">Nenhum herói em combate.</p>
                            ) : (
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="text-xs text-stone-400">
                                            <th scope="col" className="text-left font-normal pb-1">Herói</th>
                                            <th scope="col" className="text-right font-normal pb-1">Nível</th>
                                            <th scope="col" className="text-right font-normal pb-1">Ataque</th>
                                            <th scope="col" className="text-right font-normal pb-1">Defesa</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {team.map(hero => (
                                            <tr key={hero.id} className="border-t border-stone-800">
                                                <th scope="row" className="text-left font-medium text-stone-100 py-1.5 pr-2">
                                                    <span aria-hidden className="mr-1.5 inline-block align-middle"><UiIcon glyph={hero.emoji} size={14} /></span>{hero.name}
                                                    {hero.isDead && <span className="ml-1.5 text-xs font-normal text-red-400">caído</span>}
                                                </th>
                                                <td className="text-right text-stone-300">{hero.level}</td>
                                                <td className="text-right text-stone-300">{count(hero.stats.attack)}</td>
                                                <td className="text-right text-stone-300">{count(hero.stats.defense)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </section>

                        <section aria-labelledby="status-dps">
                            <SectionTitle id="status-dps">De onde vem o dano</SectionTitle>
                            {shares.length === 0 && <p className="text-sm text-stone-400">Coloque heróis em combate para medir.</p>}
                            <ul className="space-y-2.5">
                                {shares.map(source => (
                                    <li key={source.id}>
                                        <div className="flex justify-between gap-3 text-sm">
                                            <span className="text-stone-300 truncate">{source.label}</span>
                                            <span className="font-medium text-stone-100">{formatShare(source.share)}</span>
                                        </div>
                                        <div className="mt-1 h-1 bg-stone-800 rounded overflow-hidden" aria-hidden>
                                            <div className="h-full bg-amber-600" style={{ width: `${Math.min(100, Math.max(0, source.share * 100))}%` }} />
                                        </div>
                                    </li>
                                ))}
                                {penalties.map(penalty => (
                                    <li key={penalty.id} className="flex justify-between gap-3 text-sm text-red-400">
                                        <span className="truncate">{penalty.label}</span>
                                        <span>−{Math.round((1 - penalty.mult) * 100)}%</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    <div className="grid sm:grid-cols-3 gap-x-8 gap-y-6 p-5">
                        <StatGroup title="Combate" rows={[
                            ['Inimigos derrotados', count(stats.totalKills)],
                            ['Chefes derrotados', count(stats.bossKills)],
                            ['Dano total', count(stats.totalDamageDealt)],
                            ['Cliques', count(stats.clicks)]
                        ]} />
                        <StatGroup title="Economia" rows={[
                            ['Ouro ganho', count(stats.totalGoldEarned)],
                            ['Itens forjados', count(stats.itemsForged)],
                            ['Minério extraído', count(stats.oreMined)],
                            ['Peixes pescados', count(stats.fishCaught)]
                        ]} />
                        <StatGroup title="Progresso" rows={[
                            ['Ciclos concluídos', count(stats.ascensions)],
                            ['Ascensões', count(voidAscensions)],
                            ['Recorde na Fenda', stats.highestRiftFloor ? `Andar ${count(stats.highestRiftFloor)}` : '—'],
                            ['Conquistas', achievements ? `${achievements.unlocked}/${achievements.total}` : '—']
                        ]} />
                    </div>
                </div>
        </div>
    );

    if (embedded) return content;

    return (
        <div data-place="book" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 tabular-nums">
            {content}
        </div>
    );
};

const Headline: React.FC<{ label: string; value: string; accent?: boolean }> = ({ label, value, accent }) => (
    <div className="bg-stone-950 px-5 py-4 flex flex-col">
        <dt className="text-xs text-stone-400">{label}</dt>
        <dd className={`mt-1 text-2xl font-bold whitespace-nowrap ${accent ? 'text-amber-500' : 'text-stone-100'}`}>{value}</dd>
    </div>
);

const SectionTitle: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
    <h3 id={id} className="text-sm font-semibold text-stone-100 mb-3">{children}</h3>
);

const StatGroup: React.FC<{ title: string; rows: Array<[label: string, value: string]> }> = ({ title, rows }) => (
    <section aria-label={title}>
        <h3 className="text-sm font-semibold text-stone-100 mb-2">{title}</h3>
        <dl>
            {rows.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 py-1.5 border-t border-stone-800 text-sm">
                    <dt className="text-stone-400">{label}</dt>
                    <dd className="font-medium text-stone-100 whitespace-nowrap">{value}</dd>
                </div>
            ))}
        </dl>
    </section>
);
