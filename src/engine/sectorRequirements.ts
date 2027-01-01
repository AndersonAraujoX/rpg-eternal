import type { GalaxySector, Spaceship } from './types';
import { boostGalaxyIncome, calculateGalaxyIncome } from './galaxy';

/** Alcance do salto: distância em ly por nível do Motor */
export const RANGE_PER_ENGINE = 25;
export const SECTOR_FUEL_COST = 5;
const SCANNER_STEP = 0.1;
/** Scanner da nave e Scanner Galáctico juntos não passam disto */
const MAX_SCANNER_CUT = 0.7;

const HAZARD_SHIELDS: Record<NonNullable<GalaxySector['hazardLevel']>, number> = { safe: 1, low: 2, medium: 3, high: 4, extreme: 5 };

export type RequirementId = 'range' | 'shields' | 'hull' | 'fuel' | 'power';

export interface SectorRequirement {
    id: RequirementId;
    label: string;
    met: boolean;
    /** O que a pessoa tem e o que o setor pede, já arredondados para a tela */
    have: number;
    need: number;
    unit: string;
    /** O que fazer quando falta */
    hint: string;
}

export const getJumpRange = (ship: Spaceship): number => Math.max(0, ship.parts.engine || 0) * RANGE_PER_ENGINE;

export const getSectorDistance = (sector: Pick<GalaxySector, 'x' | 'y'>): number => Math.hypot(sector.x, sector.y);

export const getRequiredPower = (sector: Pick<GalaxySector, 'difficulty'>, ship: Spaceship, starlightScanner = 0): number => {
    const base = Number.isFinite(sector.difficulty) ? Math.max(0, sector.difficulty) : 0;
    // O Scanner sai de fábrica no nível 1: só as melhorias contam
    const levels = Math.max(0, (ship.parts.scanners || 1) - 1) + Math.max(0, starlightScanner);
    return Math.floor(base * (1 - Math.min(MAX_SCANNER_CUT, levels * SCANNER_STEP)));
};

export function getSectorRequirements(sector: GalaxySector, ship: Spaceship, partyPower: number, starlightScanner = 0): SectorRequirement[] {
    const range = getJumpRange(ship);
    // Para cima: 25,1 ly não pode aparecer como 25 e reprovado
    const distance = Math.ceil(getSectorDistance(sector));
    const shields = HAZARD_SHIELDS[sector.hazardLevel ?? 'safe'] ?? 1;
    const power = getRequiredPower(sector, ship, starlightScanner);
    return [
        { id: 'range', label: 'Alcance', have: range, need: distance, met: range >= distance, unit: ' ly', hint: 'Melhore o Motor da nave.' },
        { id: 'shields', label: 'Escudos', have: ship.parts.shields, need: shields, met: ship.parts.shields >= shields, unit: '', hint: 'Melhore os Escudos da nave.' },
        { id: 'fuel', label: 'Combustível', have: Math.floor(ship.fuel), need: SECTOR_FUEL_COST, met: ship.fuel >= SECTOR_FUEL_COST, unit: '', hint: 'Espere a nave reabastecer.' },
        { id: 'power', label: 'Poder', have: Math.floor(partyPower), need: power, met: partyPower >= power, unit: '', hint: 'Fortaleça os heróis ou melhore os Scanners.' },
        // O casco se recupera sozinho: só vira requisito quando está destruído
        ...(ship.hull <= 0 ? [{ id: 'hull' as const, label: 'Casco', have: 0, need: 1, met: false, unit: '', hint: 'Espere o casco se recuperar.' }] : [])
    ];
}

const PASSIVE_LABEL: Partial<Record<GalaxySector['reward']['type'], string>> = {
    global_gold: 'de ouro em todo o jogo', global_damage: 'de dano dos heróis', global_xp: 'de XP', mining_speed: 'de velocidade de mineração'
};
const INCOME_LABEL = { gold: 'de ouro', mithril: 'de mithril', souls: 'almas', starlight: 'de Luz Estelar' } as const;

/** Rendimento exato do setor com as pesquisas atuais: bônus permanente ou recurso a cada 10 segundos. */
export function describeSectorYield(sector: GalaxySector, techs: readonly string[] = []): string {
    const { reward } = sector;
    if (!reward || !Number.isFinite(reward.value)) return 'Sem rendimento';
    const passive = PASSIVE_LABEL[reward.type];
    if (passive) return `+${Math.round(reward.value * 100)}% ${passive}`;
    const income = boostGalaxyIncome(calculateGalaxyIncome([{ ...sector, isOwned: true }]), techs);
    const key = (Object.keys(INCOME_LABEL) as (keyof typeof INCOME_LABEL)[]).find(k => income[k] > 0);
    return key ? `+${income[key].toLocaleString('pt-BR')} ${INCOME_LABEL[key]} a cada 10 s` : 'Sem rendimento';
}
