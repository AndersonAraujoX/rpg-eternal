import { getEraBoost, type IndustryEra } from './industryEras';

export type MachineType = 
    | 'extractor' 
    | 'smelter' 
    | 'assembler' 
    | 'generator' 
    | 'lab' 
    | 'refinery' 
    | 'chemical_plant' 
    | 'centrifuge' 
    | 'silo'
    | 'purifier';

export interface IndustryItem {
    id: string;
    name: string;
    description: string;
    category?: 'raw' | 'intermediate' | 'science' | 'advanced' | 'module' | 'endgame';
}

/** Quantas unidades de cada item */
export type MachineParts = Readonly<Record<string, number>>;

export interface MachineInfo {
    id: string;
    name: string;
    description: string;
    type: MachineType;
    cost: { gold: number };
    /** Peças da própria fábrica, por máquina. As básicas não pedem nenhuma, para a fábrica sempre poder recomeçar. */
    parts?: MachineParts;
    speedMultiplier?: number;
    /** Fumaça por máquina em pleno ritmo */
    pollutionPerSecond?: number;
    /** Fumaça que cada máquina tira do ar em pleno ritmo */
    cleaningPerSecond?: number;
    moduleSlots?: number;
    /** Queima lenha própria: produz sem usar a rede elétrica */
    burner?: boolean;
    /** Mk2 e Mk3, na ordem: o que muda em relação ao Mk1 */
    upgrades?: MachineUpgrade[];
}

export type MachineUpgrade = Pick<MachineInfo, 'cost' | 'parts' | 'speedMultiplier' | 'pollutionPerSecond' | 'moduleSlots' | 'burner'>;

export interface Recipe {
    id: string;
    name: string;
    inputs: Record<string, number>; // itemId -> amount
    outputs: Record<string, number>; // itemId -> amount
    time: number; // base time in seconds
    machineType: MachineType;
    powerDraw: number; // MW used (or generated, if generator)
    requiredTech?: string; // Unlock requirement
}

/** Situação de uma linha no último tick: o ritmo real e o que a segura. */
export interface LineStatus {
    /** 0 a 1: fração do ritmo máximo */
    rate: number;
    reason: 'full' | 'stopped' | 'input' | 'power' | 'no_research';
    /** Em `input`: o item que falta, quanto recebe e quanto precisaria por segundo */
    itemId?: string;
    have?: number;
    need?: number;
}

export interface MachineNode {
    id: string;
    machineId: string; // references MachineInfo.id
    recipeId: string; // currently active recipe (empty string if none)
    count: number; // how many of this machine are stacked in this node
    /** Peças encaixadas na linha inteira, uma entrada por peça */
    modules?: string[];
    /** Nível da máquina: 1 (ou sem valor) é Mk1 */
    tier?: number;
}

/** A pesquisa repetível do fim de jogo, a única que o Laboratório faz. */
export interface TechNode {
    id: string;
    name: string;
    description: string;
    cost: Record<string, number>; // ciência gasta: um pacote de cada por ponto
    pointsRequired: number;
}

