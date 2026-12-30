---
name: ficar-na-main
description: Mantém este repositório sempre na branch main. Use antes de editar, commitar ou enviar qualquer coisa neste projeto, ao terminar uma tarefa, e sempre que a pasta aparecer em outra branch ou a pessoa pedir "volta para a main", "deixa na main", "switch to main" ou "fica na main".
---

# Ficar na main

A pasta de trabalho deste projeto fica na `main`. Outras sessões usam a mesma pasta, então a troca nunca pode mexer no trabalho delas.

## Quando rodar

1. **Antes de começar** a editar, commitar ou enviar.
2. **Ao terminar** a tarefa, depois do último commit ou push.

```bash
bash .claude/skills/ficar-na-main/scripts/voltar-main.sh
```

O script só troca de branch e avança a `main` até a do GitHub. Ele não faz commit, push, stash, reset nem apaga branches.

## O que fazer com o resultado

| Saída | Significado | Próximo passo |
|---|---|---|
| 0 | Na `main` e em dia | Seguir. Se houver "commits fora da main", avisar a pessoa. |
| 2 | Não trocou: há mudanças sem commit em outra branch | Descobrir de quem são. Se não forem suas, não tocar: avisar e esperar. |
| 3 | Não trocou: merge, rebase ou outro git em andamento | Outra sessão pode estar no meio. Avisar e não forçar. |
| 4 | Está na `main`, mas ela não pôde ser atualizada | Dizer o motivo mostrado. Não usar reset nem force. |
| 1 | Erro (não é um repositório, sem `main`) | Mostrar o erro. |

## Regras

- Não crie branches por conta própria: neste projeto o trabalho é feito na `main`. Só crie se a pessoa pedir, e volte para a `main` no fim.
- Commit e push continuam dependendo do pedido da pessoa. Um push na `main` **publica o jogo** no GitHub Pages; diga isso ao pedir a confirmação.
- Commits que ficaram em outra branch não vão para a `main` sozinhos. Liste-os e pergunte se devem entrar.
- No commit, adicione só os arquivos da sua tarefa, pelo nome. Nunca `git add -A`: pode haver trabalho de outra sessão na pasta.
- Nunca use `git stash`, `git reset --hard`, `git checkout -f`, `git switch -f` ou `git clean` para conseguir trocar de branch.
