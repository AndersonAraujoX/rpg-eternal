# Plano Multi-Agente de Unificação Contínua — Eternal RPG

Documento consolidado após entrevista técnica (`/grill-me`) sobre o commit `5fbee47`.

---

## 1. Diagnóstico Crítico Atual (Baseline `5fbee47`)

| Métrica | Estado Atual | Avaliação Crítica |
|---|---|---|
| Motores órfãos em `src/engine/` | **0** | Todos os motores já são importados fora de `src/tests/`. |
| Suíte de testes | **125 arquivos / 1.114 testes verdes** | Boa cobertura isolada, falta auditoria integrada de continuidade pós-fatiamento. |
| `src/App.tsx` | **700 linhas** | Saudável após extração de `ModalHost.tsx` e remoção de `GlobalDock`. |
| `src/hooks/useGame.ts` | **4.379 linhas** | **Principal gargalo técnico.** Combate, Rebirth, progressão e estado global ainda vivem em um único hook monolítico. |
| Modais | **54 modais** | Mantidos por decisão de produto; exigem conexões claras de recurso, recompensa e feedback. |
| Sistemas ainda subconectados ao `modifiersManager.ts` | Clima (`weather.ts`), Bestiário, Card Battle, Museu, Arena, Campfire, Guerra MOBA | Existem e funcionam, mas ainda geram pouco impacto contínuo na espinha dorsal do jogo. |

---

## 2. Decisões de Produto Fechadas (`/grill-me`)

1. **Escopo de UI:** Manter os **54 modais**, conectando recursos, recompensas e fluxo contínuo entre eles (sem arquivar ou fundir telas existentes).
2. **Modelo de Conexão — Híbrido:**
   - **Hard Gates** apenas na espinha principal: `Torre → Vila → Backrooms → Indústria → Galáxia`.
   - **Soft Bridges** em todos os demais sistemas (Clima, Bestiário, Card Battle, Museu, Arena, Campfire, Guilda/MOBA): nenhum deles trava a Torre, mas todos aceleram ou resolvem gargalos reais.
3. **Ritmo de Automação:** **Automação Progressiva Total** — cada nova era (`Vila → Indústria → Starlight → Galáxia`) desbloqueia automação para a anterior, e **Ascensões/Rebirths preservam automações já conquistadas**.
4. **Prioridade Técnica:** **Fatiamento agressivo de `useGame.ts`** em `useCombatLoop`, `useRebirth` e `useProgression` *antes* de plugar as novas pontes suaves.
5. **Entrega:** Plano versionado neste documento com prompts prontos por onda.

---

## 3. Contrato Global (Enviar no Topo de TODOS os Agentes)

```text
REGRAS OBRIGATÓRIAS (rpg-eternal):
1. ZERO novos modais. Mantenha os 54 modais existentes e exponha integrações via abas/seções/badges internos.
2. Edite APENAS os arquivos listados na sua "Posse Exclusiva". Não toque em arquivos de outros agentes da mesma onda.
3. Toda nova prop em componente existente DEVE ser opcional (?) para 100% de retrocompatibilidade.
4. Código limpo, desacoplado e testável (SOLID + injeção de dependências via ctx/callbacks).
5. Testes unitários obrigatórios em AAA (Arrange-Act-Assert): caminho feliz, casos de borda (nulos, vazios, limites) e tratamento de erros/exceções com mocks/stubs.
6. Valide com `npx vitest run` nos seus testes e `npx tsc --noEmit` antes de finalizar.
7. Ao terminar, relate arquivos criados/alterados, contagem de testes e resultado de `tsc`.
```

---

## 4. Visão Geral das 3 Ondas (9 Agentes, Zero Conflito de Arquivos)

