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
    | 'beacon'
    | 'purifier';

export interface IndustryItem {
    id: string;
    name: string;
    description: string;
    emoji: string;
    category?: 'raw' | 'intermediate' | 'science' | 'advanced' | 'module' | 'endgame';
}

export interface MachineInfo {
    id: string;
    name: string;
    description: string;
    type: MachineType;
    emoji: string;
    cost: Record<string, number>; // Gold cost or item cost
    speedMultiplier?: number;
    /** Fumaça por máquina em pleno ritmo */
    pollutionPerSecond?: number;
    /** Fumaça que cada máquina tira do ar em pleno ritmo */
    cleaningPerSecond?: number;
    moduleSlots?: number;
    /** Queima lenha própria: produz sem usar a rede elétrica */
    burner?: boolean;
}

export interface Recipe {
    id: string;
    name: string;
    inputs: Record<string, number>; // itemId -> amount
    outputs: Record<string, number>; // itemId -> amount
    time: number; // base time in seconds
    machineType: MachineType;
    powerDraw: number; // MW used (or generated, if generator)
    requiredTech?: string; // Unlock requirement
    requiredBackroomsLevel?: number; // Lock based on Limiar exploration
}

export type LinePriority = 'high' | 'normal' | 'low';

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
    /** Só na Baliza: ids das linhas que ela acelera */
    targets?: string[];
    /** Quem recebe primeiro quando falta material; sem valor = normal */
    priority?: LinePriority;
}

export interface TechNode {
    id: string;
    name: string;
    description: string;
    emoji: string;
    tier: number;
    cost: Record<string, number>; // science pack itemId -> total count needed
    pointsRequired: number; // total science cycles needed
    prerequisites: string[]; // tech IDs
    /** Receitas que ficam mais rápidas (geradores rendem mais). Pesquisa de laboratório nunca bloqueia receita. */
    boostedRecipes: string[];
    /** Só quando o bônus não é o de `boostedRecipes` */
    bonusDescription?: string;
}