export const INDUSTRY_ITEMS: IndustryItem[] = [
    // ── Minérios & Recursos Brutos ──────────────────────────────────────────
    { id: 'copper_ore', name: 'Minério de Cobre', description: 'Cobre bruto extraído do solo.', category: 'raw' },
    { id: 'iron_ore', name: 'Minério de Ferro', description: 'Ferro bruto para fundição.', category: 'raw' },
    { id: 'coal', name: 'Carvão', description: 'Combustível fóssil rico em energia para motores e plástico.', category: 'raw' },
    { id: 'stone', name: 'Pedra', description: 'Pedra bruta para fornalhas, trilhos e muralhas.', category: 'raw' },
    { id: 'crude_oil', name: 'Petróleo Bruto', description: 'Hidrocarboneto fóssil bombeado do subsolo.', category: 'raw' },
    { id: 'uranium_ore', name: 'Minério de Urânio', description: 'Minério radioativo denso extraído com ácido sulfúrico.', category: 'raw' },

    // ── Fundição e Metais ───────────────────────────────────────────────────
    { id: 'copper_ingot', name: 'Placa de Cobre', description: 'Cobre purificado e prensado em placas.', category: 'intermediate' },
    { id: 'iron_ingot', name: 'Placa de Ferro', description: 'Ferro fundido para construção mecânica.', category: 'intermediate' },
    { id: 'steel_plate', name: 'Placa de Aço', description: 'Ferro purificado com carvão para alta resistência.', category: 'intermediate' },

    // ── Componentes Mecânicos & Eletrônicos ──────────────────────────────────
    { id: 'copper_wire', name: 'Fio de Cobre', description: 'Fiação condutora essencial para circuitos.', category: 'intermediate' },
    { id: 'iron_gear', name: 'Engrenagem de Ferro', description: 'Dentes mecânicos para motores e máquinas.', category: 'intermediate' },
    { id: 'basic_circuit', name: 'Circuito Eletrônico (Verde)', description: 'Placa de circuito básico para automação.', category: 'intermediate' },
    { id: 'advanced_circuit', name: 'Circuito Avançado (Vermelho)', description: 'Circuito integrado com plástico e fiação de cobre.', category: 'intermediate' },
    { id: 'processing_unit', name: 'Unidade de Processamento (Azul)', description: 'Microprocessador de alta performance banhado em ácido.', category: 'intermediate' },
    { id: 'engine_unit', name: 'Motor a Combustão', description: 'Bloco de motor mecânico a combustão interna.', category: 'intermediate' },
    { id: 'electric_engine', name: 'Motor Elétrico', description: 'Motor eletromagnético avançado para robótica.', category: 'intermediate' },

    // ── Petroquímica e Químicos ─────────────────────────────────────────────
    { id: 'petroleum_gas', name: 'Gás de Petróleo', description: 'Fração leve e volátil do refino de petróleo.', category: 'intermediate' },
    { id: 'plastic_bar', name: 'Barra de Plástico', description: 'Polímero sintético para eletrônica avançada.', category: 'intermediate' },
    { id: 'sulfur', name: 'Enxofre', description: 'Mineral amarelo extraído do gás de petróleo.', category: 'intermediate' },
    { id: 'sulfuric_acid', name: 'Ácido Sulfúrico', description: 'Ácido corrosivo concentrado para baterias e urânio.', category: 'intermediate' },
    { id: 'battery', name: 'Bateria Química', description: 'Armazenamento eletroquímico para robôs e lasers.', category: 'intermediate' },

    // ── Energia Nuclear ─────────────────────────────────────────────────────
    { id: 'uranium_235', name: 'Urânio-235 (Enriquecido)', description: 'Isótopo físsil raro para células de combustível nuclear.', category: 'advanced' },
    { id: 'uranium_238', name: 'Urânio-238 (Empobrecido)', description: 'Isótopo comum resultante da centrifugação.', category: 'advanced' },
    { id: 'uranium_fuel_cell', name: 'Célula de Combustível Nuclear', description: 'Célula de fissão nuclear de altíssima densidade energética.', category: 'advanced' },

    // ── Componentes de Foguete (Endgame) ────────────────────────────────────
    { id: 'low_density_structure', name: 'Estrutura de Baixa Densidade', description: 'Liga aeroespacial levíssima para fuselagem de foguete.', category: 'endgame' },
    { id: 'rocket_fuel', name: 'Combustível de Foguete', description: 'Propelente hipergólico condensado de alta potência.', category: 'endgame' },
    { id: 'rocket_control_unit', name: 'Unidade de Controle de Foguete', description: 'Computador de bordo autônomo para navegação orbital.', category: 'endgame' },
    { id: 'satellite', name: 'Satélite Espacial', description: 'Satélite de telecomunicações para lançamento em órbita.', category: 'endgame' },

    // ── Módulos ─────────────────────────────────────────────────────────────
    { id: 'speed_module_1', name: 'Módulo de Velocidade I', description: '+20% de velocidade na máquina (+30% de consumo de energia).', category: 'module' },
    { id: 'productivity_module_1', name: 'Módulo de Produtividade I', description: '+4% de produtos bônus grátis (-10% de velocidade).', category: 'module' },

    // ── Uma ciência por era ──────────────────────────────────────────────────
    { id: 'science_red', name: 'Ciência de Vapor', description: 'Engrenagens e cobre. Constrói a Era dos Supercondutores.', category: 'science' },
    { id: 'science_blue', name: 'Ciência Liminal', description: 'Circuitos avançados e enxofre. Constrói a Era Nuclear.', category: 'science' },
    { id: 'science_yellow', name: 'Ciência Nuclear', description: 'Processadores e ligas leves. Constrói a Era do Foguete.', category: 'science' },
    { id: 'science_white', name: 'Ciência Cósmica', description: 'Chega com cada foguete lançado. O Laboratório a transforma em produtos grátis.', category: 'science' },

    // ── Equipamentos & Armas de Cerco ────────────────────────────────────────
    { id: 'overcharged_ammo', name: 'Munição Sobrecarregada', description: 'Abastece o Arsenal e os bombardeios da guerra.', category: 'advanced' },
    { id: 'magnetic_coil', name: 'Bobina Magnética', description: 'Bobina magnética industrial para bolsa de valores.', category: 'advanced' },
    { id: 'adrenaline_shot', name: 'Injeção de Adrenalina', description: 'Consumível de Arena: concede imunidade ao primeiro debuff.', category: 'advanced' },
    { id: 'Field_Shield_Generators', name: 'Escudos de Cerco', description: 'Atacar o World Boss gasta 1 e dá +15% de dano contra ele por 60s.', category: 'advanced' },
];