```text
ONDA 1 — Fatiamento Agressivo de useGame.ts (3 agentes em paralelo)
  ├── slice-combat         -> src/hooks/useCombatLoop.ts
  ├── slice-rebirth        -> src/hooks/useRebirth.ts
  └── slice-progression    -> src/hooks/useProgression.ts + src/engine/hardGates.ts

ONDA 2 — Pontes Suaves & Automação Progressiva (4 agentes em paralelo)
  ├── weather-matrix         -> src/engine/weatherMatrix.ts + weather.ts
  ├── collection-bridges     -> src/engine/collectionBridges.ts + Bestiary/Museum/CardBattle
  ├── social-combat-bridges  -> src/engine/socialBridges.ts + Arena/Campfire/GuildWar
  └── era-automation         -> src/engine/eraAutomation.ts + layerAutomation.ts + StarlightModal

ONDA 3 — Integração Final & Auditoria (2 agentes em sequência)
  ├── modifiers-and-game-integrator -> modifiersManager.ts + useGame.ts + usePersistence.ts + App.tsx + PowerBreakdownPanel.tsx
  └── regression-auditor            -> src/tests/engine/continuityAudit.test.ts + validação completa
```

---

## 5. Prompts Prontos — ONDA 1 (Executar em Paralelo)

### Agente 1 — `slice-combat`
```text
Você é o Agente 1 (slice-combat). Sua missão é extrair o loop de combate de `src/hooks/useGame.ts` (4.379 linhas) para um hook dedicado e testável, seguindo o mesmo padrão de injeção de dependências de `src/hooks/useFusionLoops.ts` e `src/hooks/useTownEconomy.ts`.

POSSE EXCLUSIVA (edite apenas estes):
- src/hooks/useCombatLoop.ts (CRIAR)
- src/tests/hooks/useCombatLoop.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar `useCombatLoop(ctx)` encapsulando execução de turno (`processCombatTurn`), cálculo de DPS/poder, timers de boss/dungeon/void, aplicação de `globalMods.combat.fusion`, atualização de `ultimateCharge` e disparo de logs/callbacks (`onBossDefeated`, `onTowerFloorCleared`).
2. Não tocar em `src/hooks/useGame.ts` nesta onda (ele será costurado na Onda 3).
3. Criar `src/tests/hooks/useCombatLoop.test.ts` em AAA cobrindo: turno normal com dano/loot, derrota de chefe disparando callback, party vazia/morta (edge case), multiplicador `fusion` aplicado (Culinária + Relíquia Amaldiçoada + Pets) e erro/valor inválido em callbacks.

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/hooks/useCombatLoop.test.ts`
- `npx tsc --noEmit`
```

### Agente 2 — `slice-rebirth`
```text
Você é o Agente 2 (slice-rebirth). Sua missão é extrair o fluxo de Ascensão/Rebirth de `src/hooks/useGame.ts` para um hook dedicado que **preserve todas as automações já conquistadas** (decisão fechada no design: automação progressiva persiste entre Ascensões).

POSSE EXCLUSIVA (edite apenas estes):
- src/hooks/useRebirth.ts (CRIAR)
- src/tests/hooks/useRebirth.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar `useRebirth(ctx)` encapsulando cálculo de almas/recompensas de prestígio, `triggerRebirth`, `confirmRebirth`, aplicação de `doctrine` escolhida, reset seletivo de progresso (níveis, ouro, edifícios da run) e **preservação explícita** de `layerAutomation`, `unlockedEraAutomations`, `starlightUpgrades` permanentes, `achievements` e `voidAscensions`.
2. Exportar helper puro `buildPostRebirthState(...)` testável sem React.
3. Criar `src/tests/hooks/useRebirth.test.ts` em AAA cobrindo: rebirth padrão, preservação de automações entre ascensões, estado inicial/andar 1 sem almas suficientes (edge case), transição de doutrina e rollback seguro em exceção.

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/hooks/useRebirth.test.ts`
- `npx tsc --noEmit`
```