export const INDUSTRY_ITEMS: IndustryItem[] = [
    // ── Minérios & Recursos Brutos ──────────────────────────────────────────
    { id: 'copper_ore', name: 'Minério de Cobre', description: 'Cobre bruto extraído do solo.', emoji: '🪨', category: 'raw' },
    { id: 'iron_ore', name: 'Minério de Ferro', description: 'Ferro bruto para fundição.', emoji: '🪨', category: 'raw' },
    { id: 'coal', name: 'Carvão', description: 'Combustível fóssil rico em energia para motores e plástico.', emoji: '⚫', category: 'raw' },
    { id: 'stone', name: 'Pedra', description: 'Pedra bruta para fornalhas, trilhos e muralhas.', emoji: '🪨', category: 'raw' },
    { id: 'crude_oil', name: 'Petróleo Bruto', description: 'Hidrocarboneto fóssil bombeado do subsolo.', emoji: '🛢️', category: 'raw' },
    { id: 'uranium_ore', name: 'Minério de Urânio', description: 'Minério radioativo denso extraído com ácido sulfúrico.', emoji: '☢️', category: 'raw' },

    // ── Fundição e Metais ───────────────────────────────────────────────────
    { id: 'copper_ingot', name: 'Placa de Cobre', description: 'Cobre purificado e prensado em placas.', emoji: '🧱', category: 'intermediate' },
    { id: 'iron_ingot', name: 'Placa de Ferro', description: 'Ferro fundido para construção mecânica.', emoji: '🧱', category: 'intermediate' },
    { id: 'steel_plate', name: 'Placa de Aço', description: 'Ferro purificado com carvão para alta resistência.', emoji: '💳', category: 'intermediate' },

    // ── Componentes Mecânicos & Eletrônicos ──────────────────────────────────
    { id: 'copper_wire', name: 'Fio de Cobre', description: 'Fiação condutora essencial para circuitos.', emoji: '🧵', category: 'intermediate' },
    { id: 'iron_gear', name: 'Engrenagem de Ferro', description: 'Dentes mecânicos para motores e máquinas.', emoji: '⚙️', category: 'intermediate' },
    { id: 'basic_circuit', name: 'Circuito Eletrônico (Verde)', description: 'Placa de circuito básico para automação.', emoji: '🟩', category: 'intermediate' },
    { id: 'advanced_circuit', name: 'Circuito Avançado (Vermelho)', description: 'Circuito integrado com plástico e fiação de cobre.', emoji: '🟥', category: 'intermediate' },
    { id: 'processing_unit', name: 'Unidade de Processamento (Azul)', description: 'Microprocessador de alta performance banhado em ácido.', emoji: '🟦', category: 'intermediate' },
    { id: 'engine_unit', name: 'Motor a Combustão', description: 'Bloco de motor mecânico a combustão interna.', emoji: '🚗', category: 'intermediate' },
    { id: 'electric_engine', name: 'Motor Elétrico', description: 'Motor eletromagnético avançado para robótica.', emoji: '⚡', category: 'intermediate' },

    // ── Logística ───────────────────────────────────────────────────────────
    { id: 'transport_belt', name: 'Esteira de Transporte', description: 'Esteira de transporte básico (15 itens/s).', emoji: '🟡', category: 'intermediate' },
    { id: 'inserter', name: 'Inseridor Básico', description: 'Braço mecânico articulado para alimentação de máquinas.', emoji: '🦾', category: 'intermediate' },
    { id: 'fast_inserter', name: 'Inseridor Rápido', description: 'Braço motorizado de alta velocidade.', emoji: '🦾', category: 'intermediate' },

    // ── Petroquímica e Químicos ─────────────────────────────────────────────
    { id: 'petroleum_gas', name: 'Gás de Petróleo', description: 'Fração leve e volátil do refino de petróleo.', emoji: '⛽', category: 'intermediate' },
    { id: 'plastic_bar', name: 'Barra de Plástico', description: 'Polímero sintético para eletrônica avançada.', emoji: '🧪', category: 'intermediate' },
    { id: 'sulfur', name: 'Enxofre', description: 'Mineral amarelo extraído do gás de petróleo.', emoji: '🟡', category: 'intermediate' },
    { id: 'sulfuric_acid', name: 'Ácido Sulfúrico', description: 'Ácido corrosivo concentrado para baterias e urânio.', emoji: '🧪', category: 'intermediate' },
    { id: 'battery', name: 'Bateria Química', description: 'Armazenamento eletroquímico para robôs e lasers.', emoji: '🔋', category: 'intermediate' },

    // ── Energia Nuclear ─────────────────────────────────────────────────────
    { id: 'uranium_235', name: 'Urânio-235 (Enriquecido)', description: 'Isótopo físsil raro para células de combustível nuclear.', emoji: '✨', category: 'advanced' },
    { id: 'uranium_238', name: 'Urânio-238 (Empobrecido)', description: 'Isótopo comum resultante da centrifugação.', emoji: '🪨', category: 'advanced' },
    { id: 'uranium_fuel_cell', name: 'Célula de Combustível Nuclear', description: 'Célula de fissão nuclear de altíssima densidade energética.', emoji: '🔋', category: 'advanced' },

    // ── Componentes de Foguete (Endgame) ────────────────────────────────────
    { id: 'low_density_structure', name: 'Estrutura de Baixa Densidade', description: 'Liga aeroespacial levíssima para fuselagem de foguete.', emoji: '🪶', category: 'endgame' },
    { id: 'rocket_fuel', name: 'Combustível de Foguete', description: 'Propelente hipergólico condensado de alta potência.', emoji: '🚀', category: 'endgame' },
    { id: 'rocket_control_unit', name: 'Unidade de Controle de Foguete', description: 'Computador de bordo autônomo para navegação orbital.', emoji: '🛰️', category: 'endgame' },
    { id: 'satellite', name: 'Satélite Espacial', description: 'Satélite de telecomunicações para lançamento em órbita.', emoji: '🛰️', category: 'endgame' },

    // ── Módulos ─────────────────────────────────────────────────────────────
    { id: 'speed_module_1', name: 'Módulo de Velocidade I', description: '+20% de velocidade na máquina (+30% de consumo de energia).', emoji: '⚡', category: 'module' },
    { id: 'productivity_module_1', name: 'Módulo de Produtividade I', description: '+4% de produtos bônus grátis (-10% de velocidade).', emoji: '📦', category: 'module' },
    { id: 'efficiency_module_1', name: 'Módulo de Eficiência I', description: '-30% de consumo de energia da máquina.', emoji: '🌿', category: 'module' },
    { id: 'efficiency_module_3', name: 'Módulo de Eficiência III', description: '-50% de consumo de energia elétrica da máquina.', emoji: '🌿', category: 'module' },

    // ── 7 Pacotes de Ciência (Science Packs) ─────────────────────────────────
    { id: 'science_red', name: 'Ciência de Automação (Vermelha)', description: '🔴 Pacote de ciência da era do vapor e engrenagens.', emoji: '🧪', category: 'science' },
    { id: 'science_green', name: 'Ciência de Logística (Verde)', description: '🟢 Pacote de ciência da era das esteiras e eletricidade.', emoji: '🧪', category: 'science' },
    { id: 'science_gray', name: 'Ciência Militar (Cinza)', description: '🔘 Pacote de ciência para armamento e catapultas.', emoji: '🧪', category: 'science' },
    { id: 'science_blue', name: 'Ciência Química (Azul)', description: '🔵 Pacote de ciência da era do petróleo e plástico.', emoji: '🧪', category: 'science' },
    { id: 'science_purple', name: 'Ciência de Produção (Roxa)', description: '🟣 Pacote de ciência pesada para fornos elétricos e trilhos.', emoji: '🧪', category: 'science' },
    { id: 'science_yellow', name: 'Ciência Utilitária (Amarela)', description: '🟡 Pacote de ciência de alta tecnologia para robôs e voo.', emoji: '🧪', category: 'science' },
    { id: 'science_white', name: 'Ciência Cósmica (Branca)', description: '⚪ Pacote gerado orbitalmente ao lançar foguetes com satélite!', emoji: '🧪', category: 'science' },
    { id: 'science_dimensional', name: 'Ciência Dimensional (Liminar)', description: '💠 Pacote de dados sintéticos extraídos de fendas liminares do Limiar.', emoji: '🧪', category: 'science' },

    // ── Equipamentos & Armas de Cerco ────────────────────────────────────────
    { id: 'siege_catapult', name: 'Catapulta de Cerco', description: 'Arma brutal de guerra. Diminui a dificuldade de territórios.', emoji: '🪨', category: 'advanced' },
    { id: 'plasma_cannon', name: 'Canhão de Plasma', description: 'Tecnologia cósmica que aniquila defesas de guerra.', emoji: '☄️', category: 'advanced' },
    { id: 'automated_dredge', name: 'Draga Automatizada', description: 'Draga industrial para pescar passivamente.', emoji: '🎣', category: 'advanced' },
    { id: 'hydroponic_irrigation', name: 'Irrigação Hidropônica', description: 'Acelera o crescimento do jardim em 20%.', emoji: '🌱', category: 'advanced' },
    { id: 'overcharged_ammo', name: 'Munição Sobrecarregada', description: 'Carga explosiva inicial para Dungeons.', emoji: '⚡', category: 'advanced' },
    { id: 'starlight_microchip', name: 'Microchip Starlight', description: 'Componente de hardware para robôs do Starlight.', emoji: '💾', category: 'advanced' },
    { id: 'magnetic_coil', name: 'Bobina Magnética', description: 'Bobina magnética industrial para bolsa de valores.', emoji: '🧲', category: 'advanced' },
    
    // ── Itens Tecnológicos do Limiar ─────────────────────────────────────
    { id: 'liminal_scrap', name: 'Sucata Liminar', description: 'Sucata metálica liminar recuperada do Limiar.', emoji: '⚙️', category: 'advanced' },
    { id: 'almond_water', name: 'Água de Amêndoas', description: 'Líquido purificado do Limiar para reações químicas e biológicas.', emoji: '🧴', category: 'raw' },
    { id: 'anomaly_part', name: 'Parte Anômala', description: 'Tecido orgânico anômalo para estudos dimensionais.', emoji: '🦠', category: 'raw' },
    { id: 'dense_concrete', name: 'Concreto Denso', description: 'Bloco de concreto denso e pesado.', emoji: '🧱', category: 'advanced' },
    { id: 'dark_matter', name: 'Matéria Escura', description: 'Resíduo condensado de pura matéria escura.', emoji: '🌌', category: 'advanced' },
    { id: 'anomalous_microchip', name: 'Microchip Anômalo', description: 'Microchip que emite sinais de rádio em frequência anômala.', emoji: '💾', category: 'advanced' },
    { id: 'reinforced_alloy', name: 'Liga Metálica Reforçada', description: 'Liga metálica leve e extremamente resistente.', emoji: '🔩', category: 'advanced' },
    { id: 'almond_condenser', name: 'Condensador Alquímico', description: 'Refina compostos usando Água de Amêndoa para o Jardim.', emoji: '⚗️', category: 'advanced' },
    { id: 'scrap_press', name: 'Compactador de Sucata', description: 'Permite reciclagem sob alta pressão.', emoji: '🗜️', category: 'advanced' },
    { id: 'stellar_receptor', name: 'Painel Receptor Estelar', description: 'Sintoniza ondas cósmicas para coleta offline.', emoji: '📡', category: 'advanced' },
    { id: 'reality_anchor', name: 'Ancorador de Realidade', description: 'Protege heróis e prédios de resets de Rebirth.', emoji: '⚓', category: 'advanced' },
    { id: 'quantum_inserter', name: 'Inseridor Quântico', description: 'Peça de encaixe: +30% de velocidade na máquina, sem gastar mais energia.', emoji: '🦾', category: 'intermediate' },
    { id: 'space_matter_belt', name: 'Esteira de Matéria Espacial', description: 'Peça de encaixe: +25% de velocidade na máquina, sem gastar mais energia.', emoji: '🔵', category: 'intermediate' },
    { id: 'liminal_beacon', name: 'Baliza Liminar', description: 'Peça de encaixe: +20% de velocidade na máquina, sem gastar mais energia.', emoji: '📡', category: 'advanced' },

    // ── Sinergias Globais ───────────────────────────────────────────────────
    { id: 'portal_stabilizer', name: 'Estabilizador de Portal', description: 'Componente dimensional que mitiga o reset de prestígio.', emoji: '🌀', category: 'advanced' },
    { id: 'automated_temple', name: 'Templo Automatizado', description: 'Gerador autônomo de Favor Divino para o Panteão.', emoji: '🛕', category: 'advanced' },
    { id: 'plasma_catalyst', name: 'Catalisador de Plasma', description: 'Amplificador de energia da Forja Estelar.', emoji: '⚡', category: 'advanced' },
    { id: 'adrenaline_shot', name: 'Injeção de Adrenalina', description: 'Consumível de Arena: concede imunidade ao primeiro debuff.', emoji: '💉', category: 'advanced' },
    { id: 'Mapping_Drones', name: 'Drones de Mapeamento', description: 'Aceleram expedições em 20% e duplicam drop de minérios.', emoji: '🛸', category: 'advanced' },
    { id: 'Holographic_Alloys', name: 'Ligas Holográficas', description: 'Fundem cartas mecanizadas (+10% HP permanente).', emoji: '💿', category: 'advanced' },
    { id: 'Field_Shield_Generators', name: 'Escudos de Cerco', description: 'Atacar o World Boss gasta 1 e dá +15% de dano contra ele por 60s.', emoji: '🛡️', category: 'advanced' },
    { id: 'Hydraulic_Matter_Injectors', name: 'Injetores de Matéria', description: 'Evitam afixos negativos na Forja do Vazio.', emoji: '💉', category: 'advanced' }
];

