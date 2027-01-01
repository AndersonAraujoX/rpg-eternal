import { useState, type ReactNode } from 'react';
import { Check, X } from 'lucide-react';
import { HIDDEN_SECTOR_IDS } from '../../engine/galaxy';
import { WARP_TECH_ID, getJumpFuelCost } from '../../engine/rocketRewards';
import { LAPLACE_THEMES } from '../../engine/laplaceTheme';
import { describeSectorYield, getJumpRange, getSectorDistance, getSectorRequirements } from '../../engine/sectorRequirements';
import type { GalaxySector, Spaceship } from '../../engine/types';
import { formatNumber } from '../../utils';

interface GalaxyMapProps {
    sectors: GalaxySector[];
    spaceship: Spaceship;
    partyPower: number;
    /** Nível do Scanner Galáctico comprado com Luz Estelar */
    starlightScanner?: number;
    megTechs?: string[];
    /** Naves da Frota em cada setor */
    miners?: Readonly<Record<string, number>>;
    onConquer: (sector: GalaxySector) => void;
    /** Ações extras no painel do setor, como despachar naves */
    renderSectorActions?: (sector: GalaxySector) => ReactNode;
}

type SectorState = 'owned' | 'ready' | 'blocked' | 'far';

const TYPE_LABEL: Record<GalaxySector['type'], string> = { planet: 'Planeta', asteroid: 'Asteroide', nebula: 'Nebulosa', star: 'Estrela' };
const HAZARD_LABEL = { safe: 'Seguro', low: 'Baixo', medium: 'Médio', high: 'Alto', extreme: 'Extremo' } as const;
const STATE_LABEL: Record<SectorState, string> = { owned: 'Conquistado', ready: 'Pronto para conquistar', blocked: 'Falta requisito', far: 'Fora do alcance' };
const STATE_CLASS: Record<SectorState, string> = { owned: 'text-emerald-400', ready: 'text-amber-400', blocked: 'text-red-400', far: 'text-zinc-500' };

/** Cada tipo tem uma silhueta própria: dá para distinguir sem depender da cor */
function SectorGlyph({ type, size = 18 }: { type: GalaxySector['type']; size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            {type === 'planet' && <><circle cx="10" cy="10" r="5.5" /><ellipse cx="10" cy="10" rx="9.2" ry="2.6" fill="none" stroke="currentColor" strokeWidth="1.3" transform="rotate(-20 10 10)" /></>}
            {type === 'asteroid' && <path d="M6 3l6-1 5 4 1 6-5 6-7-1-4-5 1-6z" />}
            {type === 'nebula' && <path d="M5 15a4 4 0 0 1-.6-7.9A5 5 0 0 1 14 5.6a4.8 4.8 0 0 1 1 9.4z" fillOpacity=".35" stroke="currentColor" strokeWidth="1.3" strokeDasharray="2 1.4" />}
            {type === 'star' && <path d="M10 0l2.2 7.8L20 10l-7.8 2.2L10 20l-2.2-7.8L0 10l7.8-2.2z" />}
        </svg>
    );
}