### Agente 3 — `slice-progression`
```text
Você é o Agente 3 (slice-progression). Sua missão é formalizar os **Hard Gates** da espinha principal (`Torre → Vila → Backrooms → Indústria → Galáxia`) e extrair o controle de progressão de `src/hooks/useGame.ts`.

POSSE EXCLUSIVA (edite apenas estes):
- src/engine/hardGates.ts (CRIAR)
- src/hooks/useProgression.ts (CRIAR)
- src/tests/hooks/useProgression.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar motor puro `src/engine/hardGates.ts` definindo a cadeia estrita:
   - `town` requer marco real da `tower`
   - `backrooms` requer marco real da `town`
   - `industry` requer marco real das `backrooms`
   - `galaxy` requer marco real da `industry`
   Expor `evaluateHardGates(state)`, `isEraUnlocked(era, state)` e `getNextGateRequirement(state)`.
2. Criar `src/hooks/useProgression.ts` encapsulando leitura dos gates, avanço de `currentTutorialIndex`, checagem de desbloqueios e exposição do próximo gargalo da espinha principal.
3. Criar `src/tests/hooks/useProgression.test.ts` em AAA cobrindo: cadeia completa desbloqueada em ordem, bloqueio estrito quando pré-requisito falta, estado nulo/parcial (edge case) e progresso percentual limitado em `[0, 100]`.

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/hooks/useProgression.test.ts`
- `npx tsc --noEmit`
```

---

## 6. Prompts Prontos — ONDA 2 (Executar em Paralelo após Onda 1)

### Agente 4 — `weather-matrix`
```text
Você é o Agente 4 (weather-matrix). Sua missão é transformar o clima em uma **Soft Bridge global** que afeta simultaneamente Pesca, Jardim, Forja, Backrooms e Combate (sem travar nenhum modo).

POSSE EXCLUSIVA (edite apenas estes):
- src/engine/weatherMatrix.ts (CRIAR)
- src/engine/weather.ts (EDITAR — apenas compatibilidade/exports se necessário, sem quebrar testes existentes)
- src/tests/engine/weatherMatrix.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar `resolveWeatherMatrix(weather: WeatherType): WeatherMatrixEffects` retornando multiplicadores finitos e seguros para:
   - `fishingRareBonus`
   - `gardenSpeedMult`
   - `forgeCostMult`
   - `backroomsDangerMult`
   - `elementalDamageMult` (por elemento: fire, water, nature, light, dark)
   - `breachChanceBonus`
   - `summaryLabel` (texto curto legível para o HUD/PowerBreakdownPanel)
2. Garantir fallback neutro (tudo `1.0` / `0.0`) para clima desconhecido ou `undefined`.
3. Criar `src/tests/engine/weatherMatrix.test.ts` em AAA cobrindo todos os climas existentes, fallback neutro para valor inválido e limites numéricos (sem NaN/Infinity/negativos).

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/engine/weatherMatrix.test.ts src/tests/engine/rune_fusion_weather.test.ts`
- `npx tsc --noEmit`
```

### Agente 5 — `collection-bridges`
```text
Você é o Agente 5 (collection-bridges). Sua missão é criar **Soft Bridges** cumulativas conectando Bestiário, Card Battle e Museu ao poder real da party.

POSSE EXCLUSIVA (edite apenas estes):
- src/engine/collectionBridges.ts (CRIAR)
- src/components/modals/BestiaryModal.tsx (EDITAR — exibir bônus passivos ativos via prop opcional)
- src/components/modals/MuseumModal.tsx (EDITAR — exibir bônus passivos ativos via prop opcional)
- src/components/modals/CardBattleModal.tsx (EDITAR — exibir bônus do deck via prop opcional)
- src/tests/engine/collectionBridges.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar `calculateCollectionBridges(input)` em `collectionBridges.ts` consolidando:
   - `monsterKills` → bônus de dano contra monstros/chefes (`bestiaryDamageBonus`, com soft-cap)
   - `cards` → bônus de HP/taxa de drop de cartas (`cardHpBonus`, `cardLootBonus`)
   - `museumItems`/`relicsCount` → bônus de ouro/XP (`museumGoldBonus`, `museumXpBonus`)
2. Expor um resumo compacto opcional (`collectionBonus?`) dentro de `BestiaryModal`, `MuseumModal` e `CardBattleModal` sem quebrar nenhuma prop existente.
3. Criar `src/tests/engine/collectionBridges.test.ts` em AAA cobrindo: acúmulo normal, coleções vazias/nulas, valores extremos respeitando caps e renderização segura dos resumos nos 3 modais (ou casos dedicados de borda).

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/engine/collectionBridges.test.ts`
- `npx tsc --noEmit`
```

### Agente 6 — `social-combat-bridges`
```text
Você é o Agente 6 (social-combat-bridges). Sua missão é criar **Soft Bridges** conectando Arena, Campfire e Guerra de Guildas/Contrabando ao combate e recuperação da equipe.

