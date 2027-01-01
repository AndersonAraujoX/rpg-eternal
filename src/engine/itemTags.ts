/** Etiqueta curta de cada item da fábrica, no estilo de painel técnico. */
const ITEM_TAGS: Record<string, string> = {
    iron_ore: 'Fe-M', copper_ore: 'Cu-M', coal: 'C', stone: 'PED', crude_oil: 'OLEO', uranium_ore: 'U-M',
    iron_ingot: 'Fe', copper_ingot: 'Cu', steel_plate: 'AÇO',
    copper_wire: 'FIO', iron_gear: 'ENG', basic_circuit: 'CIR-1', advanced_circuit: 'CIR-2', processing_unit: 'CIR-3',
    engine_unit: 'MOT-C', electric_engine: 'MOT-E',
    petroleum_gas: 'GAS', plastic_bar: 'PLA', sulfur: 'S', sulfuric_acid: 'H2SO4', battery: 'BAT',
    uranium_235: 'U-235', uranium_238: 'U-238', uranium_fuel_cell: 'CEL-U',
    low_density_structure: 'EST-L', rocket_fuel: 'COMB', rocket_control_unit: 'CTRL', satellite: 'SAT',
    speed_module_1: 'MOD-V', productivity_module_1: 'MOD-P',
    science_red: 'C-VAP', science_blue: 'C-LIM', science_yellow: 'C-NUC', science_white: 'C-COS',
    overcharged_ammo: 'MUN', magnetic_coil: 'BOB', adrenaline_shot: 'ADR', Field_Shield_Generators: 'ESC'
};

/** Item sem etiqueta própria usa o começo do nome. */
export const getItemTag = (itemId: string, name = itemId): string => ITEM_TAGS[itemId] ?? name.slice(0, 4).toUpperCase();

export const TAGGED_ITEMS: readonly string[] = Object.keys(ITEM_TAGS);