/** Os ids são os da época em que cada nível era uma máquina separada; os saves dependem deles. */
export const MACHINES: MachineInfo[] = [
    // ── Máquinas com níveis ─────────────────────────────────────────────────
    {
        id: 'burner_miner', name: 'Extrator', description: 'Tira minério, petróleo e urânio do solo.', type: 'extractor', pollutionPerSecond: 0.5, cost: { gold: 25_000 }, speedMultiplier: 1.0,
        upgrades: [
            { cost: { gold: 250_000 }, parts: { steel_plate: 10, iron_gear: 10 }, speedMultiplier: 2.0, pollutionPerSecond: 1 },
            { cost: { gold: 3_000_000 }, parts: { steel_plate: 20, advanced_circuit: 10 }, speedMultiplier: 3.0, pollutionPerSecond: 1 }
        ]
    },
    {
        id: 'stone_furnace', name: 'Fornalha', description: 'Funde minérios em barras. A Mk1 queima lenha; as outras usam energia.', type: 'smelter', pollutionPerSecond: 1, cost: { gold: 40_000 }, speedMultiplier: 1.0, burner: true,
        upgrades: [
            { cost: { gold: 300_000 }, parts: { steel_plate: 10, iron_gear: 5 }, speedMultiplier: 2.0, pollutionPerSecond: 3, burner: false },
            { cost: { gold: 4_000_000 }, parts: { steel_plate: 30, advanced_circuit: 10 }, speedMultiplier: 3.0, pollutionPerSecond: 1, moduleSlots: 2, burner: false }
        ]
    },
    {
        id: 'assembler_1', name: 'Montadora', description: 'Monta peças, ciência e itens do Arsenal.', type: 'assembler', pollutionPerSecond: 1, cost: { gold: 80_000 }, speedMultiplier: 1.0,
        upgrades: [
            { cost: { gold: 600_000 }, parts: { steel_plate: 10, basic_circuit: 10 }, speedMultiplier: 1.75, pollutionPerSecond: 1, moduleSlots: 2 },
            { cost: { gold: 5_000_000 }, parts: { steel_plate: 20, advanced_circuit: 20 }, speedMultiplier: 2.5, pollutionPerSecond: 1, moduleSlots: 4 }
        ]
    },

    // ── Químicos & Nucleares ────────────────────────────────────────────────
    { id: 'oil_refinery', name: 'Refinaria de Petróleo', description: 'Fraciona Petróleo Bruto em Gás de Petróleo e óleos (200 MW).', type: 'refinery', pollutionPerSecond: 6, cost: { gold: 1_200_000 }, parts: { steel_plate: 60, basic_circuit: 40 }, speedMultiplier: 1.0 },
    { id: 'chemical_plant', name: 'Planta Química', description: 'Sintetiza Plástico, Enxofre e Ácido Sulfúrico (150 MW).', type: 'chemical_plant', pollutionPerSecond: 4, cost: { gold: 900_000 }, parts: { steel_plate: 40, basic_circuit: 30 }, speedMultiplier: 1.0, moduleSlots: 2 },
    { id: 'centrifuge', name: 'Centrífuga de Urânio', description: 'Isola Urânio-235 para enriquecimento nuclear (300 MW).', type: 'centrifuge', pollutionPerSecond: 3, cost: { gold: 4_000_000 }, parts: { steel_plate: 100, advanced_circuit: 40 }, speedMultiplier: 1.0 },
    { id: 'air_purifier', name: 'Purificador de Ar', description: 'Filtra 15 de fumaça por segundo (30 MW).', type: 'purifier', cost: { gold: 300_000 }, parts: { steel_plate: 20, iron_gear: 20 }, speedMultiplier: 1.0, cleaningPerSecond: 15 },

    // ── Laboratório & Silo ──────────────────────────────────────────────────
    { id: 'research_lab', name: 'Laboratório de Pesquisa', description: 'Gasta Ciência Cósmica para dar produtos grátis à fábrica inteira (60 MW).', type: 'lab', cost: { gold: 8_000_000 }, parts: { steel_plate: 100, advanced_circuit: 100 }, speedMultiplier: 1.0, moduleSlots: 2 },
    { id: 'rocket_silo', name: 'Silo de Foguete', description: 'Estrutura orbital titânica para construir e lançar foguetes (500 MW).', type: 'silo', cost: { gold: 50_000_000 }, parts: { steel_plate: 500, processing_unit: 100 }, speedMultiplier: 1.0, moduleSlots: 4 },

    // ── Geradores: barato e sujo, limpo, ou potência máxima ─────────────────
    { id: 'steam_engine', name: 'Gerador a Vapor', description: 'Barato, mas suja o ar: 500 MW com 1 carvão a cada 10 s.', type: 'generator', pollutionPerSecond: 30, cost: { gold: 150_000 } },
    { id: 'solar_panel', name: 'Painel Solar', description: 'Ar limpo e nenhum combustível: 200 MW contínuos.', type: 'generator', cost: { gold: 1_500_000 }, parts: { steel_plate: 20, basic_circuit: 40 } },
    { id: 'nuclear_reactor', name: 'Reator Nuclear', description: 'Potência máxima: 5.000 MW com 1 Célula de Urânio a cada 100 s.', type: 'generator', pollutionPerSecond: 10, cost: { gold: 12_000_000 }, parts: { steel_plate: 200, advanced_circuit: 100 } }
];

