import type { ClassTalent, Stats } from '../engine/types';

type TalentBonus = Partial<Pick<Stats, 'attack' | 'magic' | 'maxHp' | 'defense'>>;

const BONUS_LABELS: Record<keyof TalentBonus, string> = {
    attack: 'Ataque', magic: 'Magia', maxHp: 'Vida Máxima', defense: 'Defesa'
};

/** O efeito escrito sai do próprio bônus, para o texto nunca prometer outra coisa. */
const talent = (id: string, name: string, flavor: string, bonus: TalentBonus, pointsCost = 1, specialEffect?: string): ClassTalent => ({
    id,
    name,
    description: `${flavor}: ${(Object.entries(bonus) as [keyof TalentBonus, number][])
        .map(([stat, value]) => `+${Math.round(value * 100)}% de ${BONUS_LABELS[stat]}`).join(' e ')}.`,
    unlocked: false,
    pointsCost,
    bonus,
    ...(specialEffect ? { specialEffect } : {})
});

/**
 * Talentos por classe original; o herói evoluído usa os mesmos.
 * Assassin não aparece aqui: é a evolução do Rogue e divide a Maestria com ele.
 * No chefe, Ataque dá dano a todos e Magia só às classes mágicas (`getDamageStat`). Os demais contam no Poder da equipe.
 */
