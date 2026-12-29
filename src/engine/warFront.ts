import type { Territory } from './types';

/**
 * Geografia da guerra: quem faz fronteira com quem, o que dá para atacar e quanto valem terras ligadas.
 * Tudo sai das coordenadas, então mapas de saves antigos também ganham fronteiras.
 */

/** O mapa é desenhado em 600 x 400: a distância precisa ser a mesma que se vê na tela */
const X_UNIT = 30;
const Y_UNIT = 20;
/** Sem nenhuma terra, a guilda desembarca em um dos territórios mais fracos */
export const LANDING_OPTIONS = 3;
export const LINK_BONUS_PER_LAND = 0.1;
export const LINK_BONUS_MAX_LANDS = 3;

type Point = { x: number; y: number };

export const mapDistanceSquared = (a: Point, b: Point): number => ((a.x - b.x) * X_UNIT) ** 2 + ((a.y - b.y) * Y_UNIT) ** 2;

const isLand = (t: Territory) => t.owner !== 'Ocean' && Boolean(t.coordinates);

const cache = new WeakMap<Territory[], Map<string, string[]>>();

/**
 * Duas terras são vizinhas quando nenhuma outra fica dentro do círculo que tem as duas nas pontas.
 * Essa regra (grafo de Gabriel) sempre liga o mapa inteiro: nenhuma terra fica inalcançável.
 */
export function getNeighbors(territories: Territory[]): Map<string, string[]> {
    const known = cache.get(territories);
    if (known) return known;
    const lands = territories.filter(isLand);
    const neighbors = new Map<string, string[]>(lands.map(t => [t.id, []]));
    lands.forEach((a, i) => lands.slice(i + 1).forEach(b => {
        const width = mapDistanceSquared(a.coordinates, b.coordinates);
        const blocked = lands.some(c => c !== a && c !== b
            && mapDistanceSquared(a.coordinates, c.coordinates) + mapDistanceSquared(b.coordinates, c.coordinates) < width);
        if (blocked) return;
        neighbors.get(a.id)!.push(b.id);
        neighbors.get(b.id)!.push(a.id);
    }));
    cache.set(territories, neighbors);
    return neighbors;
}

/** Territórios inimigos que a guilda pode sitiar agora, do mais fraco ao mais forte. */
export function getReachableTargets(territories: Territory[]): Territory[] {
    const lands = territories.filter(isLand);
    const enemies = lands.filter(t => t.owner !== 'player').sort((a, b) => a.difficulty - b.difficulty);
    const owned = new Set(lands.filter(t => t.owner === 'player').map(t => t.id));
    if (owned.size === 0) return enemies.slice(0, LANDING_OPTIONS);
    const neighbors = getNeighbors(territories);
    return enemies.filter(t => neighbors.get(t.id)!.some(id => owned.has(id)));
}

export const isReachable = (territories: Territory[], id: string): boolean => getReachableTargets(territories).some(t => t.id === id);

/** Quantas terras da guilda fazem fronteira com esta */
export function countLinkedLands(territories: Territory[], id: string): number {
    const owned = new Set(territories.filter(t => t.owner === 'player').map(t => t.id));
    return (getNeighbors(territories).get(id) ?? []).filter(n => owned.has(n)).length;
}

export const getLinkBonus = (linkedLands: number): number => Math.min(LINK_BONUS_MAX_LANDS, Math.max(0, linkedLands)) * LINK_BONUS_PER_LAND;

/** Bônus do território já somado ao das terras ligadas */
export const getTerritoryBonus = (territories: Territory[], territory: Territory): number =>
    territory.bonus.value * (1 + getLinkBonus(countLinkedLands(territories, territory.id)));

/** Distância em fronteiras a partir de uma terra */
export function getHops(territories: Territory[], fromId: string): Map<string, number> {
    const neighbors = getNeighbors(territories);
    const hops = new Map([[fromId, 0]]);
    const queue = [fromId];
    for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
        for (const next of neighbors.get(id) ?? []) {
            if (hops.has(next)) continue;
            hops.set(next, hops.get(id)! + 1);
            queue.push(next);
        }
    }
    return hops;
}