export const MACHINES: MachineInfo[] = [
    // ── Extratores ──────────────────────────────────────────────────────────
    { id: 'burner_miner', name: 'Mineradora Básica', description: 'Extração manual/combustão sem custo elétrico.', type: 'extractor', emoji: '⛏️', pollutionPerSecond: 0.5, cost: { 'gold': 500 }, speedMultiplier: 1.0 },
    { id: 'electric_miner', name: 'Mineradora Elétrica', description: 'Extração automatizada de alta velocidade (40 MW).', type: 'extractor', emoji: '⚡', pollutionPerSecond: 1, cost: { 'gold': 2000 }, speedMultiplier: 2.0 },
    { id: 'oil_pumpjack', name: 'Bomba de Petróleo', description: 'Bombeia Petróleo Bruto continuamente dos poços (50 MW).', type: 'extractor', emoji: '🛢️', pollutionPerSecond: 3, cost: { 'gold': 4000 }, speedMultiplier: 1.5 },

    // ── Fornalhas ───────────────────────────────────────────────────────────
    { id: 'stone_furnace', name: 'Fornalha de Pedra', description: 'Funde minérios em barras sólidas a lenha, sem gastar energia elétrica.', type: 'smelter', emoji: '🔥', pollutionPerSecond: 1, cost: { 'gold': 1000 }, speedMultiplier: 1.0, burner: true },
    { id: 'steel_furnace', name: 'Fornalha de Aço', description: 'Funde com o dobro da velocidade com 40 MW.', type: 'smelter', emoji: '🏭', pollutionPerSecond: 3, cost: { 'gold': 4000 }, speedMultiplier: 2.0 },
    { id: 'electric_furnace', name: 'Fornalha Elétrica', description: 'Fornalha de indução elétrica de ponta com slots de módulos (90 MW).', type: 'smelter', emoji: '⚡', pollutionPerSecond: 1, cost: { 'gold': 10000 }, speedMultiplier: 3.0, moduleSlots: 2 },

    // ── Montadoras ──────────────────────────────────────────────────────────
    { id: 'assembler_1', name: 'Máquina de Montagem 1', description: 'Monta itens a partir de componentes básicos (30 MW).', type: 'assembler', emoji: '🏭', pollutionPerSecond: 1, cost: { 'gold': 2500 }, speedMultiplier: 1.0 },
    { id: 'assembler_2', name: 'Máquina de Montagem 2', description: 'Montagem rápida com suporte a fluídos (50 MW).', type: 'assembler', emoji: '🏭', pollutionPerSecond: 1, cost: { 'gold': 6000 }, speedMultiplier: 1.75, moduleSlots: 2 },
    { id: 'assembler_3', name: 'Máquina de Montagem 3', description: 'Pico da automação industrial (120 MW, 4 slots de módulos).', type: 'assembler', emoji: '🏭', pollutionPerSecond: 1, cost: { 'gold': 18000 }, speedMultiplier: 2.5, moduleSlots: 4 },
    { id: 'liminal_beacon_station', name: 'Baliza de Frequência Liminar', description: 'Acelera em +20% até 4 linhas que você escolher (120 MW).', type: 'beacon', emoji: '📡', cost: { 'gold': 80000 } },

    // ── Químicos & Nucleares ────────────────────────────────────────────────
    { id: 'oil_refinery', name: 'Refinaria de Petróleo', description: 'Fraciona Petróleo Bruto em Gás de Petróleo e óleos (200 MW).', type: 'refinery', emoji: '🏢', pollutionPerSecond: 6, cost: { 'gold': 8000 }, speedMultiplier: 1.0 },
    { id: 'chemical_plant', name: 'Planta Química', description: 'Sintetiza Plástico, Enxofre e Ácido Sulfúrico (150 MW).', type: 'chemical_plant', emoji: '⚗️', pollutionPerSecond: 4, cost: { 'gold': 6000 }, speedMultiplier: 1.0, moduleSlots: 2 },
    { id: 'centrifuge', name: 'Centrífuga de Urânio', description: 'Isola Urânio-235 para enriquecimento nuclear (300 MW).', type: 'centrifuge', emoji: '☢️', pollutionPerSecond: 3, cost: { 'gold': 20000 }, speedMultiplier: 1.0 },

    { id: 'air_purifier', name: 'Purificador de Ar', description: 'Filtra 15 de fumaça por segundo (30 MW).', type: 'purifier', emoji: '🌬️', cost: { 'gold': 6000 }, speedMultiplier: 1.0, cleaningPerSecond: 15 },

    // ── Laboratórios & Silos ────────────────────────────────────────────────
    { id: 'research_lab', name: 'Laboratório de Pesquisa', description: 'Consome pacotes de ciência para desbloquear tecnologias (60 MW).', type: 'lab', emoji: '🔬', cost: { 'gold': 3000 }, speedMultiplier: 1.0, moduleSlots: 2 },
    { id: 'rocket_silo', name: 'Silo de Foguete', description: 'Estrutura orbital titânica para construir e lançar foguetes (500 MW).', type: 'silo', emoji: '🚀', cost: { 'gold': 100000 }, speedMultiplier: 1.0, moduleSlots: 4 },

    // ── Geradores de Energia ────────────────────────────────────────────────
    { id: 'water_wheel', name: 'Roda d\'Água', description: 'A correnteza gera +60 MW contínuos, sem combustível.', type: 'generator', emoji: '🎡', cost: { 'gold': 3000 } },
    { id: 'steam_engine', name: 'Motor a Vapor', description: 'Queima 0.1 carvão/s para gerar +500 MW.', type: 'generator', emoji: '🚂', pollutionPerSecond: 30, cost: { 'gold': 5000 } },
    { id: 'solar_panel', name: 'Painel Solar', description: 'Geração 100% limpa e contínua de +200 MW sem consumo de combustível.', type: 'generator', emoji: '☀️', cost: { 'gold': 12000 } },
    { id: 'nuclear_reactor', name: 'Reator Nuclear', description: 'Fissão atômica massiva gerando +5.000 MW com 1 Célula de Urânio a cada 100s.', type: 'generator', emoji: '☢️', pollutionPerSecond: 10, cost: { 'gold': 60000 } },
    { id: 'antimatter_reactor', name: 'Reator de Antimatéria', description: 'Geração colossal de +5.000 MW usando 1 Matéria Escura + 1 Célula de Urânio.', type: 'generator', emoji: '⚛️', pollutionPerSecond: 10, cost: { 'gold': 150000 } }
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
    { id: 'craft_belt', name: 'Montar: Esteira de Transporte', inputs: { 'iron_ingot': 1, 'iron_gear': 1 }, outputs: { 'transport_belt': 2 }, time: 1, machineType: 'assembler', powerDraw: 30 },
    { id: 'craft_inserter', name: 'Montar: Inseridor Básico', inputs: { 'iron_gear': 1, 'iron_ingot': 1, 'basic_circuit': 1 }, outputs: { 'inserter': 1 }, time: 1, machineType: 'assembler', powerDraw: 30 },
    { id: 'craft_fast_inserter', name: 'Montar: Inseridor Rápido', inputs: { 'inserter': 1, 'basic_circuit': 2, 'iron_ingot': 2 }, outputs: { 'fast_inserter': 1 }, time: 2, machineType: 'assembler', powerDraw: 40 },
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
    { id: 'craft_eff_mod', name: 'Montar: Módulo de Eficiência I', inputs: { 'advanced_circuit': 5, 'basic_circuit': 5 }, outputs: { 'efficiency_module_1': 1 }, time: 15, machineType: 'assembler', powerDraw: 80 },

    // ── 7 Pacotes de Ciência ────────────────────────────────────────────────
    { id: 'craft_science_red', name: 'Ciência: Automação (Vermelha)', inputs: { 'copper_ingot': 1, 'iron_gear': 1 }, outputs: { 'science_red': 1 }, time: 5, machineType: 'assembler', powerDraw: 50 },
    { id: 'craft_science_green', name: 'Ciência: Logística (Verde)', inputs: { 'transport_belt': 1, 'inserter': 1 }, outputs: { 'science_green': 1 }, time: 6, machineType: 'assembler', powerDraw: 60 },
    { id: 'craft_science_gray', name: 'Ciência: Militar (Cinza)', inputs: { 'iron_gear': 1, 'steel_plate': 1, 'stone': 2 }, outputs: { 'science_gray': 1 }, time: 8, machineType: 'assembler', powerDraw: 70 },
    { id: 'craft_science_blue', name: 'Ciência: Química (Azul)', inputs: { 'advanced_circuit': 2, 'engine_unit': 1, 'sulfur': 1 }, outputs: { 'science_blue': 2 }, time: 12, machineType: 'assembler', powerDraw: 90 },
    { id: 'craft_science_purple', name: 'Ciência: Produção (Roxa)', inputs: { 'steel_plate': 5, 'productivity_module_1': 1, 'stone': 10 }, outputs: { 'science_purple': 2 }, time: 18, machineType: 'assembler', powerDraw: 120 },
    { id: 'craft_science_yellow', name: 'Ciência: Utilitária (Amarela)', inputs: { 'processing_unit': 2, 'low_density_structure': 1, 'electric_engine': 1 }, outputs: { 'science_yellow': 2 }, time: 20, machineType: 'assembler', powerDraw: 140 },

    // ── Componentes Espaciais & Silo ────────────────────────────────────────
    { id: 'craft_low_density', name: 'Montar: Estrutura Baixa Densidade', inputs: { 'steel_plate': 5, 'copper_ingot': 10, 'plastic_bar': 3 }, outputs: { 'low_density_structure': 1 }, time: 15, machineType: 'assembler', powerDraw: 100 },
    { id: 'craft_rocket_fuel', name: 'Química: Combustível de Foguete', inputs: { 'petroleum_gas': 10, 'coal': 5 }, outputs: { 'rocket_fuel': 1 }, time: 20, machineType: 'chemical_plant', powerDraw: 150 },
    { id: 'craft_rocket_control', name: 'Montar: Controle de Foguete', inputs: { 'processing_unit': 1, 'speed_module_1': 1 }, outputs: { 'rocket_control_unit': 1 }, time: 25, machineType: 'assembler', powerDraw: 120 },
    { id: 'craft_satellite', name: 'Montar: Satélite Espacial', inputs: { 'low_density_structure': 20, 'rocket_fuel': 10, 'processing_unit': 20, 'battery': 20 }, outputs: { 'satellite': 1 }, time: 60, machineType: 'assembler', powerDraw: 250 },

    // ── Processamento Nuclear & Combustível ──────────────────────────────────
    { id: 'process_uranium', name: 'Centrifugação: Urânio', inputs: { 'uranium_ore': 10 }, outputs: { 'uranium_238': 9, 'uranium_235': 1 }, time: 12, machineType: 'centrifuge', powerDraw: 300 },
    { id: 'craft_fuel_cell', name: 'Montar: Célula de Urânio', inputs: { 'uranium_235': 1, 'uranium_238': 9, 'iron_ingot': 5 }, outputs: { 'uranium_fuel_cell': 5 }, time: 10, machineType: 'assembler', powerDraw: 200 },

    // ── Geradores de Energia ────────────────────────────────────────────────
    { id: 'gen_water', name: 'Força da Água', inputs: {}, outputs: {}, time: 1, machineType: 'generator', powerDraw: -60 }, // Produz 60 MW contínuos
    { id: 'gen_steam', name: 'Gerar Energia a Vapor', inputs: { 'coal': 1 }, outputs: {}, time: 10, machineType: 'generator', powerDraw: -500 }, // Produz 500 MW
    { id: 'gen_solar', name: 'Geração Solar Fotovoltaica', inputs: {}, outputs: {}, time: 1, machineType: 'generator', powerDraw: -200 }, // Produz 200 MW contínuos
    { id: 'gen_nuclear', name: 'Geração de Fissão Nuclear', inputs: { 'uranium_fuel_cell': 1 }, outputs: {}, time: 100, machineType: 'generator', powerDraw: -5000 }, // Produz 5.000 MW

    { id: 'clean_air', name: 'Filtrar o Ar', inputs: {}, outputs: {}, time: 1, machineType: 'purifier', powerDraw: 30 },

    // ── Armas & Sinergias Clássicas ─────────────────────────────────────────
    { id: 'craft_catapult', name: 'Montar: Catapulta de Cerco', inputs: { 'iron_gear': 50, 'coal': 100 }, outputs: { 'siege_catapult': 1 }, time: 60, machineType: 'assembler', powerDraw: 100 },
    { id: 'craft_plasma_cannon', name: 'Montar: Canhão de Plasma', inputs: { 'basic_circuit': 20, 'copper_wire': 100 }, outputs: { 'plasma_cannon': 1 }, time: 300, machineType: 'assembler', powerDraw: 500 },
    { id: 'craft_automated_dredge', name: 'Montar: Automated Dredges', inputs: { 'basic_circuit': 10, 'copper_wire': 20 }, outputs: { 'automated_dredge': 1 }, time: 60, machineType: 'assembler', powerDraw: 100 },
    { id: 'craft_hydroponic_irrigation', name: 'Montar: Hydroponic Irrigation', inputs: { 'basic_circuit': 5, 'copper_wire': 15 }, outputs: { 'hydroponic_irrigation': 1 }, time: 45, machineType: 'assembler', powerDraw: 80 },
    { id: 'craft_overcharged_ammo', name: 'Montar: Overcharged Ammunition', inputs: { 'iron_ingot': 5, 'copper_wire': 10 }, outputs: { 'overcharged_ammo': 1 }, time: 30, machineType: 'assembler', powerDraw: 50 },
    { id: 'craft_starlight_microchip', name: 'Montar: Starlight Microchips', inputs: { 'basic_circuit': 10, 'copper_wire': 50 }, outputs: { 'starlight_microchip': 1 }, time: 45, machineType: 'assembler', powerDraw: 80 },
    { id: 'craft_magnetic_coil', name: 'Montar: Magnetic Coils', inputs: { 'copper_wire': 30, 'iron_ingot': 5 }, outputs: { 'magnetic_coil': 1 }, time: 20, machineType: 'assembler', powerDraw: 60 },

    // ── Limiar Tech Recipes ──────────────────────────────────────────────
    { id: 'craft_liminal_scrap', name: 'Montar: Sucata Liminar', inputs: { 'iron_gear': 2 }, outputs: { 'liminal_scrap': 1 }, time: 5, machineType: 'assembler', powerDraw: 30, requiredBackroomsLevel: 0 },
    { id: 'craft_dense_concrete', name: 'Montar: Concreto Denso', inputs: { 'iron_ore': 5, 'coal': 2 }, outputs: { 'dense_concrete': 1 }, time: 10, machineType: 'assembler', powerDraw: 20, requiredBackroomsLevel: 1 },
    { id: 'craft_anomalous_microchip', name: 'Montar: Microchip Anômalo', inputs: { 'starlight_microchip': 1, 'basic_circuit': 2 }, outputs: { 'anomalous_microchip': 1 }, time: 15, machineType: 'assembler', powerDraw: 50, requiredBackroomsLevel: 4 },
    { id: 'craft_dark_matter', name: 'Montar: Matéria Escura', inputs: { 'basic_circuit': 5, 'magnetic_coil': 2 }, outputs: { 'dark_matter': 1 }, time: 30, machineType: 'assembler', powerDraw: 100, requiredBackroomsLevel: 8 },
    { id: 'craft_reinforced_alloy', name: 'Montar: Liga Reforçada', inputs: { 'iron_ore': 4, 'copper_wire': 6 }, outputs: { 'reinforced_alloy': 1 }, time: 10, machineType: 'assembler', powerDraw: 40, requiredBackroomsLevel: 1 },
    { id: 'craft_almond_condenser', name: 'Criar: Condensador Alquímico', inputs: { 'iron_ingot': 50, 'liminal_scrap': 15 }, outputs: { 'almond_condenser': 1 }, time: 300, machineType: 'assembler', powerDraw: 150, requiredBackroomsLevel: 0 },
    { id: 'craft_scrap_press', name: 'Criar: Compactador de Sucata', inputs: { 'steel_plate': 30, 'dense_concrete': 20 }, outputs: { 'scrap_press': 1 }, time: 600, machineType: 'assembler', powerDraw: 200, requiredBackroomsLevel: 1 },
    { id: 'craft_stellar_receptor', name: 'Criar: Receptor Estelar', inputs: { 'anomalous_microchip': 10, 'basic_circuit': 30, 'copper_wire': 100 }, outputs: { 'stellar_receptor': 1 }, time: 1800, machineType: 'assembler', powerDraw: 350, requiredBackroomsLevel: 4 },
    { id: 'craft_reality_anchor', name: 'Criar: Ancorador de Realidade', inputs: { 'dark_matter': 5, 'magnetic_coil': 50 }, outputs: { 'reality_anchor': 1 }, time: 3600, machineType: 'assembler', powerDraw: 500, requiredBackroomsLevel: 8 },
    
    // ── Liminal & Quantum Cross Unlocks (Limiar Integration) ──────────────
    { id: 'craft_eff_mod_3', name: 'Montar: Módulo de Eficiência III', inputs: { 'advanced_circuit': 5, 'processing_unit': 2, 'efficiency_module_1': 2 }, outputs: { 'efficiency_module_3': 1 }, time: 20, machineType: 'assembler', powerDraw: 100, requiredBackroomsLevel: 18 },
    { id: 'craft_liminal_beacon', name: 'Montar: Baliza Liminar', inputs: { 'processing_unit': 5, 'steel_plate': 10, 'liminal_scrap': 5 }, outputs: { 'liminal_beacon': 1 }, time: 20, machineType: 'assembler', powerDraw: 150, requiredBackroomsLevel: 28 },
    { id: 'craft_quantum_inserter', name: 'Montar: Inseridor Quântico', inputs: { 'fast_inserter': 1, 'processing_unit': 1, 'liminal_scrap': 2 }, outputs: { 'quantum_inserter': 1 }, time: 5, machineType: 'assembler', powerDraw: 80, requiredBackroomsLevel: 35 },
    { id: 'craft_space_matter_belt', name: 'Montar: Esteira de Matéria Espacial', inputs: { 'transport_belt': 2, 'processing_unit': 1, 'liminal_scrap': 2 }, outputs: { 'space_matter_belt': 2 }, time: 5, machineType: 'assembler', powerDraw: 80, requiredBackroomsLevel: 35 },
    { id: 'craft_science_dimensional', name: 'Ciência: Dimensional (Liminar)', inputs: { 'almond_water': 1, 'processing_unit': 2, 'dark_matter': 1 }, outputs: { 'science_dimensional': 2 }, time: 25, machineType: 'assembler', powerDraw: 150, requiredBackroomsLevel: 50 },
    { id: 'gen_antimatter', name: 'Geração de Antimatéria', inputs: { 'dark_matter': 1, 'uranium_fuel_cell': 1 }, outputs: {}, time: 120, machineType: 'generator', powerDraw: -5000, requiredBackroomsLevel: 72 },

    // ── Global Industry Synergy Recipes ─────────────────────────────────────
    { id: 'craft_portal_stabilizer', name: 'Criar: Estabilizador de Portal', inputs: { 'reinforced_alloy': 10, 'dark_matter': 3, 'anomalous_microchip': 5 }, outputs: { 'portal_stabilizer': 1 }, time: 1200, machineType: 'assembler', powerDraw: 400, requiredBackroomsLevel: 4 },
    { id: 'craft_automated_temple', name: 'Criar: Templo Automatizado', inputs: { 'basic_circuit': 20, 'magnetic_coil': 10, 'steel_plate': 15 }, outputs: { 'automated_temple': 1 }, time: 900, machineType: 'assembler', powerDraw: 300, requiredBackroomsLevel: 1 },
    { id: 'craft_plasma_catalyst', name: 'Criar: Catalisador de Plasma', inputs: { 'anomalous_microchip': 8, 'dark_matter': 2, 'copper_wire': 50 }, outputs: { 'plasma_catalyst': 1 }, time: 1500, machineType: 'assembler', powerDraw: 450, requiredBackroomsLevel: 8 },
    { id: 'craft_adrenaline_shot', name: 'Criar: Injeção de Adrenalina', inputs: { 'iron_ingot': 3, 'copper_wire': 5, 'coal': 2 }, outputs: { 'adrenaline_shot': 1 }, time: 60, machineType: 'assembler', powerDraw: 50 },
    { id: 'craft_mapping_drones', name: 'Criar: Drones de Mapeamento', inputs: { 'basic_circuit': 10, 'iron_ingot': 20 }, outputs: { 'Mapping_Drones': 1 }, time: 60, machineType: 'assembler', powerDraw: 100 },
    { id: 'craft_holographic_alloys', name: 'Criar: Ligas Holográficas', inputs: { 'reinforced_alloy': 5, 'dark_matter': 1 }, outputs: { 'Holographic_Alloys': 1 }, time: 120, machineType: 'assembler', powerDraw: 150 },
    { id: 'craft_field_shield_generators', name: 'Criar: Escudos de Cerco', inputs: { 'steel_plate': 10, 'magnetic_coil': 5 }, outputs: { 'Field_Shield_Generators': 1 }, time: 90, machineType: 'assembler', powerDraw: 120 },
    { id: 'craft_hydraulic_matter_injectors', name: 'Criar: Injetores Estabilizadores', inputs: { 'basic_circuit': 5, 'copper_wire': 15 }, outputs: { 'Hydraulic_Matter_Injectors': 1 }, time: 60, machineType: 'assembler', powerDraw: 80 }
];