export const RECIPES: Recipe[] = [
    // ── Extração Básica (0 MW) & Avançada ───────────────────────────────────
    { id: 'mine_copper', name: 'Mineração: Cobre', inputs: {}, outputs: { 'copper_ore': 1 }, time: 1, machineType: 'extractor', powerDraw: 0 },
    { id: 'mine_iron', name: 'Mineração: Ferro', inputs: {}, outputs: { 'iron_ore': 1 }, time: 1, machineType: 'extractor', powerDraw: 0 },
    { id: 'mine_coal', name: 'Mineração: Carvão', inputs: {}, outputs: { 'coal': 1 }, time: 1, machineType: 'extractor', powerDraw: 0 },
    { id: 'mine_stone', name: 'Mineração: Pedra', inputs: {}, outputs: { 'stone': 1 }, time: 1, machineType: 'extractor', powerDraw: 0 },
    { id: 'pump_oil', name: 'Bombear: Petróleo Bruto', inputs: {}, outputs: { 'crude_oil': 2 }, time: 2, machineType: 'extractor', powerDraw: 50 },
    { id: 'mine_uranium', name: 'Mineração: Urânio', inputs: { 'sulfuric_acid': 1 }, outputs: { 'uranium_ore': 1 }, time: 4, machineType: 'extractor', powerDraw: 100 },

    // ── Fundição ────────────────────────────────────────────────────────────
    { id: 'smelt_copper', name: 'Fundição: Placa de Cobre', inputs: { 'copper_ore': 1 }, outputs: { 'copper_ingot': 1 }, time: 2, machineType: 'smelter', powerDraw: 20 },
    { id: 'smelt_iron', name: 'Fundição: Placa de Ferro', inputs: { 'iron_ore': 1 }, outputs: { 'iron_ingot': 1 }, time: 2, machineType: 'smelter', powerDraw: 20 },
    { id: 'smelt_steel', name: 'Fundição: Placa de Aço', inputs: { 'iron_ingot': 5 }, outputs: { 'steel_plate': 1 }, time: 8, machineType: 'smelter', powerDraw: 40 },

    // ── Montagem: Componentes Intermediários ─────────────────────────────────
    { id: 'craft_wire', name: 'Montar: Fio de Cobre', inputs: { 'copper_ingot': 1 }, outputs: { 'copper_wire': 2 }, time: 2, machineType: 'assembler', powerDraw: 30 },
    { id: 'craft_gear', name: 'Montar: Engrenagem', inputs: { 'iron_ingot': 2 }, outputs: { 'iron_gear': 1 }, time: 2, machineType: 'assembler', powerDraw: 30 },
    { id: 'craft_engine', name: 'Montar: Motor a Combustão', inputs: { 'steel_plate': 1, 'iron_gear': 1, 'iron_ingot': 2 }, outputs: { 'engine_unit': 1 }, time: 5, machineType: 'assembler', powerDraw: 40 },
    { id: 'craft_electric_engine', name: 'Montar: Motor Elétrico', inputs: { 'engine_unit': 1, 'basic_circuit': 2, 'sulfuric_acid': 1 }, outputs: { 'electric_engine': 1 }, time: 5, machineType: 'assembler', powerDraw: 50 },

    // ── Montagem: Eletrônica ─────────────────────────────────────────────────
    { id: 'craft_circuit', name: 'Montar: Circuito Básico (Verde)', inputs: { 'iron_ingot': 1, 'copper_wire': 3 }, outputs: { 'basic_circuit': 1 }, time: 2, machineType: 'assembler', powerDraw: 40 },
    { id: 'craft_advanced_circuit', name: 'Montar: Circuito Avançado (Vermelho)', inputs: { 'basic_circuit': 2, 'plastic_bar': 2, 'copper_wire': 4 }, outputs: { 'advanced_circuit': 1 }, time: 6, machineType: 'assembler', powerDraw: 60 },
    { id: 'craft_processing_unit', name: 'Montar: Unidade de Processamento (Azul)', inputs: { 'basic_circuit': 10, 'advanced_circuit': 2, 'sulfuric_acid': 1 }, outputs: { 'processing_unit': 1 }, time: 10, machineType: 'assembler', powerDraw: 100 },

    // ── Petroquímica & Química ──────────────────────────────────────────────
    { id: 'refine_basic_oil', name: 'Refino: Petróleo Básico', inputs: { 'crude_oil': 5 }, outputs: { 'petroleum_gas': 4 }, time: 5, machineType: 'refinery', powerDraw: 200 },
    { id: 'craft_plastic', name: 'Química: Barra de Plástico', inputs: { 'petroleum_gas': 2, 'coal': 1 }, outputs: { 'plastic_bar': 2 }, time: 2, machineType: 'chemical_plant', powerDraw: 150 },
    { id: 'craft_sulfur', name: 'Química: Enxofre', inputs: { 'petroleum_gas': 3 }, outputs: { 'sulfur': 2 }, time: 2, machineType: 'chemical_plant', powerDraw: 150 },
    { id: 'craft_sulfuric_acid', name: 'Química: Ácido Sulfúrico', inputs: { 'sulfur': 2, 'iron_ingot': 1 }, outputs: { 'sulfuric_acid': 2 }, time: 3, machineType: 'chemical_plant', powerDraw: 150 },
    { id: 'craft_battery', name: 'Química: Bateria', inputs: { 'sulfuric_acid': 1, 'copper_ingot': 1, 'iron_ingot': 1 }, outputs: { 'battery': 1 }, time: 4, machineType: 'chemical_plant', powerDraw: 150 },

    // ── Módulos ─────────────────────────────────────────────────────────────
    { id: 'craft_speed_mod', name: 'Montar: Módulo de Velocidade I', inputs: { 'advanced_circuit': 5, 'basic_circuit': 5 }, outputs: { 'speed_module_1': 1 }, time: 15, machineType: 'assembler', powerDraw: 80 },
    { id: 'craft_prod_mod', name: 'Montar: Módulo de Produtividade I', inputs: { 'advanced_circuit': 5, 'basic_circuit': 5 }, outputs: { 'productivity_module_1': 1 }, time: 15, machineType: 'assembler', powerDraw: 80 },

    // ── Uma ciência por era ──────────────────────────────────────────────────
    { id: 'craft_science_red', name: 'Ciência: Vapor', inputs: { 'copper_ingot': 1, 'iron_gear': 1 }, outputs: { 'science_red': 1 }, time: 5, machineType: 'assembler', powerDraw: 50 },
    { id: 'craft_science_blue', name: 'Ciência: Liminal', inputs: { 'advanced_circuit': 2, 'engine_unit': 1, 'sulfur': 1 }, outputs: { 'science_blue': 2 }, time: 12, machineType: 'assembler', powerDraw: 90 },
    { id: 'craft_science_yellow', name: 'Ciência: Nuclear', inputs: { 'processing_unit': 2, 'low_density_structure': 1, 'electric_engine': 1 }, outputs: { 'science_yellow': 2 }, time: 20, machineType: 'assembler', powerDraw: 140 },

    // ── Componentes Espaciais & Silo ────────────────────────────────────────
    { id: 'craft_low_density', name: 'Montar: Estrutura Baixa Densidade', inputs: { 'steel_plate': 5, 'copper_ingot': 10, 'plastic_bar': 3 }, outputs: { 'low_density_structure': 1 }, time: 15, machineType: 'assembler', powerDraw: 100 },
    { id: 'craft_rocket_fuel', name: 'Química: Combustível de Foguete', inputs: { 'petroleum_gas': 10, 'coal': 5 }, outputs: { 'rocket_fuel': 1 }, time: 20, machineType: 'chemical_plant', powerDraw: 150 },
    { id: 'craft_rocket_control', name: 'Montar: Controle de Foguete', inputs: { 'processing_unit': 1, 'speed_module_1': 1 }, outputs: { 'rocket_control_unit': 1 }, time: 25, machineType: 'assembler', powerDraw: 120 },
    { id: 'craft_satellite', name: 'Montar: Satélite Espacial', inputs: { 'low_density_structure': 20, 'rocket_fuel': 10, 'processing_unit': 20, 'battery': 20 }, outputs: { 'satellite': 1 }, time: 60, machineType: 'assembler', powerDraw: 250 },

    // ── Processamento Nuclear & Combustível ──────────────────────────────────
    { id: 'process_uranium', name: 'Centrifugação: Urânio', inputs: { 'uranium_ore': 10 }, outputs: { 'uranium_238': 9, 'uranium_235': 1 }, time: 12, machineType: 'centrifuge', powerDraw: 300 },
    { id: 'craft_fuel_cell', name: 'Montar: Célula de Urânio', inputs: { 'uranium_235': 1, 'uranium_238': 9, 'iron_ingot': 5 }, outputs: { 'uranium_fuel_cell': 5 }, time: 10, machineType: 'assembler', powerDraw: 200 },

    // ── Geradores de Energia ────────────────────────────────────────────────
    { id: 'gen_steam', name: 'Gerar Energia a Vapor', inputs: { 'coal': 1 }, outputs: {}, time: 10, machineType: 'generator', powerDraw: -500 }, // Produz 500 MW
    { id: 'gen_solar', name: 'Geração Solar Fotovoltaica', inputs: {}, outputs: {}, time: 1, machineType: 'generator', powerDraw: -200 }, // Produz 200 MW contínuos
    { id: 'gen_nuclear', name: 'Geração de Fissão Nuclear', inputs: { 'uranium_fuel_cell': 1 }, outputs: {}, time: 100, machineType: 'generator', powerDraw: -5000 }, // Produz 5.000 MW

    { id: 'clean_air', name: 'Filtrar o Ar', inputs: {}, outputs: {}, time: 1, machineType: 'purifier', powerDraw: 30 },

    // ── Armas & Sinergias Clássicas ─────────────────────────────────────────
    { id: 'craft_overcharged_ammo', name: 'Montar: Munição Sobrecarregada', inputs: { 'iron_ingot': 5, 'copper_wire': 10 }, outputs: { 'overcharged_ammo': 1 }, time: 30, machineType: 'assembler', powerDraw: 50 },
    { id: 'craft_magnetic_coil', name: 'Montar: Bobina Magnética', inputs: { 'copper_wire': 30, 'iron_ingot': 5 }, outputs: { 'magnetic_coil': 1 }, time: 20, machineType: 'assembler', powerDraw: 60 },

    { id: 'craft_adrenaline_shot', name: 'Criar: Injeção de Adrenalina', inputs: { 'iron_ingot': 3, 'copper_wire': 5, 'coal': 2 }, outputs: { 'adrenaline_shot': 1 }, time: 60, machineType: 'assembler', powerDraw: 50 },
    { id: 'craft_field_shield_generators', name: 'Criar: Escudos de Cerco', inputs: { 'steel_plate': 10, 'magnetic_coil': 5 }, outputs: { 'Field_Shield_Generators': 1 }, time: 90, machineType: 'assembler', powerDraw: 120 },
];

