import type { GalaxySector } from './types';

/** `difficulty` é o Poder exigido: de 10 milhões, quando a Galáxia abre (Chefe Nv. 100), a 20 bilhões, por volta do andar 220. */
export const INITIAL_GALAXY: GalaxySector[] = [
    { id: 'g1', name: 'Terra Nova', description: 'Um mundo inicial fértil.', x: 0, y: 0, level: 10, difficulty: 10_000_000, reward: { type: 'global_gold', value: 0.1 }, isOwned: false, type: 'planet' }, // +10% Gold
    { id: 'g2', name: 'Cinturão de Asteroides Alfa', description: 'Rico em minerais.', x: 15, y: -10, level: 20, difficulty: 25_000_000, reward: { type: 'mithril', value: 5 }, isOwned: false, type: 'asteroid' },
    { id: 'g3', name: 'Lua Carmesim', description: 'Orbita um gigante gasoso.', x: -20, y: 15, level: 30, difficulty: 60_000_000, reward: { type: 'global_damage', value: 0.1 }, isOwned: false, type: 'planet' }, // +10% Dmg
    { id: 'g4', name: 'Posto do Vazio', description: 'Estação abandonada.', x: 30, y: 30, level: 50, difficulty: 160_000_000, reward: { type: 'souls', value: 5 }, isOwned: false, type: 'nebula' },
    { id: 'g5', name: 'Gigante de Gelo', description: 'Deserto congelado.', x: -40, y: -20, level: 70, difficulty: 400_000_000, reward: { type: 'global_gold', value: 0.15 }, isOwned: false, type: 'planet' },
    { id: 'g6', name: 'Núcleo Derretido', description: 'Planeta instável.', x: 50, y: 0, level: 90, difficulty: 600_000_000, reward: { type: 'mining_speed', value: 0.2 }, isOwned: false, type: 'planet', hazardLevel: 'safe' }, // +20% Mining
    { id: 'g7', name: 'Nebulosa de Poeira Estelar', description: 'Energia mística concentrada.', x: 0, y: 60, level: 120, difficulty: 1_400_000_000, reward: { type: 'starlight', value: 1 }, isOwned: false, type: 'nebula', hazardLevel: 'low' },
    { id: 'g8', name: 'O Sol Negro', description: 'Estrela ancestral.', x: -60, y: 60, level: 150, difficulty: 3_000_000_000, reward: { type: 'global_xp', value: 0.2 }, isOwned: false, type: 'star', hazardLevel: 'medium' }, // +20% XP
    { id: 'g9', name: 'Cyber Prime', description: 'Ruína tecnológica.', x: 80, y: -40, level: 180, difficulty: 5_000_000_000, reward: { type: 'global_gold', value: 0.5 }, isOwned: false, type: 'planet', hazardLevel: 'high' }, // +50% Gold
    { id: 'g10', name: 'Ponto Ômega', description: 'Borda da galáxia.', x: 0, y: -80, level: 250, difficulty: 12_000_000_000, reward: { type: 'starlight', value: 5 }, isOwned: false, type: 'star', hazardLevel: 'extreme' },


    // Fillers
    { id: 'g11', name: 'Kepler-186f', description: 'Zona habitável.', x: -10, y: -30, level: 15, difficulty: 15_000_000, reward: { type: 'star_fragments', value: 2 }, isOwned: false, type: 'planet' },
    { id: 'g12', name: 'Proxima Centauri', description: 'Anã vermelha vizinha.', x: 20, y: 20, level: 25, difficulty: 40_000_000, reward: { type: 'global_damage', value: 0.05 }, isOwned: false, type: 'star' }, // +5% Dmg
    { id: 'g13', name: 'Sirius B', description: 'Anã branca.', x: -30, y: 40, level: 40, difficulty: 100_000_000, reward: { type: 'mithril', value: 10 }, isOwned: false, type: 'star' },
    { id: 'g14', name: 'Pilares da Criação', description: 'Berçário de estrelas.', x: 60, y: -60, level: 100, difficulty: 900_000_000, reward: { type: 'souls', value: 10 }, isOwned: false, type: 'nebula' },
    { id: 'g15', name: 'Titã', description: 'Lagos de metano.', x: -50, y: -50, level: 60, difficulty: 250_000_000, reward: { type: 'mining_speed', value: 0.15 }, isOwned: false, type: 'planet' },

    // ── Setores Cósmicos Ocultos (Desbloqueados por Radar Cósmico do Limiar) ──
    { id: 'g16', name: 'Nexus Transdimensional', description: 'Fenda cósmica unindo o espaço sideral ao Limiar.', x: 100, y: 100, level: 120, difficulty: 2_000_000_000, reward: { type: 'starlight', value: 3 }, isOwned: false, type: 'nebula', hazardLevel: 'high' },
    { id: 'g17', name: 'Cemitério Dreadnought', description: 'Ruínas de frotas de guerra titânicas ricas em ligas espaciais.', x: -90, y: 90, level: 180, difficulty: 7_000_000_000, reward: { type: 'global_damage', value: 0.25 }, isOwned: false, type: 'star', hazardLevel: 'extreme' },
    { id: 'g18', name: 'Abismo da Singularidade', description: 'O horizonte de eventos cósmico final onde a realidade colapsa.', x: 120, y: -120, level: 250, difficulty: 20_000_000_000, reward: { type: 'global_xp', value: 0.50 }, isOwned: false, type: 'star', hazardLevel: 'extreme' }
];