POSSE EXCLUSIVA (edite apenas estes):
- src/engine/socialBridges.ts (CRIAR)
- src/components/modals/ArenaModal.tsx (EDITAR — exibir bônus de Glória na Forja/Relíquias via prop opcional)
- src/components/modals/CampfireModal.tsx (EDITAR — exibir recuperação de fadiga da Força-Tarefa de Brechas via prop opcional)
- src/components/modals/GuildWarModal.tsx (EDITAR — exibir bônus de defesa vindo do Contrabando/Liminal via prop opcional)
- src/tests/engine/socialBridges.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar `calculateSocialBridges(input)` em `socialBridges.ts` retornando:
   - `arenaGloryForgeDiscount` (Glória/Rank da Arena reduz custo da Forja até um teto seguro)
   - `campfireFatigueRecoveryMult` (descanso no Campfire acelera recuperação de fadiga dos heróis usados em Brechas SCP)
   - `guildContrabandDefenseBonus` (`liminalMarket.defenseBonus` + territórios fortalecem a defesa MOBA)
   - `guildTeamMoraleBonus` (bônus leve de ataque/ouro quando moral está alta)
2. Exibir indicadores discretos nos 3 modais via props opcionais (`socialBridges?`).
3. Criar `src/tests/engine/socialBridges.test.ts` em AAA cobrindo: caminho feliz, valores zero/negativos/nulos, caps máximos e fallback neutro.

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/engine/socialBridges.test.ts`
- `npx tsc --noEmit`
```

### Agente 7 — `era-automation`
```text
Você é o Agente 7 (era-automation). Sua missão é implementar a matriz de **Automação Progressiva Total** onde cada nova era automatiza a anterior e é **preservada permanentemente entre Ascensões/Rebirths**.

POSSE EXCLUSIVA (edite apenas estes):
- src/engine/eraAutomation.ts (CRIAR)
- src/engine/layerAutomation.ts (EDITAR — integrar desbloqueio por era sem quebrar assinaturas existentes)
- src/components/modals/StarlightModal.tsx (EDITAR — mostrar quais automações já estão desbloqueadas por era e selo "Persistente no Rebirth")
- src/tests/engine/eraAutomation.test.ts (CRIAR)

ENTREGÁVEIS:
1. Criar `src/engine/eraAutomation.ts` definindo a escada progressiva:
   - Entrar em `town` libera automação de `tower_basic` (auto-coleta / auto-cura leve)
   - Entrar em `industry` libera automação de `garden_harvest` & `fishing_passive`
   - Entrar em `starlight` libera automação de `cooking_renew` & `surplus_boom_sell`
   - Entrar em `galaxy` libera automação de `fleet_dispatch` & `logistics_priority`
   Expor `evaluateUnlockedEraAutomations(state, previouslyUnlocked)` garantindo que **nunca revoga** automações já desbloqueadas (monotônica entre Rebirths).
2. Atualizar `StarlightModal.tsx` (props opcionais `eraAutomations?`) exibindo o status de cada era e que persiste após Ascensão.
3. Criar `src/tests/engine/eraAutomation.test.ts` em AAA cobrindo: desbloqueio progressivo era a era, monotonicidade após Rebirth (mesmo com estado zerado da nova run), estado vazio/nulo e integração com `layerAutomation`.

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/engine/eraAutomation.test.ts src/tests/engine/layerAutomation.test.ts`
- `npx tsc --noEmit`
```

---

## 7. Prompts Prontos — ONDA 3 (Executar em Sequência após Onda 2)

### Agente 8 — `modifiers-and-game-integrator`
```text
Você é o Agente 8 (modifiers-and-game-integrator). Sua missão é costurar as entregas da Onda 1 (fatiamento) e da Onda 2 (pontes suaves + automação progressiva por era) no coração do jogo.