export const FACTORIO_TECHS: TechNode[] = [
    {
        id: 'tech_automation_1',
        name: 'Automação I',
        description: 'Bancadas em série: engrenagens, fios e circuitos saem mais rápido.',
        emoji: '⚙️',
        tier: 1,
        cost: { 'science_red': 10 },
        pointsRequired: 10,
        prerequisites: [],
        boostedRecipes: ['craft_gear', 'craft_wire', 'craft_circuit']
    },
    {
        id: 'tech_logistics_1',
        name: 'Logística I',
        description: 'Esteiras e inseridores montados em linha contínua.',
        emoji: '🟡',
        tier: 1,
        cost: { 'science_red': 20 },
        pointsRequired: 20,
        prerequisites: ['tech_automation_1'],
        boostedRecipes: ['craft_belt', 'craft_inserter', 'craft_science_green']
    },
    {
        id: 'tech_steel_processing',
        name: 'Processamento de Aço',
        description: 'Fornos mais quentes para fundir aço em menos tempo.',
        emoji: '💳',
        tier: 2,
        cost: { 'science_red': 40 },
        pointsRequired: 40,
        prerequisites: ['tech_automation_1'],
        boostedRecipes: ['smelt_steel']
    },
    {
        id: 'tech_automation_2',
        name: 'Automação II',
        description: 'Gabaritos de precisão para motores e inseridores rápidos.',
        emoji: '🏭',
        tier: 2,
        cost: { 'science_red': 50, 'science_green': 50 },
        pointsRequired: 50,
        prerequisites: ['tech_logistics_1', 'tech_steel_processing'],
        boostedRecipes: ['craft_engine', 'craft_fast_inserter']
    },
    {
        id: 'tech_military_science',
        name: 'Ciência Militar',
        description: 'Oficina de guerra: ciência militar e catapultas em série.',
        emoji: '🔘',
        tier: 2,
        cost: { 'science_red': 50, 'science_green': 50 },
        pointsRequired: 50,
        prerequisites: ['tech_steel_processing'],
        boostedRecipes: ['craft_science_gray', 'craft_catapult']
    },
    {
        id: 'tech_oil_processing',
        name: 'Petroquímica & Refino',
        description: 'Poços e torres de destilação melhor regulados.',
        emoji: '🛢️',
        tier: 3,
        cost: { 'science_red': 100, 'science_green': 100 },
        pointsRequired: 100,
        prerequisites: ['tech_automation_2'],
        boostedRecipes: ['pump_oil', 'refine_basic_oil', 'craft_plastic', 'craft_sulfur', 'craft_sulfuric_acid']
    },
    {
        id: 'tech_advanced_electronics',
        name: 'Eletrônica Avançada',
        description: 'Solda automática de circuitos vermelhos.',
        emoji: '🟥',
        tier: 3,
        cost: { 'science_red': 100, 'science_green': 100 },
        pointsRequired: 100,
        prerequisites: ['tech_oil_processing'],
        boostedRecipes: ['craft_advanced_circuit']
    },
    {
        id: 'tech_chemical_science',
        name: 'Ciência Química',
        description: 'Reações mais limpas para ciência azul, baterias e motores elétricos.',
        emoji: '🔵',
        tier: 3,
        cost: { 'science_red': 150, 'science_green': 150 },
        pointsRequired: 150,
        prerequisites: ['tech_advanced_electronics'],
        boostedRecipes: ['craft_science_blue', 'craft_battery', 'craft_electric_engine']
    },
    {
        id: 'tech_solar_energy',
        name: 'Energia Solar',
        description: 'Células fotovoltaicas que geram mais energia.',
        emoji: '☀️',
        tier: 3,
        cost: { 'science_red': 100, 'science_green': 100 },
        pointsRequired: 100,
        prerequisites: ['tech_advanced_electronics'],
        boostedRecipes: ['gen_solar']
    },
    {
        id: 'tech_modules',
        name: 'Módulos Industriais',
        description: 'Linha dedicada aos módulos de velocidade, produtividade e eficiência.',
        emoji: '⚡',
        tier: 4,
        cost: { 'science_red': 200, 'science_green': 200, 'science_blue': 200 },
        pointsRequired: 200,
        prerequisites: ['tech_chemical_science'],
        boostedRecipes: ['craft_speed_mod', 'craft_prod_mod', 'craft_eff_mod']
    },
    {
        id: 'tech_processing_units',
        name: 'Unidades de Processamento',
        description: 'Litografia fina para circuitos azuis.',
        emoji: '🟦',
        tier: 4,
        cost: { 'science_red': 250, 'science_green': 250, 'science_blue': 250 },
        pointsRequired: 250,
        prerequisites: ['tech_modules'],
        boostedRecipes: ['craft_processing_unit']
    },
    {
        id: 'tech_production_science',
        name: 'Ciência de Produção',
        description: 'Organização de fábrica para a ciência roxa.',
        emoji: '🟣',
        tier: 4,
        cost: { 'science_red': 300, 'science_green': 300, 'science_blue': 300 },
        pointsRequired: 300,
        prerequisites: ['tech_processing_units'],
        boostedRecipes: ['craft_science_purple']
    },
    {
        id: 'tech_nuclear_power',
        name: 'Energia Nuclear & Fissão',
        description: 'Enriquecimento mais eficiente e reatores que geram mais energia.',
        emoji: '☢️',
        tier: 5,
        cost: { 'science_red': 400, 'science_green': 400, 'science_blue': 400, 'science_purple': 400 },
        pointsRequired: 400,
        prerequisites: ['tech_production_science'],
        boostedRecipes: ['mine_uranium', 'process_uranium', 'craft_fuel_cell', 'gen_nuclear']
    },
    {
        id: 'tech_utility_science',
        name: 'Ciência Utilitária & Aeroespacial',
        description: 'Ligas leves e ciência amarela em menos tempo.',
        emoji: '🟡',
        tier: 5,
        cost: { 'science_red': 400, 'science_green': 400, 'science_blue': 400, 'science_purple': 400 },
        pointsRequired: 400,
        prerequisites: ['tech_production_science'],
        boostedRecipes: ['craft_science_yellow', 'craft_low_density', 'craft_rocket_fuel', 'craft_rocket_control']
    },
    {
        id: 'tech_rocket_silo',
        name: 'Linha de Montagem Espacial',
        description: 'Peças do foguete e satélite montados em linha.',
        emoji: '🚀',
        tier: 6,
        cost: { 'science_red': 1000, 'science_green': 1000, 'science_blue': 1000, 'science_purple': 1000, 'science_yellow': 1000 },
        pointsRequired: 1000,
        prerequisites: ['tech_nuclear_power', 'tech_utility_science'],
        boostedRecipes: ['craft_low_density', 'craft_rocket_fuel', 'craft_rocket_control', 'craft_satellite']
    },
    {
        id: 'tech_space_productivity',
        name: 'Produtividade Espacial Infinita',
        description: 'Pesquisa repetível: os dados dos foguetes fazem a fábrica inteira render mais. Cada nível custa 500 pontos a mais.',
        emoji: '⚪',
        tier: 7,
        cost: { 'science_white': 500 },
        pointsRequired: 500,
        prerequisites: ['tech_rocket_silo'],
        boostedRecipes: [],
        bonusDescription: '+2% de produtos grátis em toda a fábrica por nível'
    }
];

