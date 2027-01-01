import { useState, useCallback, useRef } from 'react';
import type { 
    BackroomsClass, BackroomsExplorer, BackroomsOutpost, BackroomsResources, ContainedEntity, SectorModules, NoclipEvent 
} from '../engine/backrooms';
import { 
    createRandomExplorer, simulateBackroomsTick, BACKROOMS_LEVELS, BACKROOMS_ENTITIES, BACKROOMS_RESEARCHES, getTransitionBoss, 
    INITIAL_BACKROOMS_EXPLORERS, INITIAL_BACKROOMS_OUTPOST, INITIAL_BACKROOMS_RESOURCES,
    captureEntity as engineCaptureEntity, resolveNoclipEvent as engineResolveNoclipEvent,
    upgradeSectorModule as engineUpgradeSectorModule, sealDimensionalRift as engineSealDimensionalRift,
    unlockExplorerTalent as engineUnlockExplorerTalent
} from '../engine/backrooms';
import {
    DRONE_SCRAP_MULT, MEG_ROLE_LABELS, SHIFT_READY_RATIO, applyMegAutomation, getFeatureFloor, getMegEra, isMegFeatureUnlocked
} from '../engine/megEras';
import { getClueProgressMult, resolveEncounter, type EncounterChoices } from '../engine/megEncounters';
import { applyContainmentToll, getResearchBlock, planContainment } from '../engine/megContainment';
import {
    MEG_LEADER, benchMegHero, enlistMegHero as engineEnlistMegHero, getMegHeroSlots, syncMegHeroes as engineSyncMegHeroes,
    type MegHeroSource
} from '../engine/megHeroes';
import { NO_GUILD, describeMegGate, findNewEntrances, getMegGate, getPassageFloors, isMegPassageBlocked, type MegGuildStatus } from '../engine/megAdvisor';
import {
    applyLaplaceAid,
    createInitialLaplaceState,
    getLaplaceLeadershipBonuses,
    isLaplaceUnlocked,
    type LaplaceAidId,
    type LaplaceState,
} from '../engine/megLaplace';

import {
    advanceRescues, assignPost, findFreeAgent, findPostedAgent, getLostQueue, getStudiedCost, getStudyDiscount, needsEmergencyRescue,
    sanitizeStudy, sendToRest, startEmergencyRescue
} from '../engine/megSquadRoles';