POSSE EXCLUSIVA (edite apenas estes):
- src/engine/modifiersManager.ts (EDITAR — aceitar inputs opcionais de weatherMatrix, collectionBridges e socialBridges com caps seguros)
- src/hooks/useGame.ts (EDITAR — substituir blocos inline pelos 3 hooks `useCombatLoop`, `useRebirth`, `useProgression`, preservando 100% da API pública e reduzindo linhas significativamente)
- src/hooks/usePersistence.ts (EDITAR — persistir/hidratar `unlockedEraAutomations` preservando entre Rebirths)
- src/App.tsx (EDITAR — repassar props opcionais de resumo aos modais de Bestiário, Museu, CardBattle, Arena, Campfire, GuildWar e Starlight)
- src/components/PowerBreakdownPanel.tsx (EDITAR — exibir Clima, Coleção e Social/Arena no breakdown)

ENTREGÁVEIS:
1. Reduzir `src/hooks/useGame.ts` delegando combate, rebirth e progressão aos 3 hooks da Onda 1 (meta: < 2.500 linhas).
2. Integrar `resolveWeatherMatrix`, `calculateCollectionBridges` e `calculateSocialBridges` em `calculateGlobalModifiers` (mantendo todos os campos opcionais para zero quebra).
3. Integrar `evaluateUnlockedEraAutomations` no fluxo de `useRebirth` e `usePersistence` garantindo persistência real entre Ascensões.
4. Garantir que `PowerBreakdownPanel` mostre de forma clara a contribuição das novas pontes.

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run --reporter=dot` (100% verde)
- `npm run build` (`tsc -b && vite build` com código 0)
- `wc -l src/hooks/useGame.ts src/App.tsx`
```

### Agente 9 — `regression-auditor`
```text
Você é o Agente 9 (regression-auditor). Sua missão é auditar a continuidade ponta a ponta após a Onda 3, validar a curva matemática e garantir zero regressões.

POSSE EXCLUSIVA:
- src/tests/engine/continuityAudit.test.ts (CRIAR)
- Leitura livre de todo o repositório (NÃO editar arquivos de produção; se encontrar bug, reportar com arquivo/linha e causa raiz).

ENTREGÁVEIS:
1. Criar `src/tests/engine/continuityAudit.test.ts` em AAA testando o fluxo completo integrado:
   - Cadeia de Hard Gates (`Torre → Vila → Backrooms → Indústria → Galáxia`)
   - Preservação de `unlockedEraAutomations` após `buildPostRebirthState`
   - Empilhamento combinado de `weatherMatrix + collectionBridges + socialBridges + fusion` em `calculateGlobalModifiers` sem `NaN`/`Infinity` e respeitando `MODIFIER_CAPS`
   - Simulação `simulateProgressionCurve` nos 7 marcos (andares 1, 10, 30, 60, 100, 150, 220)
2. Rodar `npx vitest run --reporter=dot` e `npm run build` reportando o veredito final (testes totais, tamanho de `useGame.ts`, chunks de build, eventuais pontos de atenção).

CRITÉRIO DE ACEITE & VALIDAÇÃO:
- `npx vitest run src/tests/engine/continuityAudit.test.ts`
- `npx vitest run --reporter=dot` (0 falhas)
- `npm run build` (exit 0)
```

---

## 8. Critério Final de Sucesso do Plano

- `src/hooks/useGame.ts` reduzido de **4.379 linhas** para **< 2.500 linhas** (dividido com `useCombatLoop`, `useRebirth`, `useProgression`, `useTownEconomy`, `useFusionLoops`, `useLogistics`, `useLiminalMarket`, `useAriaMissions`, `useHybridAvatar`, `useExpeditionModes`).
- Hard Gates claros na espinha `Torre → Vila → Backrooms → Indústria → Galáxia`.
- Soft Bridges ativas para Clima, Bestiário, Card Battle, Museu, Arena, Campfire e Guilda/Contrabando, visíveis no `PowerBreakdownPanel`.
- Automação progressiva desbloqueada por era e **100% preservada entre Ascensões/Rebirths**.
- `npx vitest run --reporter=dot` com **0 falhas** e `npm run build` com **exit 0**.
