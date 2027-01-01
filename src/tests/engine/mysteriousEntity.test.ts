import { describe, it, expect } from 'vitest';
import {
    MYSTERIOUS_ENTITY_NAME,
    MYSTERIOUS_ENTITY_STAGES,
    VOID_DARK_GIFTS,
    getMysteriousEntityStage,
    getMysteriousEntityDialogue,
    getVoidDarkGiftById,
    calculateDarkGiftSoulBonus,
    getVoidDarkGiftStatuses,
} from '../../engine/mysteriousEntity';

describe('mysteriousEntity (AAA)', () => {
    describe('getMysteriousEntityStage', () => {
        it('returns the expected stage for each Ascension milestone (0, 1, 2, 3, 5)', () => {
            // Arrange & Act
            const s0 = getMysteriousEntityStage(0);
            const s1 = getMysteriousEntityStage(1);
            const s2 = getMysteriousEntityStage(2);
            const s3 = getMysteriousEntityStage(3);
            const s4 = getMysteriousEntityStage(4);
            const s5 = getMysteriousEntityStage(5);
            const s9 = getMysteriousEntityStage(9);

            // Assert
            expect(MYSTERIOUS_ENTITY_NAME).toBe('Entidade Misteriosa');
            expect(MYSTERIOUS_ENTITY_STAGES.length).toBe(5);
            expect(s0.id).toBe('threshold');
            expect(s1.id).toBe('first_seal');
            expect(s2.id).toBe('eternal_sentinel');
            expect(s3.id).toBe('void_herald');
            expect(s4.id).toBe('void_herald');
            expect(s5.id).toBe('core_witness');
            expect(s9.id).toBe('core_witness');
        });

        it('falls back to threshold stage for invalid or negative inputs', () => {
            // Arrange & Act
            const neg = getMysteriousEntityStage(-5);
            const nan = getMysteriousEntityStage(Number.NaN);
            const inf = getMysteriousEntityStage(Number.POSITIVE_INFINITY);
            const nil = getMysteriousEntityStage(null);
            const str = getMysteriousEntityStage('3');

            // Assert
            expect(neg.id).toBe('threshold');
            expect(nan.id).toBe('threshold');
            expect(inf.id).toBe('threshold');
            expect(nil.id).toBe('threshold');
            expect(str.id).toBe('threshold');
        });
    });

    describe('getMysteriousEntityDialogue', () => {
        it('returns contextual dialogue for ascension and void contexts', () => {
            // Arrange
            const asc = 1;

            // Act
            const ascensionLine = getMysteriousEntityDialogue(asc, 'ascension');
            const voidLine = getMysteriousEntityDialogue(asc, 'void');

            // Assert
            expect(ascensionLine).toContain('Doutrina');
            expect(voidLine).toContain('Eco das Almas');
            expect(ascensionLine).not.toBe(voidLine);
        });

        it('defaults to ascension dialogue when context is omitted', () => {
            // Arrange & Act
            const dialogue = getMysteriousEntityDialogue(0);

            // Assert
            expect(dialogue).toContain('Andar 100');
        });
    });

    describe('getVoidDarkGiftById', () => {
        it('returns the gift definition for a valid id', () => {
            // Arrange & Act
            const gift = getVoidDarkGiftById('soul_echo');

            // Assert
            expect(gift).not.toBeNull();
            expect(gift?.name).toBe('Eco das Almas');
            expect(gift?.cost).toBe(2);
            expect(gift?.minAscensions).toBe(1);
        });

        it('returns null for unknown or invalid gift ids', () => {
            // Arrange & Act & Assert
            expect(getVoidDarkGiftById('does_not_exist')).toBeNull();
            expect(getVoidDarkGiftById('')).toBeNull();
            expect(getVoidDarkGiftById(null)).toBeNull();
            expect(getVoidDarkGiftById(123)).toBeNull();
        });
    });

    describe('calculateDarkGiftSoulBonus', () => {
        it('scales soul bonus with ascension count and clamps minimum multiplier to 1', () => {
            // Arrange & Act
            const echoAsc0 = calculateDarkGiftSoulBonus('soul_echo', 0);
            const echoAsc3 = calculateDarkGiftSoulBonus('soul_echo', 3);
            const tideAsc5 = calculateDarkGiftSoulBonus('astral_tide', 5);
            const ultCharge = calculateDarkGiftSoulBonus('ult_charge', 5);

            // Assert
            expect(echoAsc0).toBe(500);
            expect(echoAsc3).toBe(1500);
            expect(tideAsc5).toBe(7500);
            expect(ultCharge).toBe(0);
        });

        it('returns 0 for unknown gift ids or invalid ascensions fallback safely', () => {
            // Arrange & Act & Assert
            expect(calculateDarkGiftSoulBonus('invalid', 5)).toBe(0);
            expect(calculateDarkGiftSoulBonus('soul_echo', -2)).toBe(500);
            expect(calculateDarkGiftSoulBonus('soul_echo', Number.NaN)).toBe(500);
        });
    });

    describe('getVoidDarkGiftStatuses', () => {
        it('marks gifts unlocked and affordable based on ascensions and void matter', () => {
            // Arrange & Act
            const statuses = getVoidDarkGiftStatuses(1, 2);

            // Assert
            expect(statuses.length).toBe(VOID_DARK_GIFTS.length);
            const ult = statuses.find(s => s.id === 'ult_charge');
            const echo = statuses.find(s => s.id === 'soul_echo');
            const tide = statuses.find(s => s.id === 'astral_tide');

            expect(ult?.available).toBe(true);
            expect(echo?.unlocked).toBe(true);
            expect(echo?.canAfford).toBe(true);
            expect(echo?.available).toBe(true);
            expect(echo?.soulBonusPreview).toBe(500);
            expect(tide?.unlocked).toBe(false);
            expect(tide?.canAfford).toBe(false);
            expect(tide?.available).toBe(false);
        });

        it('handles null and invalid inputs without throwing', () => {
            // Arrange & Act
            const statuses = getVoidDarkGiftStatuses(undefined, -10);

            // Assert
            expect(statuses.every(s => s.canAfford === false)).toBe(true);
            expect(statuses.every(s => s.available === false)).toBe(true);
        });
    });
});
