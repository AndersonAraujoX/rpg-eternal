import { describe, it, expect } from 'vitest';
import {
    ARIA_PORTRAITS,
    getAriaPortraitFrame,
    inferAriaEmotion,
    type AriaEmotion
} from '../../data/ariaPortraits';

describe('ariaPortraits (AAA)', () => {
    describe('getAriaPortraitFrame', () => {
        it('deve retornar o frame correto de boca fechada e aberta para cada emoção', () => {
            // Arrange
            const emotions: AriaEmotion[] = ['neutral', 'happy', 'serious', 'surprised'];

            // Act & Assert
            for (const emotion of emotions) {
                expect(getAriaPortraitFrame(emotion, false)).toBe(ARIA_PORTRAITS[emotion].closed);
                expect(getAriaPortraitFrame(emotion, true)).toBe(ARIA_PORTRAITS[emotion].open);
            }
        });

        it('deve fazer fallback seguro para neutral quando emoção for omitida ou inválida', () => {
            // Arrange
            const invalidEmotion = 'unknown' as AriaEmotion;

            // Act
            const undefinedClosed = getAriaPortraitFrame(undefined, false);
            const invalidOpen = getAriaPortraitFrame(invalidEmotion, true);

            // Assert
            expect(undefinedClosed).toBe(ARIA_PORTRAITS.neutral.closed);
            expect(invalidOpen).toBe(ARIA_PORTRAITS.neutral.open);
        });
    });

    describe('inferAriaEmotion', () => {
        it('deve inferir emoção serious para avisos, anomalias e perigo', () => {
            // Arrange
            const texts = [
                'Alerta! Detectamos uma anomalia nas ruínas.',
                'Temos um problema sério: uma brecha foi aberta.',
                'O zumbido drena a sanidade dos exploradores.'
            ];

            // Act & Assert
            for (const text of texts) {
                expect(inferAriaEmotion(text)).toBe('serious');
            }
        });

        it('deve inferir emoção happy para conquistas e recompensas', () => {
            // Arrange
            const texts = [
                'Parabéns! Você concluiu a etapa com sucesso.',
                'Bom trabalho! A Prefeitura foi erguida!',
                'Sua recompensa está pronta.'
            ];

            // Act & Assert
            for (const text of texts) {
                expect(inferAriaEmotion(text)).toBe('happy');
            }
        });

        it('deve inferir emoção surprised para descobertas e espanto', () => {
            // Arrange
            const texts = [
                'Olha o que encontramos nos arquivos soterrados!',
                'Isso é impossível?! Um segredo antigo!'
            ];

            // Act & Assert
            for (const text of texts) {
                expect(inferAriaEmotion(text)).toBe('surprised');
            }
        });

        it('deve retornar fallback (ou neutral) para texto vazio, nulo ou neutro', () => {
            // Arrange & Act & Assert
            expect(inferAriaEmotion('')).toBe('neutral');
            expect(inferAriaEmotion(null, 'happy')).toBe('happy');
            expect(inferAriaEmotion(undefined, 'serious')).toBe('serious');
            expect(inferAriaEmotion('Abra o menu para continuar.')).toBe('neutral');
            expect(inferAriaEmotion('Texto neutro', 'invalid' as AriaEmotion)).toBe('neutral');
        });
    });
});