export const SPACE_TECH: TechNode = {
    id: 'tech_space_productivity',
    name: 'Produtividade Espacial',
    description: 'Os dados dos foguetes fazem a fábrica inteira render mais. Cada nível custa 500 pontos a mais que o anterior.',
    cost: { 'science_white': 500 },
    pointsRequired: 500
};

export interface IndustrySimulationResult {
    newInventory: Record<string, number>;
    powerGenerated: number;
    powerConsumed: number;
    powerEfficiency: number;
    flowPerSecond: Record<string, number>;
    researchPointsGained: number;
    /** Fumaça emitida e filtrada por segundo */
    emission: number;
    cleaning: number;
    labsActiveCount: number;
    /** Por id da linha */
    lineStatus: Record<string, LineStatus>;
}

/** Consumo real da linha: máquinas a lenha não puxam nada da rede. */
export const getPowerDraw = (recipe: Recipe, machine?: MachineInfo): number =>
    machine?.burner && recipe.powerDraw > 0 ? 0 : recipe.powerDraw;

export interface ModuleEffect {
    speed?: number;
    power?: number;
    productivity?: number;
}

/** Peças que podem ser encaixadas nas máquinas com `moduleSlots`. */
export const INDUSTRY_MODULES: Record<string, ModuleEffect> = {
    speed_module_1: { speed: 0.20, power: 0.30 },
    productivity_module_1: { productivity: 0.04, speed: -0.10 }
};

/** Nem velocidade nem consumo caem abaixo disso, por mais módulos que haja */
const MIN_EFFECT = 0.2;

/** Ficha da máquina em um nível, com o nome completo (ex.: Fornalha Mk2). */
export function getMachineAtTier(machine: MachineInfo, tier = 1): MachineInfo {
    if (!machine.upgrades) return machine;
    return { ...machine, ...machine.upgrades[tier - 2], name: `${machine.name} Mk${tier}` };
}

export const getMaxTier = (machine: MachineInfo): number => 1 + (machine.upgrades?.length ?? 0);

/** Ficha da máquina de uma linha, já no nível dela. */
export const getNodeMachine = (node: MachineNode): MachineInfo | undefined => {
    const machine = MACHINES.find(m => m.id === node.machineId);
    return machine && getMachineAtTier(machine, node.tier);
};

export const getModuleCapacity = (node: MachineNode): number =>
    (getNodeMachine(node)?.moduleSlots ?? 0) * node.count;

export interface LineEffects {
    /** Multiplicadores: 1 é o normal */
    speed: number;
    power: number;
    /** Fração de produtos grátis */
    productivity: number;
}