export function GalaxyMap({ sectors, spaceship, partyPower, starlightScanner = 0, megTechs, miners, onConquer, renderSectorActions }: GalaxyMapProps) {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const range = getJumpRange(spaceship);
    const jumpCost = getJumpFuelCost(megTechs?.includes(WARP_TECH_ID) ?? false);
    const entries = sectors.map(sector => {
        const requirements = getSectorRequirements(sector, spaceship, partyPower, starlightScanner, jumpCost);
        const missing = requirements.filter(r => !r.met);
        const state: SectorState = sector.isOwned ? 'owned' : !missing.length ? 'ready' : missing.some(r => r.id === 'range') ? 'far' : 'blocked';
        return { sector, requirements, missing, state };
    });
    // Sem escolha, mostra o próximo passo: o setor mais fácil já liberado, ou o mais perto que falta
    const pending = entries.filter(e => e.state !== 'owned');
    const suggestion = pending.filter(e => e.state === 'ready').sort((a, b) => a.sector.difficulty - b.sector.difficulty)[0]
        ?? [...pending].sort((a, b) => getSectorDistance(a.sector) - getSectorDistance(b.sector))[0] ?? entries[0];
    const selected = entries.find(e => e.sector.id === selectedId) ?? suggestion;

    // Mesma escala para setores, rotas e alcance: o círculo mostra a distância de verdade
    const extent = Math.max(90, ...sectors.map(s => Math.max(Math.abs(s.x), Math.abs(s.y)))) + 14;
    const percent = (v: number) => `${((v + extent) / (extent * 2)) * 100}%`;

    const theme = LAPLACE_THEMES[selected && HIDDEN_SECTOR_IDS.includes(selected.sector.id) ? 'cosmopunk' : 'nasapunk'];
    const mapTheme = LAPLACE_THEMES.nasapunk;

    return (
        <div className="h-full overflow-y-auto md:overflow-hidden flex flex-col md:flex-row bg-zinc-950">
            <div className="shrink-0 md:shrink md:flex-1 md:min-w-0 flex flex-col p-2 gap-2">
                <div className="md:flex-1 md:min-h-0 flex items-center justify-center md:[container-type:size]">
                    <div className={`relative w-full aspect-square overflow-hidden md:w-[min(100cqw,100cqh)] ${mapTheme.insetClass}`}>
                        <svg className="absolute inset-0 w-full h-full" viewBox={`${-extent} ${-extent} ${extent * 2} ${extent * 2}`} aria-hidden>
                            <g className="stroke-zinc-800" strokeWidth={0.4}>
                                <line x1={-extent} x2={extent} y1={0} y2={0} /><line y1={-extent} y2={extent} x1={0} x2={0} />
                            </g>
                            <circle data-testid="jump-range" r={range} className="fill-amber-500/5 stroke-amber-500" strokeWidth={0.8} strokeDasharray="3 2" />
                            {entries.filter(e => e.state === 'owned').map(({ sector }) => (
                                <line key={sector.id} data-testid="sector-route" x1={0} y1={0} x2={sector.x} y2={sector.y} className="stroke-emerald-500" strokeWidth={0.7} />
                            ))}
                            {selected && selected.state !== 'owned' && (
                                <line x1={0} y1={0} x2={selected.sector.x} y2={selected.sector.y} className={selected.state === 'far' ? 'stroke-zinc-500' : 'stroke-amber-500'} strokeWidth={0.7} strokeDasharray="1.5 1.5" />
                            )}
                            {/* Base central */}
                            <g className="fill-none stroke-zinc-300" strokeWidth={0.8}>
                                <circle r={9} /><path d="M-12 0h4M8 0h4M0-12v4M0 8v4" />
                            </g>
                        </svg>
                        {entries.map(({ sector, state }) => {
                            const isSelected = sector.id === selected?.sector.id;
                            return (
                                <button
                                    key={sector.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    aria-label={`${sector.name}, ${TYPE_LABEL[sector.type] ?? 'Setor'}: ${STATE_LABEL[state]}${miners?.[sector.id] ? `, ${miners[sector.id]} minerando` : ''}`}
                                    title={sector.name}
                                    onClick={() => setSelectedId(sector.id)}
                                    className={`absolute -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center border hover:border-zinc-400 ${STATE_CLASS[state]} ${isSelected ? 'z-10 border-amber-400 bg-zinc-950' : 'border-transparent'}`}
                                    style={{ left: percent(sector.x), top: percent(sector.y) }}
                                >
                                    <SectorGlyph type={sector.type} />
                                    {miners?.[sector.id] ? <span className="absolute -top-1 -right-1 px-0.5 bg-zinc-950 text-[10px] font-bold text-zinc-100" aria-hidden>{miners[sector.id]}</span> : null}
                                </button>
                            );
                        })}
                        <span className={`absolute left-1 top-1 px-1.5 py-0.5 text-[10px] tabular-nums ${mapTheme.badgeClass}`}>Alcance {range} ly</span>
                    </div>
                </div>
                <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-zinc-400" aria-label="Legenda do mapa">
                    {(Object.keys(TYPE_LABEL) as GalaxySector['type'][]).map(type => (
                        <span key={type} className="flex items-center gap-1"><SectorGlyph type={type} size={12} /> {TYPE_LABEL[type]}</span>
                    ))}
                    {(Object.keys(STATE_LABEL) as SectorState[]).map(state => (
                        <span key={state} className="flex items-center gap-1"><span className={`w-2 h-2 bg-current ${STATE_CLASS[state]}`} /> {STATE_LABEL[state]}</span>
                    ))}
                </div>
            </div>

            {selected && (
                <aside aria-label="Inspeção do setor" className={`shrink-0 m-2 md:ml-0 md:w-72 md:overflow-y-auto p-3 flex flex-col gap-3 ${theme.panelClass}`}>
                    <div>
                        <div className={`text-[10px] font-bold flex items-center gap-1.5 ${theme.accentTextClass}`}>
                            <SectorGlyph type={selected.sector.type} size={12} /> {TYPE_LABEL[selected.sector.type] ?? 'Setor'}
                        </div>
                        <h3 className="text-base font-bold text-zinc-100">{selected.sector.name}</h3>
                        <p className="text-xs text-zinc-400">{selected.sector.description}</p>
                    </div>
                    <dl className={`grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-y py-2 text-xs tabular-nums ${theme.dividerClass}`}>
                        <dt className="text-zinc-400">Situação</dt><dd className={`text-right font-bold ${STATE_CLASS[selected.state]}`}>{STATE_LABEL[selected.state]}</dd>
                        <dt className="text-zinc-400">Nível dos inimigos</dt><dd className="text-right text-zinc-200">{selected.sector.level}</dd>
                        <dt className="text-zinc-400">Perigo</dt><dd className="text-right text-zinc-200">{HAZARD_LABEL[selected.sector.hazardLevel ?? 'safe'] ?? 'Seguro'}</dd>
                    </dl>
                    <div>
                        <div className="text-[10px] text-zinc-400">{selected.state === 'owned' ? 'Rendendo agora' : 'Rendimento ao conquistar'}</div>
                        <div data-testid="sector-yield" className={`text-sm font-bold ${theme.accentTextClass}`}>{describeSectorYield(selected.sector, megTechs)}</div>
                    </div>
                    {selected.state !== 'owned' && (
                        <ul aria-label="Requisitos" className="space-y-1.5 text-xs">
                            {selected.requirements.map(r => (
                                <li key={r.id} data-testid={`requirement-${r.id}`} data-met={r.met}>
                                    <div className="flex items-center gap-1.5">
                                        {r.met ? <Check size={14} className="text-emerald-400" aria-label="Atendido" /> : <X size={14} className="text-red-400" aria-label="Falta" />}
                                        <span className="text-zinc-200">{r.label}</span>
                                        <span className={`ml-auto tabular-nums ${r.met ? 'text-zinc-400' : 'text-red-400'}`}>{formatNumber(r.have)} / {formatNumber(r.need)}{r.unit}</span>
                                    </div>
                                    {!r.met && <p className="pl-5 text-[11px] text-zinc-400">{r.hint}</p>}
                                </li>
                            ))}
                        </ul>
                    )}
                    {selected.state !== 'owned' && (
                        <button
                            type="button"
                            disabled={selected.missing.length > 0}
                            onClick={() => onConquer(selected.sector)}
                            className={`px-3 py-2 text-xs font-bold disabled:cursor-not-allowed ${selected.missing.length ? 'bg-zinc-800 text-zinc-500 border border-zinc-700' : theme.primaryButtonClass}`}
                        >
                            {selected.missing.length ? `Falta: ${selected.missing.map(r => r.label).join(', ')}` : 'Conquistar setor'}
                        </button>
                    )}
                    {renderSectorActions?.(selected.sector)}
                </aside>
            )}
        </div>
    );
}