/** Quanto cada pesquisa de laboratório concluída acelera as receitas dela. */
export const RESEARCH_SPEED_BONUS = 0.20;

export const getResearchBoost = (recipeId: string, unlockedTechs: readonly string[]): number =>
    RESEARCH_SPEED_BONUS * FACTORIO_TECHS.filter(t => unlockedTechs.includes(t.id) && t.boostedRecipes.includes(recipeId)).length;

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
    productivity_module_1: { productivity: 0.04, speed: -0.10 },
    efficiency_module_1: { power: -0.30 },
    efficiency_module_3: { power: -0.50 },
    quantum_inserter: { speed: 0.30 },
    space_matter_belt: { speed: 0.25 },
    liminal_beacon: { speed: 0.20 }
};

export const BEACON_LINES = 4;
export const BEACON_SPEED_BONUS = 0.20;
export const BEACON_POWER_MW = 120;
/** Nem velocidade nem consumo caem abaixo disso, por mais módulos que haja */
const MIN_EFFECT = 0.2;

const machineTypeOf = (node: MachineNode): MachineType | undefined => MACHINES.find(m => m.id === node.machineId)?.type;
export const isBeacon = (node: MachineNode): boolean => machineTypeOf(node) === 'beacon';

/** Linhas de produção e laboratórios; gerador e silo não ganham com a Baliza. */
export const canReceiveBeacon = (node: MachineNode): boolean => {
    const type = machineTypeOf(node);
    return type !== undefined && !['beacon', 'generator', 'silo'].includes(type);
};