export const CLASS_TALENTS: Record<string, ClassTalent[]> = {
    Warrior: [
        talent('war_counter', 'Contra-Ataque', 'Devolve cada golpe', { attack: 0.1 }, 1, 'counter_attack'),
        talent('war_hp', 'Vigor do Veterano', 'Cicatrizes que endurecem', { maxHp: 0.2 }),
        talent('war_master', 'Senhor da Guerra', 'Lidera da linha de frente', { attack: 0.15, defense: 0.15 }, 3)
    ],
    Mage: [
        talent('mag_echo', 'Eco de Mana', 'Feitiços ecoam', { magic: 0.15 }, 1, 'mana_echo'),
        talent('mag_power', 'Poder Arcano', 'Arcano em estado puro', { magic: 0.25 }),
        talent('mag_master', 'Lâmina de Mana', 'Canaliza magia em cada golpe', { magic: 0.2, maxHp: 0.15 }, 3)
    ],
    Healer: [
        talent('hea_staff', 'Cajado Consagrado', 'A luz também fere', { magic: 0.1 }),
        talent('hea_grace', 'Graça Vital', 'Bênção que fortalece o corpo', { maxHp: 0.2 }),
        talent('hea_master', 'Milagre em Batalha', 'Cura e castiga no mesmo gesto', { magic: 0.15, maxHp: 0.15 }, 3)
    ],
    Rogue: [
        talent('rog_edge', 'Lâmina Envenenada', 'Um corte basta', { attack: 0.15 }),
        talent('rog_slip', 'Passo de Sombra', 'Difícil de acertar', { defense: 0.15 }),
        talent('rog_master', 'Golpe de Misericórdia', 'Mira só onde dói', { attack: 0.25 }, 3)
    ],
    Paladin: [
        talent('pal_oath', 'Juramento de Aço', 'O escudo não recua', { defense: 0.2 }),
        talent('pal_smite', 'Golpe Sagrado', 'Fé no peso do martelo', { attack: 0.1 }),
        talent('pal_master', 'Bastião da Fé', 'Muralha que também avança', { attack: 0.1, defense: 0.2 }, 3)
    ],
    Warlock: [
        talent('wlk_pact', 'Pacto Sombrio', 'Poder emprestado, preço adiado', { magic: 0.2 }),
        talent('wlk_claw', 'Garra do Abismo', 'O patrono bate por ele', { magic: 0.1 }),
        talent('wlk_master', 'Dívida Cobrada', 'O pacto rende juros', { magic: 0.2, maxHp: 0.1 }, 3)
    ],
    Dragoon: [
        talent('dra_leap', 'Salto do Dragão', 'Desce com o peso do céu', { attack: 0.15 }),
        talent('dra_scale', 'Escamas', 'Pele de dragão jovem', { defense: 0.15 }),
        talent('dra_master', 'Coração Dracônico', 'Sangue antigo nas veias', { attack: 0.2, maxHp: 0.15 }, 3)
    ],
    Sage: [
        talent('sag_study', 'Sabedoria Antiga', 'Livros que ninguém mais lê', { magic: 0.2 }),
        talent('sag_insight', 'Ponto Fraco', 'Estuda antes de bater', { magic: 0.1 }),
        talent('sag_master', 'Iluminação', 'Vê o fim da luta no começo', { magic: 0.15, maxHp: 0.2 }, 3)
    ],
    Necromancer: [
        talent('nec_army', 'Servos Inquietos', 'Os mortos lutam junto', { magic: 0.15 }),
        talent('nec_veil', 'Véu da Morte', 'Metade já está do outro lado', { maxHp: 0.15 }),
        talent('nec_master', 'Senhor dos Ossos', 'Nada descansa por perto', { magic: 0.2, maxHp: 0.15 }, 3)
    ],
    Miner: [
        talent('min_pick', 'Picareta Afiada', 'Racha pedra e armadura', { attack: 0.15 }),
        talent('min_lungs', 'Pulmão de Mina', 'Aguenta o que os outros não aguentam', { maxHp: 0.15 }),
        talent('min_master', 'Veio Profundo', 'Corpo moldado pela rocha', { attack: 0.15, defense: 0.15 }, 3)
    ],
    Bard: [
        talent('bar_march', 'Marcha de Guerra', 'O ritmo guia a lâmina', { magic: 0.1 }),
        talent('bar_ballad', 'Balada Arcana', 'Versos com poder de verdade', { magic: 0.15 }),
        talent('bar_master', 'Obra-Prima', 'A canção que todos lembram', { magic: 0.15, maxHp: 0.15 }, 3)
    ],
    Monk: [
        talent('mon_fist', 'Punho Vazio', 'Força sem esforço', { attack: 0.15 }),
        talent('mon_calm', 'Corpo de Ferro', 'Respira e endurece', { defense: 0.15 }),
        talent('mon_master', 'Harmonia', 'Golpe e guarda são um só', { attack: 0.15, defense: 0.15 }, 3)
    ],
    Ranger: [
        talent('ran_eye', 'Olho de Falcão', 'Flecha que não erra', { attack: 0.15 }),
        talent('ran_wild', 'Vida ao Relento', 'Curtido por sol e chuva', { maxHp: 0.15 }),
        talent('ran_master', 'Caçada Final', 'A presa já está marcada', { attack: 0.25 }, 3)
    ],
    Druid: [
        talent('dru_claw', 'Garras da Mata', 'Ataca na forma de fera', { magic: 0.1 }),
        talent('dru_bark', 'Casca de Carvalho', 'A pele vira madeira', { defense: 0.2 }),
        talent('dru_master', 'Fúria da Floresta', 'A mata inteira responde', { magic: 0.15, maxHp: 0.15 }, 3)
    ],
    Berserker: [
        talent('ber_rage', 'Fúria Cega', 'Bate primeiro, pensa depois', { attack: 0.2 }),
        talent('ber_blood', 'Sangue Quente', 'Dor é só combustível', { maxHp: 0.1 }),
        talent('ber_master', 'Frenesi', 'Não para enquanto houver alvo', { attack: 0.3 }, 3)
    ],
    Sorcerer: [
        talent('sor_blood', 'Sangue Mágico', 'Nasceu com o dom', { magic: 0.2 }),
        talent('sor_bolt', 'Descarga', 'Solta tudo num golpe', { magic: 0.1 }),
        talent('sor_master', 'Tempestade Arcana', 'Poder que mal se controla', { magic: 0.2, maxHp: 0.15 }, 3)
    ],
    Templar: [
        talent('tem_vow', 'Voto de Proteção', 'Ninguém passa por ele', { defense: 0.15 }),
        talent('tem_sword', 'Espada da Ordem', 'Treino de uma vida inteira', { attack: 0.1 }),
        talent('tem_master', 'Cruzada', 'A ordem inteira marcha junto', { attack: 0.15, maxHp: 0.2 }, 3)
    ],
    Engineer: [
        talent('eng_tool', 'Arma Calibrada', 'Ajuste de um milímetro', { attack: 0.15 }),
        talent('eng_plate', 'Blindagem', 'Placas feitas sob medida', { defense: 0.15 }),
        talent('eng_master', 'Protótipo Final', 'Este não explode', { attack: 0.15, defense: 0.2 }, 3)
    ],
    Alchemist: [
        talent('alc_acid', 'Frasco Ácido', 'Corrói qualquer couraça', { magic: 0.1 }),
        talent('alc_tonic', 'Tônico Forte', 'Gosto ruim, efeito ótimo', { maxHp: 0.15 }),
        talent('alc_master', 'Pedra Filosofal', 'Transforma suor em poder', { magic: 0.15, maxHp: 0.2 }, 3)
    ],
    Illusionist: [
        talent('ill_twin', 'Duplo Ilusório', 'Dois atacam, um é real', { magic: 0.1 }),
        talent('ill_mind', 'Mente Labirinto', 'Ninguém sai igual', { magic: 0.15 }),
        talent('ill_master', 'Realidade Partida', 'A mentira também corta', { magic: 0.2, maxHp: 0.1 }, 3)
    ],
    Samurai: [
        talent('sam_draw', 'Saque Rápido', 'A luta acaba na bainha', { attack: 0.15 }),
        talent('sam_honor', 'Honra', 'Nunca dá as costas', { defense: 0.1 }),
        talent('sam_master', 'Mil Cortes', 'Todos no mesmo instante', { attack: 0.25 }, 3)
    ],
    Viking: [
        talent('vik_axe', 'Machado Pesado', 'Peso resolve', { attack: 0.15 }),
        talent('vik_mead', 'Hidromel', 'Uma caneca antes da luta', { maxHp: 0.15 }),
        talent('vik_master', 'Valhala Espera', 'Luta como se fosse a última', { attack: 0.2, maxHp: 0.15 }, 3)
    ],
    Ninja: [
        talent('nin_star', 'Chuva de Shuriken', 'Muitas e invisíveis', { attack: 0.15 }),
        talent('nin_smoke', 'Bomba de Fumaça', 'Já não está mais lá', { defense: 0.15 }),
        talent('nin_master', 'Arte Proibida', 'Técnica que não se ensina', { attack: 0.25 }, 3)
    ],
    Pirate: [
        talent('pir_shot', 'Tiro à Queima-Roupa', 'Pistola no cinto, sempre', { attack: 0.15 }),
        talent('pir_salt', 'Pele Salgada', 'O mar já tentou', { maxHp: 0.15 }),
        talent('pir_master', 'Capitão', 'A tripulação segue sem perguntar', { attack: 0.2, defense: 0.1 }, 3)
    ],
    Fisherman: [
        talent('fis_harpoon', 'Arpão', 'Serve para peixe grande', { attack: 0.15 }),
        talent('fis_calm', 'Paciência', 'Sabe esperar a onda', { maxHp: 0.15 }),
        talent('fis_master', 'Fisgada Lendária', 'A maior história do cais é verdade', { attack: 0.15, maxHp: 0.2 }, 3)
    ],
    Blacksmith: [
        talent('bla_hammer', 'Martelo de Forja', 'Bate no ferro e no inimigo', { attack: 0.1 }),
        talent('bla_armor', 'Armadura Própria', 'A melhor ele guardou', { defense: 0.2 }),
        talent('bla_master', 'Aço Vivo', 'Forja e guerreiro viram um só', { attack: 0.15, defense: 0.15 }, 3)
    ]
};

export const MASTERY_LEVEL_XP = (level: number) => Math.floor(100 * Math.pow(1.5, level - 1));
