/**
 * 2D Tactical Dungeon Grid Crawler Engine
 * Retro step-by-step dungeon crawling with Fog of War, traps, shrines, and class perks.
 */

export type GridTileType = 'floor' | 'wall' | 'trap' | 'chest' | 'altar' | 'elite_monster' | 'stairs_down';

export interface GridTile {
    x: number;
    y: number;
    type: GridTileType;
    explored: boolean;
    visited: boolean;
    cleared: boolean;
}

export interface DungeonGridState {
    width: number;
    height: number;
    depth: number;
    tiles: GridTile[][];
    playerPosition: { x: number; y: number };
    keysFound: number;
    goldLooted: number;
    partyHp: number;
    maxPartyHp: number;
    floorCompleted: boolean;
    combatTriggered: boolean;
}

export type MoveDirection = 'up' | 'down' | 'left' | 'right';

/**
 * Creates a new procedural 2D dungeon grid with outer walls and balanced encounters.
 */
export const createDungeonGrid = (
    width: number = 8,
    height: number = 8,
    depth: number = 1,
    rng: () => number = Math.random
): DungeonGridState => {
    const w = Math.max(4, width);
    const h = Math.max(4, height);

    const tiles: GridTile[][] = [];

    for (let y = 0; y < h; y++) {
        const row: GridTile[] = [];
        for (let x = 0; x < w; x++) {
            const isBorder = x === 0 || y === 0 || x === w - 1 || y === h - 1;
            let type: GridTileType = isBorder ? 'wall' : 'floor';

            if (!isBorder) {
                const roll = rng();
                if (roll < 0.10) type = 'wall';
                else if (roll < 0.20) type = 'trap';
                else if (roll < 0.30) type = 'chest';
                else if (roll < 0.38) type = 'altar';
                else if (roll < 0.48) type = 'elite_monster';
            }

            row.push({
                x,
                y,
                type,
                explored: false,
                visited: false,
                cleared: false
            });
        }
        tiles.push(row);
    }

    // Designate starting tile at (1, 1) as floor and stairs at (w-2, h-2)
    tiles[1][1] = { x: 1, y: 1, type: 'floor', explored: true, visited: true, cleared: true };
    tiles[h - 2][w - 2] = { x: w - 2, y: h - 2, type: 'stairs_down', explored: false, visited: false, cleared: false };

    const state: DungeonGridState = {
        width: w,
        height: h,
        depth,
        tiles,
        playerPosition: { x: 1, y: 1 },
        keysFound: 0,
        goldLooted: 0,
        partyHp: 500,
        maxPartyHp: 500,
        floorCompleted: false,
        combatTriggered: false
    };

    return updateFogOfWar(state, 2);
};

/**
 * Updates Fog of War to reveal tiles within sight radius of player position.
 */
export const updateFogOfWar = (
    state: DungeonGridState,
    sightRadius: number = 2
): DungeonGridState => {
    const { x: px, y: py } = state.playerPosition;
    const newTiles = state.tiles.map(row =>
        row.map(tile => {
            const dist = Math.abs(tile.x - px) + Math.abs(tile.y - py);
            if (dist <= sightRadius) {
                return { ...tile, explored: true };
            }
            return tile;
        })
    );

    return { ...state, tiles: newTiles };
};

/**
 * Moves the player in a given direction, resolving walls and interactions.
 */
export const movePlayerGrid = (
    state: DungeonGridState,
    direction: MoveDirection,
    partyClasses: string[] = []
): { newState: DungeonGridState; message: string } => {
    if (state.floorCompleted) {
        return { newState: state, message: 'O andar atual já foi concluído!' };
    }

    const { x, y } = state.playerPosition;
    let targetX = x;
    let targetY = y;

    if (direction === 'up') targetY -= 1;
    else if (direction === 'down') targetY += 1;
    else if (direction === 'left') targetX -= 1;
    else if (direction === 'right') targetX += 1;

    // Bounds checking
    if (targetX < 0 || targetX >= state.width || targetY < 0 || targetY >= state.height) {
        return { newState: state, message: 'Caminho bloqueado pela borda da masmorra.' };
    }

    const targetTile = state.tiles[targetY][targetX];

    // Wall collision
    if (targetTile.type === 'wall') {
        return { newState: state, message: 'Uma parede de pedra sólida bloqueia o caminho.' };
    }

    // Execute movement
    let newPartyHp = state.partyHp;
    let newGold = state.goldLooted;
    let newKeys = state.keysFound;
    let isFloorDone: boolean = state.floorCompleted;
    let combatTriggered = false;
    let interactionMsg = 'Você avançou pelos corredores escuros.';

    const hasRogue = partyClasses.some(c => c.toLowerCase() === 'rogue' || c.toLowerCase() === 'assassin');
    const hasPaladin = partyClasses.some(c => c.toLowerCase() === 'paladin' || c.toLowerCase() === 'cleric');

    if (!targetTile.cleared) {
        switch (targetTile.type) {
            case 'trap':
                if (hasRogue) {
                    interactionMsg = 'O Ladino da equipe desarmou a armadilha de espinhos com maestria!';
                } else {
                    const trapDmg = Math.floor(state.maxPartyHp * 0.15);
                    newPartyHp = Math.max(1, newPartyHp - trapDmg);
                    interactionMsg = `Armadilha ativada! A equipe sofreu ${trapDmg} de dano!`;
                }
                break;
            case 'chest':
                const goldFound = 250 * state.depth;
                newGold += goldFound;
                newKeys += 1;
                interactionMsg = `Baú aberto! Encontrados ${goldFound} ouro e 1 chave da masmorra.`;
                break;
            case 'altar':
                const healAmt = hasPaladin ? Math.floor(state.maxPartyHp * 0.50) : Math.floor(state.maxPartyHp * 0.25);
                newPartyHp = Math.min(state.maxPartyHp, newPartyHp + healAmt);
                interactionMsg = `Altar sagrado canalizado! A equipe recuperou ${healAmt} de vida.`;
                break;
            case 'elite_monster':
                combatTriggered = true;
                interactionMsg = 'Um Guardião das Catacumbas bloqueia a passagem!';
                break;
            case 'stairs_down':
                isFloorDone = true;
                interactionMsg = 'Escadarias para o próximo andar alcançadas!';
                break;
            default:
                break;
        }
    }

    const newTiles = state.tiles.map(row => [...row]);
    newTiles[targetY][targetX] = {
        ...targetTile,
        visited: true,
        cleared: true
    };

    const movedState: DungeonGridState = {
        ...state,
        tiles: newTiles,
        playerPosition: { x: targetX, y: targetY },
        partyHp: newPartyHp,
        goldLooted: newGold,
        keysFound: newKeys,
        floorCompleted: isFloorDone,
        combatTriggered
    };

    const sight = partyClasses.some(c => c.toLowerCase() === 'mage') ? 3 : 2;
    return {
        newState: updateFogOfWar(movedState, sight),
        message: interactionMsg
    };
};
