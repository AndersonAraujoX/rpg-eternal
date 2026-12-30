# Terras Eternas do Abismo — RPG Eternal

[![React](https://img.shields.io/badge/React-19-blue.svg?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-purple.svg?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-4-729b1a.svg?logo=vitest&logoColor=white)](https://vitest.dev/)
[![Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-amber.svg)](https://AndersonAraujoX.github.io/rpg-eternal)

**Terras Eternas do Abismo** (*RPG Eternal*) é um RPG Idle incremental retrô para web construído com **React 19**, **TypeScript 5.9** e **Vite 7**. O jogo conecta mais de **60 modais** e **97 motores puros** em uma progressão contínua por eras — da reconstrução da Vila até expedições liminares nas Backrooms, automação industrial, frotas galácticas e diálogos animados com síntese de voz 8-bit via Web Audio API.

---

## Idiomas / Languages

- [Português (Brasil)](#português)
- [English](#english)

---

## Português

### Os 4 Eixos de Progressão

Todos os sistemas são organizados em 4 eixos contínuos com indicadores de ação pendente no cabeçalho e travas híbridas (*Hard Gates* na espinha dorsal + *Soft Bridges* nos modos secundários):

1. **Combate**
   - **Torre da Eternidade** — progressão principal de andares, chefes cronometrados e desbloqueios.
   - **Masmorras & Catacumbas** — exploração tática em grid 2D com maestria de masmorra.
   - **Fendas Dimensionais & Expedição Abissal** — modo roguelite com escolhas e relíquias de alto risco.
   - **Chefe Mundial** e **Arena** — desafios globais e duelos contra ecossistema de bots simulados.

2. **Build & Equipe**
   - **Taverna** — recrutamento de heróis, sinergias de grupo e **Banquetes da Taverna** (usando peixes + ervas).
   - **Forja & Runas** — aprimoramento de equipamentos, conjuntos elementais e **Forja do Vazio**.
   - **Maestria de Classe** — progressão dedicada e talentos por arquétipo.
   - **Câmara de Relíquias** — relíquias antigas e **Relíquias Amaldiçoadas** (alto risco/recompensa).
   - **Espaço Pet & Gene-Hacking** — evolução, reprodução e combinação genética de pets + **Avatar Híbrido**.
   - **Alquimia** — poções, essências e sedativos usados também em brechas de contenção.

3. **Império & Economia**
   - **Vila & Ofícios** — reconstrução começando pela Prefeitura, edifícios e especializações de ofício.
   - **Mercado & Bolsa Dinâmica** — tendências (`boom`, `bull`, `crash`), ações e especulação.
   - **Indústria & Logística** — produção energética, rotas automatizadas de drones e automação de camadas.
   - **Pesca** e **Jardim Botânico** — produção passiva integrada à Cozinha da Taverna e à Alquimia.
   - **Guildas & Guerra MOBA de Territórios** — disputas assíncronas, monumentos e defesa territorial.

4. **Anômalo & Cósmico**
   - **Backrooms (Terminal M.E.G.)** — exploração com gestão de sanidade (Água de Amêndoa), pesquisas, **Mercado Negro & Contrabando**.
   - **Fundação SCP & Brechas de Contenção** — eventos *Code Red* integrados à Vila e à Alquimia.
   - **Galáxia & Frotas Modulares** — missões espaciais cronometradas e recursos cósmicos.
   - **Luz Estelar (Starlight)** — automação progressiva de tarefas repetitivas persistente entre Ascensões.
   - **Prestígio & Vazio** — árvore de prestígio, Infusão do Vazio e multiplicadores de longo prazo.

### Ella — Campanha Narrativa & Palco de Diálogo RPG Retrô

- **Campanha em 3 Atos / 8 Capítulos** (`src/data/storyTutorial.ts`): do encontro nas ruínas à reconstrução da Prefeitura (Ato I), descoberta da Torre nos arquivos (Ato II) e escavações que revelam as Backrooms (Ato III).
- **Palco JRPG Animado** (`src/components/AriaDialogueStage.tsx`):
  - Busto da Ella saindo sobre a caixa de diálogo retrô no rodapé.
  - **Modo História** com foco em cena, objetivo e botão de ação; **Modo Sistema** não-bloqueante ao abrir ou revisitar sistemas.
  - **Retratos com expressões** (`neutral`, `happy`, `serious`, `surprised`) + **quadro de boca aberta** para *lip-sync* sincronizado em tempo real.
  - **Voz Retrô 8-bit** (`src/engine/voicePlayer.ts`): síntese procedural Web Audio API (onda `triangle` + camada chiptune `square` opcional), modulação de tom por emoção e fallback visual de *typewriter* quando o som está desativado.
  - **Gatilho inteligente** (`src/hooks/useAriaDialogueSystem.ts`): introdução garantida na 1ª visita em 24 sistemas + dicas contextuais com cooldown e botão para silenciar dicas rápidas.

### Arquitetura do Projeto

```text
src/
├── assets/npc/           # Retratos da Ella (neutro, falando, feliz, séria, surpresa)
├── components/
│   ├── common/           # AriaPortrait, UiIcon e utilitários compartilhados
│   ├── modals/           # 62 modais carregados com code-splitting via ModalHost.tsx
│   ├── AriaDialogueStage.tsx
│   ├── AriaSidebar.tsx
│   ├── Header.tsx        # Hub unificado nos 4 eixos com pendingBadges
│   └── ModalHost.tsx
├── data/                 # storyTutorial, ariaPortraits, ariaSystemDialogues, etc.
├── engine/               # 97 motores puros e testáveis (combate, economia, voz, automação, etc.)
├── hooks/                # Estado modular (useGame, useTownEconomy, useCombatLoop, useAriaDialogueSystem, ...)
└── tests/                # 175 arquivos de teste unitário (Vitest + Testing Library, padrão AAA)
```

### Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| Interface | React 19, TailwindCSS, CSS customizado (efeitos retrô + `prefers-reduced-motion`) |
| Lógica & Estado | TypeScript 5.9, hooks modulares com persistência em `localStorage` |
| Bundler | Vite 7 com *code-splitting* por modal |
| Ícones | `lucide-react` |
| Áudio | Web Audio API (síntese procedural 8-bit para voz da Ella e SFX) |
| Testes | Vitest 4, `@testing-library/react`, `jsdom`, `@vitest/coverage-v8` |

### Como Executar

**Pré-requisitos:** Node.js 18+ e npm.

```bash
git clone https://github.com/AndersonAraujoX/rpg-eternal.git
cd rpg-eternal
npm install
```

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento (Vite) |
| `npm run build` | Valida tipos (`tsc -b`) e gera o build de produção (`dist/`) |
| `npm run preview` | Pré-visualiza localmente o build gerado em `dist/` |
| `npm run lint` | Executa a verificação ESLint |
| `npx vitest run` | Executa toda a suíte de testes unitários |
| `npm run deploy` | Publica `dist/` no GitHub Pages (`gh-pages`) |

### Atalhos de Teclado

Definidos em `src/engine/shortcutGuard.ts` (respeitam os requisitos de desbloqueio de cada sistema):

| Tecla | Ação |
| :--- | :--- |
| `Esc` | Fechar modais / palco de diálogo / sidebar da Ella |
| `J` | Abrir/fechar painel lateral da Ella (Guia & Contratos) |
| `S` | Loja |
| `I` | Inventário |
| `T` | Taverna |
| `C` | Bestiário |
| `H` | Ajuda |
| `G` | Guilda |
| `W` | Guerra de Guildas |
| `R` | Runas |
| `A` | Conquistas |
| `B` | Backrooms (Terminal M.E.G.) |
| `M` | Mercado |
| `Espaço` / `Enter` | No palco da Ella: completa a fala atual ou avança para a próxima |

---

## English

**Terras Eternas do Abismo** (*RPG Eternal*) is a retro incremental web RPG built with **React 19**, **TypeScript 5.9**, and **Vite 7**. It connects **62 modals** and **97 pure engine modules** across a continuous multi-era progression loop:

- **Combat:** Eternity Tower, 2D Tactical Dungeons, Dimensional Rifts & Abyssal Expeditions, World Boss, and Bot-populated Arena.
- **Build & Party:** Tavern (recruiting & cooking buffs), Forge & Runes, Class Mastery, Relic Chamber (including Cursed Relics), Pet Space & Gene-Hacking, Hybrid Avatar, and Alchemy.
- **Empire & Economy:** Village & Offices, Dynamic Market & Stock Exchange, Industry & Drone Logistics, Fishing, Mystic Garden, and Guilds & MOBA Territory Wars.
- **Anomalous & Cosmic:** Backrooms (M.E.G. Terminal, Sanity, Black Market & Smuggling), SCP Foundation & Containment Breaches, Modular Space Fleets, Starlight era automation, and Prestige & Void.
- **Ella Retro Dialogue Stage:** 3-Act / 8-Chapter reconstruction story campaign, expressive portraits (`neutral`, `happy`, `serious`, `surprised`) with real-time lip-sync, procedural 8-bit chiptune voice synthesis (Web Audio API), and smart contextual system tips persisted in `localStorage`.

### Quick Start

```bash
git clone https://github.com/AndersonAraujoX/rpg-eternal.git
cd rpg-eternal
npm install
npm run dev       # Development server
npx vitest run    # Run 175 unit test suites
npm run build     # Type-check & production build
```

Play live: <https://AndersonAraujoX.github.io/rpg-eternal>

---

*Desenvolvido por [AndersonAraujoX](https://github.com/AndersonAraujoX/rpg-eternal)*