const getBeaconTargets = (beacon: MachineNode): string[] => (beacon.targets ?? []).slice(0, beacon.count * BEACON_LINES);

/** Linhas ao alcance de alguma Baliza. Duas Balizas na mesma linha não somam. */
export const getBoostedLines = (nodes: readonly MachineNode[]): Set<string> => {
    const reached = new Set(nodes.filter(isBeacon).flatMap(getBeaconTargets));
    return new Set(nodes.filter(n => reached.has(n.id) && canReceiveBeacon(n)).map(n => n.id));
};

export const getModuleCapacity = (node: MachineNode): number =>
    (MACHINES.find(m => m.id === node.machineId)?.moduleSlots ?? 0) * node.count;

export interface LineEffects {
    /** Multiplicadores: 1 é o normal */
    speed: number;
    power: number;
    /** Fração de produtos grátis */
    productivity: number;
}

/** Cada peça vale para uma máquina, então o efeito se dilui pelas máquinas da linha. */
export function getLineEffects(node: MachineNode, boosted: boolean): LineEffects {
    const total = (key: keyof ModuleEffect) =>
        (node.modules ?? []).reduce((sum, id) => sum + (INDUSTRY_MODULES[id]?.[key] ?? 0), 0) / Math.max(1, node.count);
    return {
        speed: Math.max(MIN_EFFECT, 1 + total('speed') + (boosted ? BEACON_SPEED_BONUS : 0)),
        power: Math.max(MIN_EFFECT, 1 + total('power')),
        productivity: total('productivity')
    };
}