export function useBackrooms() {
    const [backroomsExplorers, setBackroomsExplorers] = useState<BackroomsExplorer[]>(INITIAL_BACKROOMS_EXPLORERS);
    const [backroomsOutpost, setBackroomsOutpost] = useState<BackroomsOutpost>(INITIAL_BACKROOMS_OUTPOST);
    const [backroomsResources, setBackroomsResources] = useState<BackroomsResources>(INITIAL_BACKROOMS_RESOURCES);

    const [backroomsUnlockedTechs, setBackroomsUnlockedTechs] = useState<string[]>([]);
    /** Estudo dos pesquisadores (0 a 100): desconto na próxima tecnologia */
    const [backroomsStudy, setBackroomsStudy] = useState<number>(0);
    const [backroomsFloor, setBackroomsFloor] = useState<number>(1);
    const [backroomsFloorProgress, setBackroomsFloorProgress] = useState<number>(0);
    const [backroomsBossHp, setBackroomsBossHp] = useState<number | null>(null);
    /** Territórios que já revelaram uma entrada, na ordem da descoberta */
    const [foundEntrances, setFoundEntrances] = useState<string[]>([]);

    /** Decisões tomadas nos encontros dos andares 1 a 19 */
    const [encounterChoices, setEncounterChoices] = useState<EncounterChoices>({});

    // M.E.G. V2.0 Expansões: Entidades, Módulos de Conquista, Noclip, Instabilidade
    const [containedEntities, setContainedEntities] = useState<ContainedEntity[]>([]);
    const [sectorModules, setSectorModules] = useState<Record<string, SectorModules>>({});
    const [activeNoclipEvent, setActiveNoclipEvent] = useState<NoclipEvent | null>(null);
    const [dimensionalInstability, setDimensionalInstability] = useState<number>(0);
    const [laplaceState, setLaplaceState] = useState<LaplaceState>(createInitialLaplaceState);

    const [backroomsLogs, setBackroomsLogs] = useState<string[]>([
        `[${new Date().toLocaleTimeString()}] A gente da vila montou acampamento na entrada das galerias.`
    ]);

    const addLog = useCallback((msg: string) => {
        setBackroomsLogs(prev => {
            const next = [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev];
            return next.slice(0, 50); // limit to 50 logs
        });
    }, []);

    const registerConquests = useCallback((territories: { id: string; name: string; owner: string }[]) => {
        const fresh = findNewEntrances(foundEntrances, territories);
        if (fresh.length === 0) return;
        setFoundEntrances(prev => [...prev, ...findNewEntrances(prev, fresh).map(t => t.id)]);
        fresh.forEach((t, i) => {
            const floors = getPassageFloors(foundEntrances.length + i);
            if (floors) addLog(`🚪 Entrada encontrada em ${t.name}: leva aos andares ${floors.from} a ${floors.to}.`);
        });
    }, [foundEntrances, addLog]);

    const recruitExplorer = (role?: BackroomsClass) => {
        const era = getMegEra(backroomsFloor);
        const scrapCost = era.recruitCost;
        if (backroomsResources.scrap >= scrapCost) {
            const newExp = createRandomExplorer(backroomsFloor, role, backroomsExplorers.map(e => e.name));
            setBackroomsResources(prev => ({ ...prev, scrap: prev.scrap - scrapCost }));
            setBackroomsExplorers(prev => [...prev, newExp]);
            addLog(`👤 ${newExp.name}, ${era.professions[newExp.classType].title.toLowerCase()}, entrou como ${MEG_ROLE_LABELS[newExp.classType].label.toLowerCase()}.`);
        } else {
            addLog(`❌ Recursos insuficientes! Recrutar requer ${scrapCost} sucatas.`);
        }
    };

    const enlistMegHero = (hero: MegHeroSource) => {
        const result = engineEnlistMegHero(backroomsExplorers, hero, backroomsUnlockedTechs);
        if (result.success) setBackroomsExplorers(result.explorers);
        addLog(`${result.success ? '🛡️' : '❌'} ${result.message}`);
        return result.success;
    };

    const dismissMegHero = (heroId: string) => {
        const hero = backroomsExplorers.find(e => e.heroId === heroId && !e.benched);
        if (!hero || heroId === MEG_LEADER.id) return;
        setBackroomsExplorers(prev => prev.map(e => e.heroId === heroId ? benchMegHero(e) : e));
        addLog(`🎒 ${hero.name} deixou a M.E.G. e abriu uma vaga.`);
    };

    const syncMegHeroes = useCallback((unlockedHeroIds: string[]) => {
        setBackroomsExplorers(prev => engineSyncMegHeroes(prev, unlockedHeroIds, backroomsUnlockedTechs));
    }, [backroomsUnlockedTechs]);

    const sendExplorer = (explorerId: string, levelId: string) => {
        const lvl = BACKROOMS_LEVELS.find(l => l.id === levelId);
        if (!lvl) return;
        if (backroomsFloor < lvl.minFloor) {
            addLog(`❌ ${lvl.name} ainda não foi alcançado.`);
            return;
        }

        const explorer = backroomsExplorers.find(e => e.id === explorerId);
        if (!explorer || explorer.status === 'lost') return;
        setBackroomsExplorers(prev => prev.map(e => e.id === explorerId ? assignPost(e, levelId) : e));
        addLog(`🧭 ${explorer.name} foi para o ${lvl.name}.`);
    };

    const recallExplorer = (explorerId: string) => {
        const explorer = backroomsExplorers.find(e => e.id === explorerId);
        if (!explorer || explorer.status === 'lost') return;
        setBackroomsExplorers(prev => prev.map(e => e.id === explorerId ? assignPost(e, null) : e));
        addLog(`🎒 ${explorer.name} deixou o setor.`);
    };

    /** Põe ou tira uma pessoa da função no setor, sem escolher quem. */
    const adjustSector = (levelId: string, role: BackroomsClass, change: 1 | -1) => {
        const agent = change > 0 ? findFreeAgent(backroomsExplorers, role) : findPostedAgent(backroomsExplorers, role, levelId);
        if (!agent) return;
        if (change > 0) sendExplorer(agent.id, levelId);
        else recallExplorer(agent.id);
    };

    const requestEmergencyRescue = () => {
        if (!needsEmergencyRescue(backroomsExplorers)) return;
        setBackroomsExplorers(startEmergencyRescue);
        const names = getLostQueue(backroomsExplorers).map(e => e.name).join(', ');
        addLog(`🧭 Busca de emergência iniciada: ${names}.`);
    };

    const restExplorer = (explorerId: string) => {
        const explorer = backroomsExplorers.find(e => e.id === explorerId);
        if (!explorer || explorer.status === 'lost' || explorer.status === 'rescuing') return;
        setBackroomsExplorers(prev => prev.map(e => e.id === explorerId ? sendToRest(e) : e));
        addLog(`⛺ ${explorer.name} entrou nos dormitórios para descansar.`);
    };

    const useAlmondWater = (explorerId: string) => {
        if (backroomsResources.almondWater >= 1) {
            setBackroomsResources(prev => ({ ...prev, almondWater: prev.almondWater - 1 }));
            setBackroomsExplorers(prev => prev.map(exp => {
                if (exp.id === explorerId) {
                    const distill = exp.talents?.includes('scientist_efficient_distill') ? 1.5 : 1;
                    const recovery = Math.round((35 + backroomsOutpost.refinery * 5) * distill);
                    const newSanity = Math.min(exp.maxSanity, exp.sanity + recovery);
                    addLog(`🧴 ${exp.name} bebeu Água de Amêndoa e recuperou ${recovery} de Sanidade.`);
                    return {
                        ...exp,
                        sanity: newSanity
                    };
                }
                return exp;
            }));
        } else {
            addLog(`❌ Sem Água de Amêndoa no inventário.`);
        }
    };

    const upgradeOutpost = (upgradeId: keyof BackroomsOutpost) => {
        const currentLevel = backroomsOutpost[upgradeId];
        const scrapCost = (currentLevel + 1) * 20;
        const anomalyCost = currentLevel * 2;

        if (backroomsResources.scrap >= scrapCost && backroomsResources.anomalyParts >= anomalyCost) {
            setBackroomsResources(prev => ({
                ...prev,
                scrap: prev.scrap - scrapCost,
                anomalyParts: prev.anomalyParts - anomalyCost
            }));
            setBackroomsOutpost(prev => ({
                ...prev,
                [upgradeId]: currentLevel + 1
            }));
            addLog(`📈 Aprimoramento de Posto Avançado: ${upgradeId.toUpperCase()} elevado para nível ${currentLevel + 1}`);
        } else {
            addLog(`❌ Recursos insuficientes! Requer ${scrapCost} Sucatas e ${anomalyCost} Peças de Anomalia.`);
        }
    };

    const craftGear = (explorerId: string, gearType: 'flashlight' | 'suit' | 'tracker') => {
        const explorer = backroomsExplorers.find(e => e.id === explorerId);
        if (!explorer) return;

        const currentLvl = explorer.equipment[gearType];
        if (currentLvl >= 3) {
            addLog(`❌ Equipamento no nível máximo.`);
            return;
        }
        const era = getMegEra(backroomsFloor);
        if (currentLvl >= era.gearCap) {
            addLog(`❌ A ${era.name} ainda não sabe fabricar equipamento de nível ${currentLvl + 1}.`);
            return;
        }

        const scrapCost = (currentLvl + 1) * 15;
        if (backroomsResources.scrap >= scrapCost) {
            setBackroomsResources(prev => ({ ...prev, scrap: prev.scrap - scrapCost }));
            setBackroomsExplorers(prev => prev.map(exp => {
                if (exp.id === explorerId) {
                    const nextGear = { ...exp.equipment, [gearType]: currentLvl + 1 };
                    addLog(`🛡️ ${era.gear[gearType]} pronto(a) para ${exp.name} (Nível ${currentLvl + 1}).`);
                    return {
                        ...exp,
                        equipment: nextGear
                    };
                }
                return exp;
            }));
        } else {
            addLog(`❌ Sucatas insuficientes! Requer ${scrapCost} para aprimorar.`);
        }
    };

    const researchTech = (techId: string) => {
        const tech = BACKROOMS_RESEARCHES.find(t => t.id === techId);
        if (!tech) return;

        const block = getResearchBlock(tech, {
            floor: backroomsFloor, resources: backroomsResources, unlockedTechs: backroomsUnlockedTechs, contained: containedEntities,
            study: backroomsStudy
        });
        if (block) {
            addLog(`❌ ${block}`);
            return;
        }

        const cost = getStudiedCost(tech.cost, backroomsStudy);
        const discount = Math.round(getStudyDiscount(backroomsStudy) * 100);
        setBackroomsStudy(0);
        setBackroomsResources(prev => ({
            ...prev,
            scrap: Math.max(0, prev.scrap - cost.scrap),
            almondWater: Math.max(0, prev.almondWater - cost.almondWater),
            anomalyParts: Math.max(0, prev.anomalyParts - cost.anomalyParts)
        }));
        setBackroomsUnlockedTechs(prev => [...prev, techId]);
        addLog(`🔬 Tecnologia Pesquisada: ${tech.name}!${discount > 0 ? ` O estudo dos pesquisadores poupou ${discount}% do custo.` : ''}`);
        const slots = getMegHeroSlots([...backroomsUnlockedTechs, techId]);
        if (slots > getMegHeroSlots(backroomsUnlockedTechs)) addLog(`🛡️ Vaga aberta: a M.E.G. agora aceita ${slots} heróis.`);
    };

    // Novas Ações M.E.G. V2.0
    const captureEntity = (entityId: string) => {
        const result = engineCaptureEntity(entityId, backroomsResources, containedEntities, backroomsFloor);
        const entity = BACKROOMS_ENTITIES.find(e => e.id === entityId);
        if (result.success && entity) {
            const { ready, team, missing } = planContainment(entity, backroomsExplorers);
            if (!ready) {
                addLog(`❌ Falta gente em condições para conter ${entity.name}: ${missing.join(', ')}.`);
                return false;
            }
            setBackroomsResources(result.newResources);
            setContainedEntities(result.newCaptured);
            setBackroomsExplorers(prev => applyContainmentToll(entity, team, prev));
            addLog(`🔮 ${team.map(e => e.name).join(', ')} ${team.length === 1 ? 'conteve' : 'contiveram'} ${entity.name} e ${team.length === 1 ? 'foi' : 'foram'} descansar.`);
            const studies = BACKROOMS_RESEARCHES.filter(t => t.creatureId === entityId && !backroomsUnlockedTechs.includes(t.id));
            if (studies.length > 0) addLog(`📖 Novos estudos possíveis: ${studies.map(t => t.name).join(', ')}.`);
            return true;
        } else {
            addLog(`❌ ${result.message}`);
            return false;
        }
    };

    const resolveNoclip = (choice: 'enter' | 'ignore') => {
        if (!activeNoclipEvent) return;
        const result = engineResolveNoclipEvent(activeNoclipEvent, choice, backroomsExplorers, backroomsResources);
        setBackroomsExplorers(result.updatedExplorers);
        setBackroomsResources(result.updatedResources);
        addLog(result.log);
        setActiveNoclipEvent(null);
    };

    const upgradeSectorModule = (sectorId: string, moduleType: keyof SectorModules) => {
        if (!isMegFeatureUnlocked('fortifications', backroomsFloor)) {
            addLog(`❌ Fortificações só a partir do andar ${getFeatureFloor('fortifications')}.`);
            return false;
        }
        const result = engineUpgradeSectorModule(sectorId, moduleType, sectorModules, backroomsResources);
        if (result.success) {
            setBackroomsResources(result.newResources);
            setSectorModules(result.newModules);
            addLog(`🏗️ ${result.message}`);
            return true;
        } else {
            addLog(`❌ ${result.message}`);
            return false;
        }
    };

    const sealDimensionalRift = (method: 'scrap' | 'heroCombat', heroPower: number = 50) => {
        const result = engineSealDimensionalRift(method, backroomsResources, heroPower, dimensionalInstability);
        if (result.success) {
            setBackroomsResources(result.newResources);
            setDimensionalInstability(result.newInstability);
            addLog(`🛡️ ${result.message}`);
            return true;
        } else {
            addLog(`❌ ${result.message}`);
            return false;
        }
    };

    const unlockExplorerTalent = (explorerId: string, talentId: string) => {
        const exp = backroomsExplorers.find(e => e.id === explorerId);
        if (!exp) return false;
        const result = engineUnlockExplorerTalent(exp, talentId);
        if (result.success) {
            setBackroomsExplorers(prev => prev.map(e => e.id === explorerId ? result.updatedExplorer : e));
            addLog(`⭐ ${result.message}`);
            return true;
        } else {
            addLog(`❌ ${result.message}`);
            return false;
        }
    };

    const processBackroomsTick = useCallback((
        deltaSeconds: number,
        isExploradoresOcultosActive: boolean = false,
        guild: MegGuildStatus = NO_GUILD
    ) => {
        setBackroomsExplorers(prevExplorers => {
            const isTransitionFloor = getTransitionBoss(backroomsFloor) !== null;
            // Sem a entrada descoberta em um território, o chefe nem aparece
            const passageBlocked = isMegPassageBlocked(backroomsFloor, guild);
            
            // If it is a transition floor and progress has reached 100%, and boss is not yet spawned, spawn the boss!
            let activeBossHp = backroomsBossHp;
            if (isTransitionFloor && !passageBlocked && backroomsFloorProgress >= 100 && activeBossHp === null) {
                const boss = getTransitionBoss(backroomsFloor);
                if (boss) {
                    activeBossHp = boss.maxHp;
                    setBackroomsBossHp(boss.maxHp);
                    addLog(`💀 CHEFE APARECEU: ${boss.name} guarda a entrada no Andar ${backroomsFloor}! Só a equipe da M.E.G. consegue enfrentá-lo.`);
                }
            }

            const { 
                updatedExplorers, gainedResources, newLogs, progressGained, bossHpDamage,
                noclipTriggered, instabilityDelta, studyGained
            } = simulateBackroomsTick(
                prevExplorers,
                backroomsOutpost,
                backroomsResources,
                [],
                deltaSeconds,
                backroomsFloor,
                activeBossHp,
                isExploradoresOcultosActive,
                {
                    containedEntities,
                    sectorModules,
                    dimensionalInstability,
                    activeNoclipEvent,
                    noclipEnabled: isMegFeatureUnlocked('noclip', backroomsFloor),
                    shiftReadyRatio: isMegFeatureUnlocked('autoReturn', backroomsFloor) ? SHIFT_READY_RATIO : 1
                }
            );
            const automation = applyMegAutomation(prevExplorers, updatedExplorers, backroomsFloor);
            automation.logs.forEach(addLog);
            const rescues = advanceRescues(automation.explorers, { deltaSeconds, laplaceActive: isLaplaceUnlocked(backroomsFloor) });
            rescues.logs.forEach(addLog);
            if (studyGained > 0) setBackroomsStudy(prev => sanitizeStudy(prev + studyGained));
            if (gainedResources.scrap && isMegFeatureUnlocked('supportDrones', backroomsFloor)) {
                gainedResources.scrap = Math.round(gainedResources.scrap * DRONE_SCRAP_MULT);
            }

            const laplaceBonuses = getLaplaceLeadershipBonuses(backroomsFloor);
            const effectiveProgressGained = progressGained * laplaceBonuses.progressMult * getClueProgressMult(encounterChoices);
            const effectiveInstabilityDelta = instabilityDelta > 0
                ? instabilityDelta * laplaceBonuses.instabilityGainMult
                : instabilityDelta;
            if (laplaceBonuses.resourceMult > 1) {
                if (gainedResources.scrap && gainedResources.scrap > 0) {
                    gainedResources.scrap = Math.max(gainedResources.scrap, Math.floor(gainedResources.scrap * laplaceBonuses.resourceMult));
                }
                if (gainedResources.almondWater && gainedResources.almondWater > 0) {
                    gainedResources.almondWater = Math.max(gainedResources.almondWater, Math.floor(gainedResources.almondWater * laplaceBonuses.resourceMult));
                }
                if (gainedResources.anomalyParts && gainedResources.anomalyParts > 0) {
                    gainedResources.anomalyParts = Math.max(gainedResources.anomalyParts, Math.floor(gainedResources.anomalyParts * laplaceBonuses.resourceMult));
                }
            }

            // Noclip trigger
            if (noclipTriggered && !activeNoclipEvent) {
                setActiveNoclipEvent(noclipTriggered);
            }

            // Instabilidade dimensional
            if (effectiveInstabilityDelta) {
                setDimensionalInstability(prev => {
                    const next = Math.min(100, Math.max(0, prev + effectiveInstabilityDelta));
                    if (prev < 80 && next >= 80) {
                        addLog(`⚠️ [ALERTA DE FENDA] A integridade dimensional caiu drasticamente! Fenda instável ameaça invadir a Vila!`);
                    }
                    return next;
                });
            }

            // Update boss HP if combat occurred
            if (activeBossHp !== null && bossHpDamage > 0) {
                const newBossHp = Math.max(0, activeBossHp - bossHpDamage);
                setBackroomsBossHp(newBossHp);
                
                if (newBossHp <= 0) {
                    const boss = getTransitionBoss(backroomsFloor);
                    addLog(`🎉 VITÓRIA: ${boss ? boss.name : 'O Chefe'} foi derrotado! Passagem liberada.`);
                    const nextEra = getMegEra(backroomsFloor + 1);
                    if (nextEra.id !== getMegEra(backroomsFloor).id) {
                        addLog(`🏛️ ${nextEra.name} alcançada! Agora disponível: ${nextEra.unlocks.join('; ')}.`);
                    }
                    
                    // Increment floor, reset progress
                    setBackroomsFloor(f => Math.min(100, f + 1));
                    setBackroomsFloorProgress(0);
                    setBackroomsBossHp(null);
                } else {
                    activeBossHp = newBossHp;
                }
            }

            // Update exploration progress if not at 100% on a transition floor
            if (effectiveProgressGained > 0) {
                if (isTransitionFloor) {
                    setBackroomsFloorProgress(prev => {
                        const next = Math.min(100, prev + effectiveProgressGained);
                        if (passageBlocked) {
                            const gate = getMegGate(backroomsFloor, guild);
                            if (prev < 100 && next >= 100 && gate) addLog(`🚩 Fim do caminho conhecido no Andar ${backroomsFloor}. ${describeMegGate(gate)}`);
                        } else if (next >= 100 && activeBossHp === null) {
                            const boss = getTransitionBoss(backroomsFloor);
                            if (boss) {
                                setBackroomsBossHp(boss.maxHp);
                                addLog(`💀 CHEFE APARECEU: ${boss.name} guarda a entrada no Andar ${backroomsFloor}! Só a equipe da M.E.G. consegue enfrentá-lo.`);
                            }
                        }
                        return next;
                    });
                } else {
                    setBackroomsFloorProgress(prev => {
                        const next = prev + effectiveProgressGained;
                        if (next >= 100) {
                            const floorsToGain = Math.floor(next / 100);
                            const remainder = next % 100;
                            
                            setBackroomsFloor(f => {
                                let targetFloor = f;
                                for (let step = 0; step < floorsToGain; step++) {
                                    if (getTransitionBoss(targetFloor) !== null) {
                                        setBackroomsFloorProgress(100);
                                        return targetFloor;
                                    }
                                    targetFloor = Math.min(100, targetFloor + 1);
                                    if (getTransitionBoss(targetFloor) !== null) {
                                        setBackroomsFloorProgress(0);
                                        return targetFloor;
                                    }
                                }
                                setBackroomsFloorProgress(remainder);
                                return targetFloor;
                            });
                            return 0; 
                        }
                        return next;
                    });
                }
            }

            // Add resources
            if (
                gainedResources.scrap || gainedResources.almondWater || gainedResources.anomalyParts ||
                gainedResources.liminalFluid || gainedResources.voidAlloy
            ) {
                setBackroomsResources(prev => ({
                    scrap: prev.scrap + (gainedResources.scrap || 0),
                    almondWater: prev.almondWater + (gainedResources.almondWater || 0),
                    anomalyParts: prev.anomalyParts + (gainedResources.anomalyParts || 0),
                    liminalFluid: (prev.liminalFluid || 0) + (gainedResources.liminalFluid || 0),
                    voidAlloy: (prev.voidAlloy || 0) + (gainedResources.voidAlloy || 0)
                }));
            }

            // Append logs
            if (newLogs.length > 0) {
                setBackroomsLogs(prev => {
                    const next = [...newLogs, ...prev];
                    return next.slice(0, 50);
                });
            }

            return rescues.explorers;
        });
    }, [
        backroomsFloor, backroomsFloorProgress, backroomsBossHp, backroomsOutpost, backroomsResources,
        containedEntities, sectorModules, dimensionalInstability, activeNoclipEvent, encounterChoices, addLog
    ]);

    // Um clique duplo no mesmo quadro não pode pagar o mesmo encontro duas vezes
    const answeredChoices = useRef<EncounterChoices | null>(null);
    const chooseEncounter = (optionId: string): boolean => {
        if (answeredChoices.current === encounterChoices) return false;
        const result = resolveEncounter(optionId, {
            floor: backroomsFloor, floorProgress: backroomsFloorProgress, explorers: backroomsExplorers,
            resources: backroomsResources, choices: encounterChoices
        });
        if (!result) return false;
        answeredChoices.current = encounterChoices;
        setEncounterChoices(result.choices);
        setBackroomsExplorers(result.explorers);
        setBackroomsResources(result.resources);
        setBackroomsFloorProgress(result.floorProgress);
        addLog(`🧭 ${result.message}`);
        return true;
    };

    const requestLaplaceAid = useCallback((aidId: LaplaceAidId, now = Date.now()): boolean => {
        const result = applyLaplaceAid(
            aidId,
            {
                floor: backroomsFloor,
                state: laplaceState,
                resources: backroomsResources,
                explorers: backroomsExplorers,
                dimensionalInstability,
                floorProgress: backroomsFloorProgress,
            },
            now
        );
        if (!result.success) {
            addLog(`⚠️ ${result.message}`);
            return false;
        }
        setLaplaceState(result.state);
        setBackroomsResources(result.resources);
        setBackroomsExplorers(result.explorers);
        setDimensionalInstability(result.dimensionalInstability);
        setBackroomsFloorProgress(result.floorProgress);
        addLog(`🧭 ${result.message}`);
        return true;
    }, [backroomsFloor, laplaceState, backroomsResources, backroomsExplorers, dimensionalInstability, backroomsFloorProgress, addLog]);

    return {
        backroomsExplorers,
        setBackroomsExplorers,
        backroomsOutpost,
        setBackroomsOutpost,
        backroomsResources,
        setBackroomsResources,
        backroomsUnlockedTechs,
        setBackroomsUnlockedTechs,
        backroomsStudy,
        setBackroomsStudy,
        backroomsLogs,
        setBackroomsLogs,
        backroomsFloor,
        setBackroomsFloor,
        backroomsFloorProgress,
        setBackroomsFloorProgress,
        backroomsBossHp,
        setBackroomsBossHp,
        foundEntrances,
        setFoundEntrances,
        registerConquests,
        encounterChoices,
        setEncounterChoices,
        chooseEncounter,
        // M.E.G. V2.0 States
        containedEntities,
        setContainedEntities,
        sectorModules,
        setSectorModules,
        activeNoclipEvent,
        setActiveNoclipEvent,
        dimensionalInstability,
        setDimensionalInstability,
        laplaceState,
        setLaplaceState,
        requestLaplaceAid,
        // Actions
        recruitExplorer,
        enlistMegHero,
        dismissMegHero,
        syncMegHeroes,
        sendExplorer,
        recallExplorer,
        restExplorer,
        adjustSector,
        requestEmergencyRescue,
        useAlmondWater,
        upgradeOutpost,
        craftGear,
        researchTech,
        captureEntity,
        resolveNoclip,
        upgradeSectorModule,
        sealDimensionalRift,
        unlockExplorerTalent,
        processBackroomsTick
    };
}