/** Setores que só o Radar Cósmico da M.E.G. revela. */
export const HIDDEN_SECTOR_IDS: readonly string[] = ['g16', 'g17', 'g18'];

export const isSectorVisible = (sector: GalaxySector, techs: readonly string[]): boolean =>
    sector.isOwned || !HIDDEN_SECTOR_IDS.includes(sector.id) || techs.includes('cosmic_radar');

/** Saves guardam a galáxia inteira: dela só vale o que foi conquistado; o resto vem da versão atual do jogo. */
export const mergeGalaxy = (saved: GalaxySector[]): GalaxySector[] => {
    // Um save danificado não pode interromper o carregamento do resto do jogo
    const sectors = Array.isArray(saved) ? saved.filter(Boolean) : [];
    return [...sectors.map(s => {
        const current = INITIAL_GALAXY.find(o => o.id === s.id);
        return current ? { ...current, isOwned: s.isOwned === true } : s;
    }), ...INITIAL_GALAXY.filter(s => !sectors.some(o => o.id === s.id))];
};

export const ASTEROID_MINING_MULT = 1.4;

/** Mineração de Asteroides: +40% nos recursos que os setores conquistados rendem. */
export const boostGalaxyIncome = <T extends { gold: number; mithril: number; souls: number }>(income: T, techs: readonly string[]): T =>
    techs.includes('asteroid_mining') ? {
        ...income,
        gold: Math.round(income.gold * ASTEROID_MINING_MULT),
        mithril: Math.round(income.mithril * ASTEROID_MINING_MULT),
        souls: Math.round(income.souls * ASTEROID_MINING_MULT)
    } : income;

type Reward = GalaxySector['reward'];

/** Recompensas dos setores conquistados; saves antigos podem ter setor vazio ou sem recompensa válida. */
const getOwnedRewards = (galaxy: readonly GalaxySector[] | null | undefined): Reward[] =>
    (Array.isArray(galaxy) ? galaxy as readonly (Partial<GalaxySector> | null)[] : []).flatMap(s =>
        s?.isOwned && s.reward && Number.isFinite(s.reward.value) ? [s.reward] : []);

const sumRewards = (rewards: Reward[], type: Reward['type']): number =>
    rewards.reduce((total, r) => r.type === type ? total + r.value : total, 0);

export const calculateGalaxyIncome = (galaxy: readonly GalaxySector[] | null | undefined) => {
    const owned = getOwnedRewards(galaxy);
    return {
        gold: sumRewards(owned, 'gold'),
        mithril: sumRewards(owned, 'mithril'),
        souls: sumRewards(owned, 'souls'),
        starlight: sumRewards(owned, 'starlight'),
        starFragments: sumRewards(owned, 'star_fragments')
    };
};

/** Os setores pagam a cada ciclo; Luz Estelar e Fragmentos Estelares, mais raros, têm o valor contado por minuto. */
export const GALAXY_INCOME_SECONDS = 10;

/** Renda extra dos setores perigosos (Luz Estelar por minuto, Platina por ciclo): quem investiu em Escudos para tomá-los recebe mais. */
export const HAZARD_SECTOR_YIELD: Record<NonNullable<GalaxySector['hazardLevel']>, { starlight: number; platinum: number }> = {
    safe: { starlight: 0, platinum: 0 },
    low: { starlight: 0, platinum: 0 },
    medium: { starlight: 0, platinum: 0 },
    high: { starlight: 1, platinum: 1 },
    extreme: { starlight: 3, platinum: 3 }
};

export const getSectorHazardYield = (sector: GalaxySector): { starlight: number; platinum: number } =>
    HAZARD_SECTOR_YIELD[sector.hazardLevel ?? 'safe'] ?? HAZARD_SECTOR_YIELD.safe;

export const calculateHazardYield = (galaxy: readonly GalaxySector[]): { starlight: number; platinum: number } =>
    galaxy.filter(s => s?.isOwned).map(getSectorHazardYield)
        .reduce((sum, y) => ({ starlight: sum.starlight + y.starlight, platinum: sum.platinum + y.platinum }), { starlight: 0, platinum: 0 });

export const calculateGalaxyBuffs = (galaxy: readonly GalaxySector[] | null | undefined) => {
    const owned = getOwnedRewards(galaxy);
    return {
        goldMult: sumRewards(owned, 'global_gold'),
        damageMult: sumRewards(owned, 'global_damage'),
        xpMult: sumRewards(owned, 'global_xp'),
        miningSpeed: sumRewards(owned, 'mining_speed')
    };
};