/** As primeiras máquinas de cada tipo saem pelo preço de tabela. */
export const FLAT_PRICE_MACHINES = 5;
const PRICE_GROWTH = 1.05;

export const countMachines = (nodes: readonly MachineNode[], machineId: string): number =>
    nodes.reduce((sum, n) => sum + (n.machineId === machineId ? n.count : 0), 0);

/** Preço da próxima máquina: além das primeiras, cada igual custa 5% mais que a anterior. */
export const getMachinePrice = (machine: MachineInfo, owned: number): number =>
    Math.round((machine.cost.gold ?? 0) * PRICE_GROWTH ** Math.max(0, owned + 1 - FLAT_PRICE_MACHINES));

/** Pacotes de ciência que um laboratório consome por segundo. */
const LAB_PACKS_PER_SECOND = 0.2;
const LAB_POWER_MW = 60;
export const LAB_ID = 'research_lab';
const PRIORITY_ORDER: LinePriority[] = ['high', 'normal', 'low'];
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
    inventory: Record<string, number>, deltaSeconds: number, costReduction: number, effects: LineEffects, researchBoost: number
): LineJob {
    const baseDraw = getPowerDraw(recipe, machine) * node.count;
    // Gerador melhorado rende mais com o mesmo combustível; as outras linhas andam mais rápido
    const power = baseDraw > 0 ? baseDraw * effects.power : baseDraw * (1 + researchBoost);
    const speed = effects.speed + (baseDraw < 0 ? 0 : researchBoost);

    const inputs = Object.entries(recipe.inputs).map(([itemId, amount]): [string, number] => {
        if (costReduction > 0 && (recipe.id === 'craft_catapult' || recipe.id === 'craft_plasma_cannon')) {
            return [itemId, Math.max(1, Math.floor(amount * (1 - costReduction)))];
        }
        if (recipe.id === 'craft_reinforced_alloy' && itemId === 'iron_ore' && (inventory['scrap_press'] || 0) >= 1) {
            return [itemId, Math.max(1, Math.floor(amount * 0.5))];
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
 * Reparte o estoque entre as linhas do grupo, na proporção do que cada uma pede. O que sobra
 * de quem travou por outro item volta para as demais, por isso as rodadas.
 */
function shareStock(jobs: LineJob[], stock: Record<string, number>): void {
    for (let round = 0; round < 8; round++) {
        const open = jobs.filter(j => j.supply < 1 - EPSILON && j.inputs.every(([id]) => (stock[id] || 0) > EPSILON));
        if (open.length === 0) break;

        const demand: Record<string, number> = {};
        open.forEach(j => j.inputs.forEach(([id, amount]) => {
            demand[id] = (demand[id] || 0) + amount * j.cycles * (1 - j.supply);
        }));
        const gains = open.map(j => (1 - j.supply) * j.inputs.reduce(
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
    /** Pesquisas de laboratório concluídas */
    unlockedTechs: readonly string[] = []
): IndustrySimulationResult {
    const newInventory = { ...inventory };
    const flowPerSecond = new Map<string, number>();
    const lineStatus: Record<string, LineStatus> = {};
    const addItem = (itemId: string, amount: number) => {
        newInventory[itemId] = Math.max(0, (newInventory[itemId] || 0) + amount);
        flowPerSecond.set(itemId, (flowPerSecond.get(itemId) || 0) + amount / deltaSeconds);
    };

    const boosted = getBoostedLines(nodes);
    const effectsOf = (node: MachineNode) => {
        const effects = getLineEffects(node, boosted.has(node.id));
        return { ...effects, productivity: effects.productivity + globalProductivity };
    };

    const jobs: LineJob[] = [];
    nodes.forEach(node => {
        const machine = MACHINES.find(m => m.id === node.machineId);
        if (!machine || machine.type === 'lab' || machine.type === 'beacon') return;
        const recipe = RECIPES.find(r => r.id === node.recipeId);
        if (recipe && node.count > 0) jobs.push(createLineJob(node, recipe, machine, inventory, deltaSeconds, costReduction, effectsOf(node), getResearchBoost(recipe.id, unlockedTechs)));
        else lineStatus[node.id] = { rate: 0, reason: 'stopped' };
    });

    // 1. Material: o combustível dos geradores sai antes; depois, por prioridade
    const stock = { ...inventory };
    shareStock(jobs.filter(j => j.power < 0), stock);
    PRIORITY_ORDER.forEach(priority => shareStock(
        jobs.filter(j => j.power >= 0 && (j.node.priority ?? 'normal') === priority), stock
    ));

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

    // 2. Energia: cada linha puxa só na medida em que tem material para trabalhar
    let powerGenerated = 0;
    let powerConsumed = labs.reduce((sum, lab) => sum + LAB_POWER_MW * lab.node.count * lab.effects.power * labSupply, 0);
    jobs.forEach(j => {
        if (j.power < 0) powerGenerated -= j.power * j.supply;
        else powerConsumed += j.power * j.supply;
    });
    const working = new Set([
        ...jobs.filter(j => j.supply > 0).map(j => j.node.id),
        ...(labSupply > 0 ? labs.map(lab => lab.node.id) : [])
    ]);
    nodes.filter(isBeacon).forEach(node => {
        const active = getBeaconTargets(node).some(id => working.has(id));
        if (active) powerConsumed += BEACON_POWER_MW * node.count;
        lineStatus[node.id] = active ? { rate: 1, reason: 'full' } : { rate: 0, reason: 'stopped' };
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
        const machine = MACHINES.find(m => m.id === j.node.machineId)!;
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