/** Cada peça vale para uma máquina, então o efeito se dilui pelas máquinas da linha. */
export function getLineEffects(node: MachineNode): LineEffects {
    const total = (key: keyof ModuleEffect) =>
        (node.modules ?? []).reduce((sum, id) => sum + (INDUSTRY_MODULES[id]?.[key] ?? 0), 0) / Math.max(1, node.count);
    return {
        speed: Math.max(MIN_EFFECT, 1 + total('speed')),
        power: Math.max(MIN_EFFECT, 1 + total('power')),
        productivity: total('productivity')
    };
}

/** As primeiras máquinas de cada tipo e nível saem pelo preço de tabela. */
export const FLAT_PRICE_MACHINES = 5;
const PRICE_GROWTH = 1.05;

export const countMachines = (nodes: readonly MachineNode[], machineId: string, tier = 1): number =>
    nodes.reduce((sum, n) => sum + (n.machineId === machineId && (n.tier ?? 1) === tier ? n.count : 0), 0);

/** Preço da próxima máquina: além das primeiras, cada igual custa 5% mais que a anterior. */
export const getMachinePrice = (machine: MachineInfo, owned: number): number =>
    Math.round((machine.cost.gold) * PRICE_GROWTH ** Math.max(0, owned + 1 - FLAT_PRICE_MACHINES));

/** Preço de mais uma máquina igual às da linha. */
export const getExpandPrice = (node: MachineNode, nodes: readonly MachineNode[]): number =>
    getMachinePrice(getNodeMachine(node)!, countMachines(nodes, node.machineId, node.tier));

/** Subir a linha inteira um nível: o preço das máquinas novas menos o das antigas. `null` no nível máximo. */
export function getUpgradePrice(node: MachineNode, nodes: readonly MachineNode[]): number | null {
    const base = MACHINES.find(m => m.id === node.machineId);
    const tier = (node.tier ?? 1) + 1;
    if (!base || tier > getMaxTier(base)) return null;
    const next = getMachineAtTier(base, tier);
    const owned = countMachines(nodes, base.id, tier);
    let price = -(getNodeMachine(node)!.cost.gold) * node.count;
    for (let i = 0; i < node.count; i++) price += getMachinePrice(next, owned + i);
    return price;
}

export const scaleParts = (parts: MachineParts | undefined, count: number): MachineParts | undefined =>
    parts && Object.fromEntries(Object.entries(parts).map(([id, amount]) => [id, amount * count]));

export const addParts = (a: MachineParts = {}, b: MachineParts = {}): MachineParts =>
    Object.entries(b).reduce<Record<string, number>>((sum, [id, amount]) => ({ ...sum, [id]: (sum[id] ?? 0) + amount }), { ...a });

export const hasParts = (parts: MachineParts | undefined, inventory: Record<string, number>): boolean =>
    Object.entries(parts ?? {}).every(([id, amount]) => (inventory[id] || 0) >= amount);

/** Peças para subir a linha inteira um nível. */
export const getUpgradeParts = (node: MachineNode): MachineParts | undefined => {
    const base = MACHINES.find(m => m.id === node.machineId);
    return base && scaleParts(base.upgrades?.[(node.tier ?? 1) - 1]?.parts, node.count);
};

const lineKey = (node: MachineNode): string =>
    [node.machineId, node.tier ?? 1, node.recipeId, ...new Set(node.modules ?? [])].join('|');

/** Junta as linhas que fazem a mesma coisa com a mesma máquina. Linhas sem receita ficam como estão. */
export function mergeLines(nodes: readonly MachineNode[]): MachineNode[] {
    const merged = new Map<string, MachineNode>();
    nodes.forEach(node => {
        const key = node.recipeId || node.machineId === LAB_ID ? lineKey(node) : node.id;
        const same = merged.get(key);
        merged.set(key, same ? { ...same, count: same.count + node.count, modules: [...(same.modules ?? []), ...(node.modules ?? [])] } : node);
    });
    return [...merged.values()];
}

/** Pacotes de ciência que um laboratório consome por segundo. */
const LAB_PACKS_PER_SECOND = 0.2;
const LAB_POWER_MW = 60;
export const LAB_ID = 'research_lab';
/** Folga pedida além do consumo, para o estoque se refazer */
const DEMAND_MARGIN = 1.5;
/** Com este estoque (em segundos de consumo), o item deixa de passar na frente */
const DEMAND_RESERVE_SECONDS = 600;
const EPSILON = 1e-9;

interface LineJob {
    node: MachineNode;
    recipe: Recipe;
    /** Ciclos deste tick a pleno ritmo */
    cycles: number;
    /** Consumo por ciclo, já com descontos */
    inputs: Array<[itemId: string, amount: number]>;
    /** MW a pleno ritmo; negativo gera */
    power: number;
    bonusProductivity: number;
    /** Fração do ritmo que o material permite */
    supply: number;
    limitingItem?: string;
}

function createLineJob(
    node: MachineNode, recipe: Recipe, machine: MachineInfo,
    inventory: Record<string, number>, deltaSeconds: number, costReduction: number, effects: LineEffects, eraBoost: number
): LineJob {
    const baseDraw = getPowerDraw(recipe, machine) * node.count;
    // O gerador de uma era passada rende mais com o mesmo combustível; as outras linhas andam mais rápido
    const power = baseDraw > 0 ? baseDraw * effects.power : baseDraw * (1 + eraBoost);
    const speed = effects.speed + (baseDraw < 0 ? 0 : eraBoost);

    const inputs = Object.entries(recipe.inputs).map(([itemId, amount]): [string, number] => {
        if (costReduction > 0 && (recipe.id === 'craft_overcharged_ammo' || recipe.id === 'craft_fuel_cell')) {
            return [itemId, Math.max(1, Math.floor(amount * (1 - costReduction)))];
        }
        return [itemId, amount];
    });

    return {
        node, recipe, inputs, power,
        cycles: (node.count * (machine.speedMultiplier || 1) * speed * deltaSeconds) / recipe.time,
        bonusProductivity: effects.productivity,
        supply: 0
    };
}

