import {
    getLaplaceStage,
    isLaplaceUnlocked,
    type LaplaceMood,
    type LaplaceStage,
} from './megLaplace';

export type LaplaceIndustryActionTarget =
    | 'factory'
    | 'orders'
    | 'research'
    | 'scp_site'
    | 'open_power';

export type LaplaceIndustrySeverity = 'critical' | 'warning' | 'positive' | 'info';

export interface LaplaceIndustrySnapshot {
    backroomsFloor: number;
    powerEfficiency: number;
    powerConsumed: number;
    nodesCount: number;
    slowLines: number;
    readyOrders: number;
    /** O que falta para a próxima era: nada, a planta da M.E.G. ou itens no estoque prontos para entregar */
    eraStep: 'advance' | 'deliver' | 'blueprint' | null;
    nextEraTitle: string | null;
    rocketPartsBuilt: number;
    rocketsLaunched: number;
    era: number;
    hasActiveBreach: boolean;
    lineIndex?: number;
}

export interface LaplaceIndustryAdvice {
    stage: LaplaceStage;
    mood: LaplaceMood;
    severity: LaplaceIndustrySeverity;
    headline: string;
    message: string;
    actionLabel?: string;
    actionTarget?: LaplaceIndustryActionTarget;
}

const STEADY_LINES: readonly string[] = [
    'As correias e geradores estão em equilíbrio. Cada engrenagem afinada aqui sustenta a expedição no Limiar.',
    'Recalculei a curva de rendimento: enquanto a energia ficar em 100%, suas linhas mantêm cadência máxima.',
    'Mantenha a Pesquisa ativa e entregue encomendas sempre que puder — ciência e logística vencem força bruta.',
    'Do giz nas paredes de pedra até este complexo industrial... é bom ver nossas equações virando aço.',
];

const safeNumber = (value: unknown, fallback = 0): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : fallback;

export const getLaplaceIndustryAdvice = (
    snapshot: LaplaceIndustrySnapshot | null | undefined
): LaplaceIndustryAdvice | null => {
    if (!snapshot) return null;

    const floor = safeNumber(snapshot.backroomsFloor, 0);
    if (!isLaplaceUnlocked(floor)) {
        return null;
    }

    const stage = getLaplaceStage(floor);
    const powerEfficiency = Math.max(0, Math.min(1, safeNumber(snapshot.powerEfficiency, 1)));
    const powerConsumed = Math.max(0, safeNumber(snapshot.powerConsumed, 0));
    const nodesCount = Math.max(0, Math.floor(safeNumber(snapshot.nodesCount, 0)));
    const slowLines = Math.max(0, Math.floor(safeNumber(snapshot.slowLines, 0)));
    const readyOrders = Math.max(0, Math.floor(safeNumber(snapshot.readyOrders, 0)));
    const rocketPartsBuilt = Math.max(0, Math.floor(safeNumber(snapshot.rocketPartsBuilt, 0)));
    const rocketsLaunched = Math.max(0, Math.floor(safeNumber(snapshot.rocketsLaunched, 0)));
    const era = Math.max(0, Math.floor(safeNumber(snapshot.era, 0)));
    const lineIndex = Math.abs(Math.floor(safeNumber(snapshot.lineIndex, 0)));

    if (snapshot.hasActiveBreach) {
        return {
            stage,
            mood: 'serious',
            severity: 'critical',
            headline: 'Brecha de Contenção no Sítio-19',
            message: 'Alerta vermelho no subsolo! Contenha a anomalia antes que a instabilidade derrube a produção do complexo.',
            actionLabel: 'Ir ao Sítio-19',
            actionTarget: 'scp_site',
        };
    }

    if (powerConsumed > 0 && powerEfficiency < 0.9) {
        const pct = Math.round(powerEfficiency * 100);
        return {
            stage,
            mood: 'serious',
            severity: 'warning',
            headline: `Rede Elétrica em ${pct}%`,
            message: 'A demanda superou a geração e todas as máquinas perderam ritmo. Adicione geradores para restaurar 100% de eficiência.',
            actionLabel: 'Abrir Geradores',
            actionTarget: 'open_power',
        };
    }

    if (slowLines > 0) {
        const label = slowLines === 1 ? '1 linha travada' : `${slowLines} linhas travadas`;
        return {
            stage,
            mood: 'serious',
            severity: 'warning',
            headline: `Gargalo Detectado (${label})`,
            message: 'Há linhas esperando insumos ou energia. Expanda os extratores anteriores para destravar a cadeia.',
            actionLabel: 'Ver Fábrica',
            actionTarget: 'factory',
        };
    }

    if (rocketPartsBuilt >= 100) {
        return {
            stage,
            mood: 'happy',
            severity: 'positive',
            headline: 'Foguete Pronto para Lançamento',
            message: 'Todos os cálculos orbitais fecharam! Dispare o foguete para receber Ciência Cósmica, Luz Estelar e combustível, e deixar a Frota e a fábrica mais fortes.',
            actionLabel: 'Lançar Foguete',
            actionTarget: 'research',
        };
    }

    if (readyOrders > 0) {
        const label = readyOrders === 1 ? '1 encomenda pronta' : `${readyOrders} encomendas prontas`;
        return {
            stage,
            mood: 'happy',
            severity: 'positive',
            headline: `Entrega Disponível (${label})`,
            message: 'O estoque já cobre o pedido em aberto. Faça a entrega para converter produção em recompensas imediatas.',
            actionLabel: 'Ver Encomendas',
            actionTarget: 'orders',
        };
    }

    if (snapshot.eraStep === 'advance') {
        return {
            stage,
            mood: 'happy',
            severity: 'positive',
            headline: `${snapshot.nextEraTitle} Pronta`,
            message: 'A cota está completa e a planta está na mesa. Avance de era para abrir as máquinas novas e acelerar as antigas.',
            actionLabel: 'Ver Projeto',
            actionTarget: 'factory',
        };
    }

    if (snapshot.eraStep === 'deliver') {
        return {
            stage,
            mood: 'surprised',
            severity: 'info',
            headline: 'Cota de Era Pronta para Entrega',
            message: 'O estoque já completa a cota da próxima era. Entregue os itens ao projeto.',
            actionLabel: 'Ver Projeto',
            actionTarget: 'factory',
        };
    }

    if (snapshot.eraStep === 'blueprint') {
        return {
            stage,
            mood: 'neutral',
            severity: 'info',
            headline: `Falta a Planta da ${snapshot.nextEraTitle}`,
            message: 'A fábrica já entregou tudo. Agora a expedição precisa trazer a planta do Limiar.',
        };
    }

    if (nodesCount === 0) {
        return {
            stage,
            mood: 'neutral',
            severity: 'info',
            headline: 'Complexo Pronto para Partida',
            message: 'Comece erguendo uma fonte de energia e os primeiros extratores. Eu monitoro o rendimento assim que a linha ligar.',
            actionLabel: 'Ir para Fábrica',
            actionTarget: 'factory',
        };
    }

    const steadyMood: LaplaceMood = rocketsLaunched > 0 || era >= 2 ? 'happy' : 'neutral';
    return {
        stage,
        mood: steadyMood,
        severity: 'positive',
        headline: 'Complexo Operando no Ritmo',
        message: STEADY_LINES[lineIndex % STEADY_LINES.length],
    };
};
