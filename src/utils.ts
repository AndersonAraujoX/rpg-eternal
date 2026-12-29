export const formatNumber = (num: number) => {
    if (num >= 1e18) return num.toExponential(1).replace('e+', 'e');
    if (num >= 1e15) return (num / 1e15).toFixed(1) + 'Qa';
    if (num >= 1e12) return (num / 1e12).toFixed(1) + 'T';
    if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return Math.floor(num).toString();
};

/** As duas maiores unidades bastam: "3d 4h", "2h 5min", "40s". */
export const formatPlayTime = (seconds: number): string => {
    const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    if (d > 0) return `${d}d ${h}h`;
    if (h > 0) return `${h}h ${m}min`;
    if (m > 0) return `${m}min ${total % 60}s`;
    return `${total}s`;
};

export const translateStat = (stat: string) => {
    const stats: Record<string, string> = {
        'attack': 'Ataque',
        'defense': 'Defesa',
        'hp': 'HP',
        'magic': 'Magia',
        'speed': 'Velocidade',
        'gold': 'Ouro',
        'crit': 'Crítico',
        'bossDamage': 'Dano de Chefe',
        'soulDrop': 'Almas',
        'goldDrop': 'Ouro',
        'autoReviveSpeed': 'Ressurreição'
    };
    return stats[stat] || stat;
};