/**
 * Quanto cada linha precisa render (0 a 1) para suprir a demanda, subindo a cadeia até o minério.
 * Só essa parte passa na frente; o resto da linha disputa material como as outras.
 */
function getNeededShares(
    demand: Record<string, number>, jobs: readonly LineJob[], inventory: Record<string, number>, deltaSeconds: number
): Map<LineJob, number> {
    const needed = new Map<LineJob, number>();
    const require = (itemId: string, perSecond: number, path: readonly string[]) => {
        if (path.includes(itemId)) return;
        const makers = jobs.filter(j => j.recipe.outputs[itemId]);
        const output = makers.reduce((sum, j) => sum + j.cycles * j.recipe.outputs[itemId] * (1 + j.bonusProductivity), 0) / deltaSeconds;
        if (output <= 0) return;
        const share = Math.min(1, perSecond / output);
        makers.forEach(j => {
            needed.set(j, Math.min(1, (needed.get(j) ?? 0) + share));
            j.inputs.forEach(([id, amount]) => require(id, amount * j.cycles * share / deltaSeconds, [...path, itemId]));
        });
    };
    Object.entries(demand).forEach(([id, perSecond]) => {
        if ((inventory[id] || 0) < perSecond * DEMAND_RESERVE_SECONDS) require(id, perSecond * DEMAND_MARGIN, []);
    });
    return needed;
}

/**
 * Reparte o estoque entre as linhas do grupo, na proporção do que cada uma pede. O que sobra
 * de quem travou por outro item volta para as demais, por isso as rodadas. `limit` diz até que
 * fração do ritmo cada linha recebe nesta vez.
 */
function shareStock(jobs: LineJob[], stock: Record<string, number>, limit: (job: LineJob) => number = () => 1): void {
    for (let round = 0; round < 8; round++) {
        const open = jobs.filter(j => j.supply < limit(j) - EPSILON && j.inputs.every(([id]) => (stock[id] || 0) > EPSILON));
        if (open.length === 0) break;

        const demand: Record<string, number> = {};
        open.forEach(j => j.inputs.forEach(([id, amount]) => {
            demand[id] = (demand[id] || 0) + amount * j.cycles * (limit(j) - j.supply);
        }));
        const gains = open.map(j => (limit(j) - j.supply) * j.inputs.reduce(
            (min, [id]) => Math.min(min, stock[id] / Math.max(demand[id], EPSILON)), 1
        ));
        open.forEach((j, i) => {
            j.supply = Math.min(1, j.supply + gains[i]);
            j.inputs.forEach(([id, amount]) => { stock[id] = Math.max(0, stock[id] - amount * j.cycles * gains[i]); });
        });
    }

    jobs.forEach(j => {
        if (j.supply >= 1 - 1e-6) { j.supply = 1; return; }
        const coverage = (id: string, amount: number) => (stock[id] || 0) / (amount * j.cycles);
        j.limitingItem = [...j.inputs].sort((a, b) => coverage(...a) - coverage(...b))[0]?.[0];
    });
}

