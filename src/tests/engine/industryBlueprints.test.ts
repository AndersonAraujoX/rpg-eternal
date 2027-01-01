import { describe, it, expect, vi } from 'vitest';
import {
    CORE_RPG_ITEM_IDS,
    INDUSTRY_BLUEPRINTS,
    calculateBlueprintCost,
    calculateBlueprintPowerDelta,
    deployBlueprint,
    evaluateBlueprint,
    filterVisibleInventory,
    filterVisibleTechs,
    type ProductionBlueprint
} from '../../engine/industryBlueprints';
import { INDUSTRY_ITEMS, type MachineInfo, type Recipe, type TechNode } from '../../engine/industry';

describe('industryBlueprints', () => {
    describe('calculateBlueprintCost', () => {
        it('deve somar o custo em ouro de todas as máquinas considerando count', () => {
            // Arrange
            const blueprint: ProductionBlueprint = {
                id: 'bp_test',
                name: 'Teste',
                description: 'Desc',
                rpgTarget: 'Forja',
                tier: 1,
                steps: [
                    { machineId: 'm1', recipeId: 'r1', count: 2 },
                    { machineId: 'm2', recipeId: 'r2' }
                ]
            };
            const machines: MachineInfo[] = [
                { id: 'm1', name: 'M1', description: '', type: 'extractor', emoji: '', cost: { gold: 500 } },
                { id: 'm2', name: 'M2', description: '', type: 'smelter', emoji: '', cost: { gold: 1200 } }
            ];

            // Act
            const cost = calculateBlueprintCost(blueprint, machines);

            // Assert
            expect(cost).toBe(2200);
        });

        it('deve lançar erro quando machineId não existe', () => {
            // Arrange
            const blueprint: ProductionBlueprint = {
                id: 'bp_invalid',
                name: 'Inválido',
                description: '',
                rpgTarget: '',
                tier: 1,
                steps: [{ machineId: 'nao_existe', recipeId: '' }]
            };

            // Act & Assert
            expect(() => calculateBlueprintCost(blueprint, [])).toThrow(/nao_existe/);
        });

        it('deve lançar erro quando count é menor ou igual a zero', () => {
            // Arrange
            const blueprint: ProductionBlueprint = {
                id: 'bp_bad_count',
                name: 'Count inválido',
                description: '',
                rpgTarget: '',
                tier: 1,
                steps: [{ machineId: 'm1', recipeId: '', count: 0 }]
            };
            const machines: MachineInfo[] = [
                { id: 'm1', name: 'M1', description: '', type: 'extractor', emoji: '', cost: { gold: 100 } }
            ];

            // Act & Assert
            expect(() => calculateBlueprintCost(blueprint, machines)).toThrow(/Quantidade inválida/);
        });
    });

    describe('calculateBlueprintPowerDelta', () => {
        it('deve calcular geração, consumo e saldo líquido de MW', () => {
            // Arrange
            const blueprint: ProductionBlueprint = {
                id: 'bp_power',
                name: 'Energia',
                description: '',
                rpgTarget: 'Automação',
                tier: 2,
                steps: [
                    { machineId: 'gen', recipeId: 'gen_r', count: 1 },
                    { machineId: 'asm', recipeId: 'asm_r', count: 2 },
                    { machineId: 'lab', recipeId: '', count: 1 }
                ]
            };
            const machines: MachineInfo[] = [
                { id: 'gen', name: 'Gen', description: '', type: 'generator', emoji: '', cost: { gold: 100 } },
                { id: 'asm', name: 'Asm', description: '', type: 'assembler', emoji: '', cost: { gold: 100 } },
                { id: 'lab', name: 'Lab', description: '', type: 'lab', emoji: '', cost: { gold: 100 } }
            ];
            const recipes: Recipe[] = [
                { id: 'gen_r', name: 'G', inputs: {}, outputs: {}, time: 1, machineType: 'generator', powerDraw: -100 },
                { id: 'asm_r', name: 'A', inputs: {}, outputs: {}, time: 1, machineType: 'assembler', powerDraw: 30 }
            ];

            // Act
            const delta = calculateBlueprintPowerDelta(blueprint, machines, recipes);

            // Assert
            expect(delta).toEqual({
                generatedMW: 100,
                consumedMW: 60,
                netMW: 40
            });
        });

        it('deve ignorar consumo elétrico em máquinas burner', () => {
            // Arrange
            const smeltBp = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_iron_copper_smelt')!;

            // Act
            const delta = calculateBlueprintPowerDelta(smeltBp);

            // Assert
            expect(delta).toEqual({ generatedMW: 0, consumedMW: 0, netMW: 0 });
        });
    });

    describe('evaluateBlueprint & deployBlueprint', () => {
        it('deve implantar blueprint básico quando desbloqueado e com ouro suficiente', () => {
            // Arrange
            const bp = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_mining_basics')!;
            const addNode = vi.fn();
            const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());

            // Act
            const evaluation = evaluateBlueprint(bp, { gold: 5000, megUnlockedTechs: [] });
            const result = deployBlueprint(bp, { buyMachine, addNode }, { gold: 5000, megUnlockedTechs: [] });

            // Assert
            expect(evaluation.missingLocks).toHaveLength(0);
            expect(evaluation.canBuild).toBe(true);
            expect(result).toEqual({ deployed: true });
            expect(buyMachine).toHaveBeenCalledWith(1500, expect.any(Function));
            expect(addNode).toHaveBeenCalledTimes(3);
            expect(addNode).toHaveBeenNthCalledWith(1, 'burner_miner', 'mine_iron');
            expect(addNode).toHaveBeenNthCalledWith(2, 'burner_miner', 'mine_copper');
            expect(addNode).toHaveBeenNthCalledWith(3, 'burner_miner', 'mine_coal');
        });

        it('deve deduplicar travas M.E.G. e recusar implantação quando bloqueado', () => {
            // Arrange
            const bp = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_oil_petrochem')!;
            const addNode = vi.fn();
            const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());

            // Act
            const evaluation = evaluateBlueprint(bp, { gold: 100000, megUnlockedTechs: [] });
            const result = deployBlueprint(bp, { buyMachine, addNode }, { gold: 100000, megUnlockedTechs: [] });

            // Assert
            expect(evaluation.missingLocks).toHaveLength(1);
            expect(evaluation.missingLocks[0].techId).toBe('superconductors_liminal');
            expect(evaluation.canBuild).toBe(false);
            expect(result).toEqual({ deployed: false, reason: 'locked' });
            expect(buyMachine).not.toHaveBeenCalled();
            expect(addNode).not.toHaveBeenCalled();
        });

        it('deve recusar implantação quando ouro for zero ou insuficiente', () => {
            // Arrange
            const bp = INDUSTRY_BLUEPRINTS.find(b => b.id === 'bp_mining_basics')!;
            const addNode = vi.fn();
            const buyMachine = vi.fn();

            // Act
            const result = deployBlueprint(bp, { buyMachine, addNode }, { gold: 0, megUnlockedTechs: [] });

            // Assert
            expect(result).toEqual({ deployed: false, reason: 'insufficient_gold' });
            expect(buyMachine).not.toHaveBeenCalled();
            expect(addNode).not.toHaveBeenCalled();
        });

        it('deve suportar injeção de resolveMachineLock customizado e steps com count > 1', () => {
            // Arrange
            const bp: ProductionBlueprint = {
                id: 'bp_multi',
                name: 'Multi',
                description: '',
                rpgTarget: '',
                tier: 1,
                steps: [{ machineId: 'burner_miner', recipeId: 'mine_stone', count: 2 }]
            };
            const addNode = vi.fn();
            const buyMachine = vi.fn((_cost: number, execute: () => void) => execute());
            const resolveMachineLock = vi.fn(() => null);

            // Act
            const result = deployBlueprint(
                bp,
                { buyMachine, addNode },
                { gold: 10000, megUnlockedTechs: [] },
                { resolveMachineLock }
            );

            // Assert
            expect(result).toEqual({ deployed: true });
            expect(resolveMachineLock).toHaveBeenCalledWith('burner_miner', []);
            expect(addNode).toHaveBeenCalledTimes(2);
            expect(addNode).toHaveBeenCalledWith('burner_miner', 'mine_stone');
        });
    });

    describe('filterVisibleInventory', () => {
        it('deve fazer fallback para itens núcleo do RPG quando inventário e fluxo estão vazios', () => {
            // Arrange
            const inventory: Record<string, number> = {};
            const flow: Record<string, number> = {};

            // Act
            const visible = filterVisibleInventory(INDUSTRY_ITEMS, inventory, flow, { showAll: false });

            // Assert
            expect(visible.length).toBeGreaterThan(0);
            expect(visible.every(item => CORE_RPG_ITEM_IDS.has(item.id))).toBe(true);
            expect(visible.length).toBeLessThan(INDUSTRY_ITEMS.length);
        });

        it('deve mostrar apenas itens com estoque > 0 ou fluxo relevante (>= 0.01)', () => {
            // Arrange
            const inventory = { iron_ore: 12, coal: 0 };
            const flow = { copper_ore: 0.5, stone: 0.005 };

            // Act
            const visible = filterVisibleInventory(INDUSTRY_ITEMS, inventory, flow, { showAll: false });
            const ids = visible.map(i => i.id);

            // Assert
            expect(ids).toEqual(['copper_ore', 'iron_ore']);
        });

        it('deve exibir catálogo completo filtrado por categoria quando showAll=true', () => {
            // Arrange & Act
            const all = filterVisibleInventory(INDUSTRY_ITEMS, {}, {}, { showAll: true, category: 'all' });
            const science = filterVisibleInventory(INDUSTRY_ITEMS, {}, {}, { showAll: true, category: 'science' });

            // Assert
            expect(all).toHaveLength(INDUSTRY_ITEMS.length);
            expect(science.length).toBeGreaterThan(0);
            expect(science.every(item => item.category === 'science')).toBe(true);
        });
    });

    describe('filterVisibleTechs', () => {
        const sampleTechs: TechNode[] = [
            { id: 't1', name: 'T1', description: '', emoji: '', tier: 1, cost: {}, pointsRequired: 10, prerequisites: [], boostedRecipes: [] },
            { id: 't2', name: 'T2', description: '', emoji: '', tier: 2, cost: {}, pointsRequired: 20, prerequisites: ['t1'], boostedRecipes: [] },
            { id: 't4', name: 'T4', description: '', emoji: '', tier: 4, cost: {}, pointsRequired: 40, prerequisites: ['t2'], boostedRecipes: [] }
        ];

        it('deve ocultar tiers futuros bloqueados por padrão', () => {
            // Arrange & Act
            const visible = filterVisibleTechs(sampleTechs, [], null, false);

            // Assert
            expect(visible.map(t => t.id)).toEqual(['t1', 't2']);
        });

        it('deve manter tecnologia ativa visível mesmo se for de tier alto', () => {
            // Arrange & Act
            const visible = filterVisibleTechs(sampleTechs, [], 't4', false);

            // Assert
            expect(visible.map(t => t.id)).toEqual(['t1', 't2', 't4']);
        });

        it('deve exibir todas as tecnologias quando showFutureLocked=true', () => {
            // Arrange & Act
            const visible = filterVisibleTechs(sampleTechs, [], null, true);

            // Assert
            expect(visible).toHaveLength(3);
        });
    });
});
