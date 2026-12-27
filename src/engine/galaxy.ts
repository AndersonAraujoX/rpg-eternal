import type { GalaxySector } from './types';

export const INITIAL_GALAXY: GalaxySector[] = [
    { id: 'g1', name: 'Terra Nova', description: 'A fertile starting world.', x: 0, y: 0, level: 10, difficulty: 1000, reward: { type: 'global_gold', value: 0.1 }, isOwned: false, type: 'planet' }, // +10% Gold
    { id: 'g2', name: 'Asteroid Belt Alpha', description: 'Rich in minerals.', x: 15, y: -10, level: 20, difficulty: 5000, reward: { type: 'mithril', value: 5 }, isOwned: false, type: 'asteroid' },
    { id: 'g3', name: 'Crimson Moon', description: 'Orbiting a gas giant.', x: -20, y: 15, level: 30, difficulty: 15000, reward: { type: 'global_damage', value: 0.1 }, isOwned: false, type: 'planet' }, // +10% Dmg
    { id: 'g4', name: 'Void Outpost', description: 'Abandoned station.', x: 30, y: 30, level: 50, difficulty: 50000, reward: { type: 'souls', value: 5 }, isOwned: false, type: 'nebula' },
    { id: 'g5', name: 'Ice Giant', description: 'Frozen wasteland.', x: -40, y: -20, level: 70, difficulty: 100000, reward: { type: 'gold', value: 500 }, isOwned: false, type: 'planet' },
    { id: 'g6', name: 'Molten Core', description: 'Unstable planet.', x: 50, y: 0, level: 90, difficulty: 250000, reward: { type: 'mining_speed', value: 0.2 }, isOwned: false, type: 'planet', hazardLevel: 'safe' }, // +20% Mining
    { id: 'g7', name: 'Stardust Nebula', description: 'Concentrated mystic energy.', x: 0, y: 60, level: 120, difficulty: 500000, reward: { type: 'starlight', value: 1 }, isOwned: false, type: 'nebula', hazardLevel: 'low' },
    { id: 'g8', name: 'The Black Sun', description: 'Ancient star.', x: -60, y: 60, level: 150, difficulty: 1000000, reward: { type: 'global_xp', value: 0.2 }, isOwned: false, type: 'star', hazardLevel: 'medium' }, // +20% XP
    { id: 'g9', name: 'Cyber Prime', description: 'Technological ruin.', x: 80, y: -40, level: 180, difficulty: 2000000, reward: { type: 'global_gold', value: 0.5 }, isOwned: false, type: 'planet', hazardLevel: 'high' }, // +50% Gold
    { id: 'g10', name: 'Omega Point', description: 'Edge of the galaxy.', x: 0, y: -80, level: 250, difficulty: 5000000, reward: { type: 'starlight', value: 5 }, isOwned: false, type: 'star', hazardLevel: 'extreme' },


    // Fillers
    { id: 'g11', name: 'Kepler-186f', description: 'Habitable zone.', x: -10, y: -30, level: 15, difficulty: 2000, reward: { type: 'gold', value: 100 }, isOwned: false, type: 'planet' },
    { id: 'g12', name: 'Proxima Centauri', description: 'Red Dwarf neighbor.', x: 20, y: 20, level: 25, difficulty: 8000, reward: { type: 'global_damage', value: 0.05 }, isOwned: false, type: 'star' }, // +5% Dmg
    { id: 'g13', name: 'Sirius B', description: 'White Dwarf.', x: -30, y: 40, level: 40, difficulty: 30000, reward: { type: 'mithril', value: 10 }, isOwned: false, type: 'star' },
    { id: 'g14', name: 'Pillars of Creation', description: 'Star factory.', x: 60, y: -60, level: 100, difficulty: 300000, reward: { type: 'souls', value: 10 }, isOwned: false, type: 'nebula' },
    { id: 'g15', name: 'Titan', description: 'Methane lakes.', x: -50, y: -50, level: 60, difficulty: 80000, reward: { type: 'gold', value: 1000 }, isOwned: false, type: 'planet' },

    // ── Setores Cósmicos Ocultos (Desbloqueados por Radar Cósmico das Backrooms) ──
    { id: 'g16', name: 'Nexus Transdimensional', description: 'Fenda cósmica unindo o espaço sideral às Backrooms.', x: 100, y: 100, level: 120, difficulty: 800000, reward: { type: 'starlight', value: 3 }, isOwned: false, type: 'nebula', hazardLevel: 'high' },
    { id: 'g17', name: 'Cemitério Dreadnought', description: 'Ruínas de frotas de guerra titânicas ricas em ligas espaciais.', x: -90, y: 90, level: 180, difficulty: 2500000, reward: { type: 'global_damage', value: 0.25 }, isOwned: false, type: 'star', hazardLevel: 'extreme' },
    { id: 'g18', name: 'Abismo da Singularidade', description: 'O horizonte de eventos cósmico final onde a realidade colapsa.', x: 120, y: -120, level: 250, difficulty: 6000000, reward: { type: 'global_xp', value: 0.50 }, isOwned: false, type: 'star', hazardLevel: 'extreme' }
];

/** Setores que só o Radar Cósmico da M.E.G. revela. */
export const HIDDEN_SECTOR_IDS: readonly string[] = ['g16', 'g17', 'g18'];

export const isSectorVisible = (sector: GalaxySector, techs: readonly string[]): boolean =>
    sector.isOwned || !HIDDEN_SECTOR_IDS.includes(sector.id) || techs.includes('cosmic_radar');

/** Saves antigos guardavam a galáxia inteira: acrescenta os setores criados depois. */
export const mergeGalaxy = (saved: GalaxySector[]): GalaxySector[] =>
    [...saved, ...INITIAL_GALAXY.filter(s => !saved.some(o => o.id === s.id))];

export const ASTEROID_MINING_MULT = 1.4;

/** Mineração de Asteroides: +40% nos recursos que os setores conquistados rendem. */
export const boostGalaxyIncome = <T extends { gold: number; mithril: number; souls: number }>(income: T, techs: readonly string[]): T =>
    techs.includes('asteroid_mining') ? {
        ...income,
        gold: Math.round(income.gold * ASTEROID_MINING_MULT),
        mithril: Math.round(income.mithril * ASTEROID_MINING_MULT),
        souls: Math.round(income.souls * ASTEROID_MINING_MULT)
    } : income;

export const calculateGalaxyIncome = (galaxy: GalaxySector[]) => {
    const income = { gold: 0, mithril: 0, souls: 0, starlight: 0 };
    galaxy.filter(s => s.isOwned).forEach(s => {
        if (s.reward.type === 'gold') income.gold += s.reward.value;
        if (s.reward.type === 'mithril') income.mithril += s.reward.value;
        if (s.reward.type === 'souls') income.souls += s.reward.value;
        if (s.reward.type === 'starlight') income.starlight += s.reward.value;
    });
    return income;
};

export const calculateGalaxyBuffs = (galaxy: GalaxySector[]) => {
    const buffs = { goldMult: 0, damageMult: 0, xpMult: 0, miningSpeed: 0 };
    galaxy.filter(s => s.isOwned).forEach(s => {
        if (s.reward.type === 'global_gold') buffs.goldMult += s.reward.value;
        if (s.reward.type === 'global_damage') buffs.damageMult += s.reward.value;
        if (s.reward.type === 'global_xp') buffs.xpMult += s.reward.value;
        if (s.reward.type === 'mining_speed') buffs.miningSpeed += s.reward.value;
    });
    return buffs;
};
