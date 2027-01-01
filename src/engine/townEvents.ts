import type { Item } from './types';

export type TownEventType = 'merchant' | 'raid' | 'festival' | 'crisis' | 'circus';

export interface TownEvent {
    id: string;
    type: TownEventType;
    name: string;
    description: string;
    duration: number; // Seconds remaining
    startTime: number;
    rarity: 'common' | 'rare' | 'legendary';

    // Merchant Data
    items?: Item[];

    // Raid/Crisis Data
    enemyPower?: number;
    defenseProgress?: number; // 0-100

    // Festival Data
    buffType?: 'gold' | 'xp' | 'damage';
    buffValue?: number;
}

export const generateTownEvent = (gameStage: number, _activeEvents: TownEvent[]): TownEvent | null => {
    // 1. Determine Type
    const roll = Math.random();
    let type: TownEventType = 'merchant';

    if (roll < 0.3) type = 'merchant';
    else if (roll < 0.5) type = 'festival';
    else if (roll < 0.7) type = 'circus';
    else if (roll < 0.9) type = 'raid'; // Only if gameStage > 5?

    if (type === 'raid' && gameStage < 5) type = 'merchant'; // Safety for early game

    const id = `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const duration = 120 + Math.floor(Math.random() * 180); // 2-5 minutes

    const baseEvent: TownEvent = {
        id,
        type,
        name: 'Evento Desconhecido',
        description: 'Algo está acontecendo na Vila...',
        duration,
        startTime: Date.now(),
        rarity: Math.random() > 0.8 ? 'rare' : 'common'
    };

    if (type === 'merchant') {
        // Generate stock
        const stockSize = 3;
        const items: Item[] = [];
        for (let i = 0; i < stockSize; i++) {
            items.push({
                id: `merc-item-${Date.now()}-${i}`,
                name: `Artefato Misterioso ${i + 1}`,
                type: 'accessory',
                stat: 'magic',
                value: gameStage * 15,
                rarity: 'rare',
                sockets: 1,
                runes: []
            });
        }

        baseEvent.name = 'Mercador Viajante';
        baseEvent.description = 'Um mercador chegou com itens raros!';
        baseEvent.items = items;
    } else if (type === 'festival') {
        const buffRoll = Math.random();
        baseEvent.name = 'Festival da Vila';
        baseEvent.description = 'Moral em alta! Os ganhos aumentaram.';
        if (buffRoll < 0.33) {
            baseEvent.buffType = 'gold';
            baseEvent.buffValue = 0.2; // +20%
            baseEvent.name = 'Festival do Mercado';
        } else if (buffRoll < 0.66) {
            baseEvent.buffType = 'xp';
            baseEvent.buffValue = 0.2;
            baseEvent.name = 'Feira do Conhecimento';
        } else {
            baseEvent.buffType = 'damage';
            baseEvent.buffValue = 0.1;
            baseEvent.name = 'Torneio dos Guerreiros';
        }
        baseEvent.rarity = 'rare';
    } else if (type === 'circus') {
        baseEvent.name = '🎪 Circo Ambulante';
        baseEvent.description = 'O Circo Ambulante chegou com atrações bizarras e ofertas únicas!';
        baseEvent.rarity = 'legendary';
        baseEvent.duration = 300; // 5 minutos
        baseEvent.items = [
            {
                id: `circus-item-hero-${Date.now()}`,
                name: '🎟️ Convite de Recrutamento (90% Desconto)',
                type: 'currency' as any,
                slot: 'accessory',
                stat: 'speed',
                value: 500,
                rarity: 'rare',
                sockets: 0,
                runes: []
            },
            {
                id: `circus-item-legendary-${Date.now()}`,
                name: '🤡 Máscara do Palhaço Macabro',
                type: 'weapon',
                slot: 'weapon',
                stat: 'attack',
                value: Math.max(1000, gameStage * 100),
                rarity: 'legendary',
                sockets: 3,
                runes: []
            },
            {
                id: `circus-item-mystery-${Date.now()}`,
                name: '🎁 Saco Misterioso (Surpresa!)',
                type: 'material' as any,
                slot: 'armor',
                stat: 'defense',
                value: 1000,
                rarity: 'epic',
                sockets: 1,
                runes: []
            }
        ];
    } else if (type === 'raid') {
        baseEvent.name = 'Monster Raid';
        baseEvent.description = 'Monsters are attacking the town gates!';
        baseEvent.enemyPower = gameStage * 50;
        baseEvent.defenseProgress = 0;
        baseEvent.rarity = 'legendary';
    }

    return baseEvent;
};