export function simulateIndustryTick(
    nodes: MachineNode[], 
    inventory: Record<string, number>, 
    deltaSeconds: number, 
    costReduction: number = 0,
    activeResearchTech?: TechNode | null,
    /** Produtos grátis em todas as linhas (fração) */
    globalProductivity: number = 0,
    /** Era construída: acelera as receitas das eras anteriores */
    era: IndustryEra = 0,
    /** Itens por segundo que o Arsenal gasta */
    arsenalDemand: Record<string, number> = {}
): IndustrySimulationResult {
    const newInventory = { ...inventory };
    const flowPerSecond = new Map<string, number>();
    const lineStatus: Record<string, LineStatus> = {};
    const addItem = (itemId: string, amount: number) => {
        newInventory[itemId] = Math.max(0, (newInventory[itemId] || 0) + amount);
        flowPerSecond.set(itemId, (flowPerSecond.get(itemId) || 0) + amount / deltaSeconds);
    };

    const effectsOf = (node: MachineNode) => {
        const effects = getLineEffects(node);
        return { ...effects, productivity: effects.productivity + globalProductivity };
    };

    const jobs: LineJob[] = [];
    nodes.forEach(node => {
        const machine = getNodeMachine(node);
        if (!machine || machine.type === 'lab') return;
        const recipe = RECIPES.find(r => r.id === node.recipeId);
        if (recipe && node.count > 0) jobs.push(createLineJob(node, recipe, machine, inventory, deltaSeconds, costReduction, effectsOf(node), getEraBoost(recipe.id, era)));
        else lineStatus[node.id] = { rate: 0, reason: 'stopped' };
    });

    // Laboratórios: só trabalham com pesquisa ativa e pacotes de todos os tipos pedidos
    const labs = nodes.filter(n => n.machineId === 'research_lab').map(node => {
        const effects = effectsOf(node);
        return { node, effects, packs: LAB_PACKS_PER_SECOND * node.count * effects.speed * deltaSeconds };
    });
    const labPacks = labs.reduce((sum, lab) => sum + lab.packs, 0);
    const scienceTypes = activeResearchTech ? Object.keys(activeResearchTech.cost) : [];
    const scarcestPack = [...scienceTypes].sort((a, b) => (inventory[a] || 0) - (inventory[b] || 0))[0];
    const labSupply = activeResearchTech && labPacks > 0
        ? Math.min(1, scarcestPack ? (inventory[scarcestPack] || 0) / labPacks : 1)
        : 0;

    // 1. Material, sempre nesta ordem: Geradores → Arsenal → Pesquisa → Resto
    const stock = { ...inventory };
    const generators = jobs.filter(j => j.power < 0);
    const lines = jobs.filter(j => j.power >= 0);
    shareStock(generators, stock);
    const fuelDemand: Record<string, number> = {};
    generators.forEach(j => j.inputs.forEach(([id, amount]) => {
        fuelDemand[id] = (fuelDemand[id] || 0) + amount * j.cycles / deltaSeconds;
    }));
    const scienceDemand = Object.fromEntries(scienceTypes.map(id => [id, labPacks / deltaSeconds]));
    const reserved = new Map<LineJob, number>();
    [fuelDemand, arsenalDemand, scienceDemand].forEach(demand => {
        getNeededShares(demand, lines, inventory, deltaSeconds)
            .forEach((share, job) => reserved.set(job, Math.min(1, (reserved.get(job) ?? 0) + share)));
        shareStock(lines, stock, job => reserved.get(job) ?? 0);
    });
    shareStock(lines, stock);

    // 2. Energia: cada linha puxa só na medida em que tem material para trabalhar
    let powerGenerated = 0;
    let powerConsumed = labs.reduce((sum, lab) => sum + LAB_POWER_MW * lab.node.count * lab.effects.power * labSupply, 0);
    jobs.forEach(j => {
        if (j.power < 0) powerGenerated -= j.power * j.supply;
        else powerConsumed += j.power * j.supply;
    });
    const powerEfficiency = powerConsumed > 0 ? Math.min(1, powerGenerated / powerConsumed) : 1;

    // 3. Produção
    jobs.forEach(j => {
        const powered = j.power > 0 ? powerEfficiency : 1;
        const cycles = j.cycles * j.supply * powered;
        j.inputs.forEach(([id, amount]) => addItem(id, -cycles * amount));
        Object.entries(j.recipe.outputs).forEach(([id, amount]) => addItem(id, cycles * amount * (1 + j.bonusProductivity)));

        const rate = j.supply * powered;
        if (powered < 1 && powered <= j.supply) {
            lineStatus[j.node.id] = { rate, reason: 'power' };
        } else if (j.supply < 1 && j.limitingItem) {
            const need = j.inputs.find(([id]) => id === j.limitingItem)![1] * j.cycles / deltaSeconds;
            lineStatus[j.node.id] = { rate, reason: 'input', itemId: j.limitingItem, have: need * j.supply, need };
        } else {
            lineStatus[j.node.id] = { rate, reason: 'full' };
        }
    });

    // 4. Pesquisa
    let researchPointsGained = 0;
    if (labSupply > 0 && powerEfficiency > 0.1) {
        const ratio = labSupply * powerEfficiency;
        researchPointsGained = labs.reduce((sum, lab) => sum + lab.packs * (1 + lab.effects.productivity), 0) * ratio;
        scienceTypes.forEach(id => addItem(id, -labPacks * ratio));
    }
    labs.forEach(({ node, packs }) => {
        const need = packs / deltaSeconds;
        lineStatus[node.id] = !activeResearchTech ? { rate: 0, reason: 'no_research' }
            : powerEfficiency < 1 && powerEfficiency <= labSupply ? { rate: labSupply * powerEfficiency, reason: 'power' }
            : labSupply < 1 ? { rate: labSupply, reason: 'input', itemId: scarcestPack, have: need * labSupply, need }
            : { rate: 1, reason: 'full' };
    });

    // 5. Fumaça: cada linha polui na medida em que trabalha; gastar menos energia polui menos
    let emission = 0;
    let cleaning = 0;
    jobs.forEach(j => {
        const machine = getNodeMachine(j.node)!;
        const active = j.node.count * lineStatus[j.node.id].rate;
        emission += (machine.pollutionPerSecond ?? 0) * active * effectsOf(j.node).power;
        cleaning += (machine.cleaningPerSecond ?? 0) * active;
    });

    return { 
        newInventory, 
        emission,
        cleaning,
        powerGenerated, 
        powerConsumed, 
        powerEfficiency, 
        flowPerSecond: Object.fromEntries(flowPerSecond),
        researchPointsGained,
        labsActiveCount: labs.reduce((sum, lab) => sum + lab.node.count, 0),
        lineStatus
    };
}

const SURPLUS_PRICE_BY_CATEGORY: Record<NonNullable<IndustryItem['category']>, number> = {
    raw: 5,
    intermediate: 20,
    science: 60,
    advanced: 100,
    module: 250,
    endgame: 1000
};

export const findRecipeFor = (itemId: string): Recipe | undefined => RECIPES.find(r => r.outputs[itemId]);

const effortCache = new Map<string, number>();
/** Segundos de uma máquina básica para fazer uma unidade, somando toda a cadeia. */
export function getItemEffort(itemId: string): number {
    const cached = effortCache.get(itemId);
    if (cached !== undefined) return cached;
    const recipe = findRecipeFor(itemId);
    if (!recipe) return 1;
    const inputs = Object.entries(recipe.inputs).reduce((sum, [id, amount]) => sum + amount * getItemEffort(id), 0);
    const effort = (recipe.time + inputs) / recipe.outputs[itemId];
    effortCache.set(itemId, effort);
    return effort;
}

/** Teto por segundo de máquina: vender nunca rende mais que atender uma encomenda da Vila. */
const MAX_SURPLUS_GOLD_PER_EFFORT = 8;

/** Preço base (ouro) de um excedente industrial; 0 = não vendável. */
export const getSurplusPrice = (itemId: string): number => {
    const category = INDUSTRY_ITEMS.find(i => i.id === itemId)?.category;
    if (!category) return 0;
    const price = SURPLUS_PRICE_BY_CATEGORY[category];
    return findRecipeFor(itemId) ? Math.min(price, Math.round(getItemEffort(itemId) * MAX_SURPLUS_GOLD_PER_EFFORT)) : price;
};
