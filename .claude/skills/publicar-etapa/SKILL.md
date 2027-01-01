---
name: publicar-etapa
description: Faz commit e push na main ao concluir cada etapa do trabalho neste repositório. Use sempre que terminar uma etapa que mudou arquivos (uma funcionalidade, correção, tela, skill ou texto), antes de começar a próxima e antes de encerrar a resposta, sem esperar a pessoa pedir. Use também quando a pessoa disser "commit", "push", "publica", "envia" ou "salva no GitHub".
---

# Publicar cada etapa

A pessoa pediu que cada etapa termine com commit e push. Não pergunte de novo: faça e conte o que foi enviado. Cada push na `main` **publica o jogo** no GitHub Pages, então só vai o que passou nas verificações.

Uma etapa é uma mudança completa que funciona sozinha, normalmente um passo da lista de tarefas que alterou arquivos. Passos que só leem ou testam não geram commit. Não envie trabalho pela metade.

## Como fazer

1. Confira o que mudou: `git status --short` e `git diff`. Separe os arquivos da sua etapa.
2. Rode o script com a mensagem e **só os arquivos da etapa, pelo nome** (inclua os novos e os apagados):

```bash
bash .claude/skills/publicar-etapa/scripts/publicar-etapa.sh -m "feat(area): what changed" arquivo1 arquivo2
```

O script monta a etapa numa cópia temporária, roda a compilação e todos os testes nela, e só então faz commit e push. Leva de um a dois minutos. Se algo falhar, nada é commitado. Se outra sessão estiver publicando, ele espera a vez, então use um tempo limite de 10 minutos ou rode em segundo plano.

- Mensagem em inglês no formato `tipo(area): resumo`, como no histórico. Para o rodapé de coautoria, passe outro `-m`.
- Arquivo com mudanças suas e de outra pessoa: prepare só a sua parte no índice (`git apply --cached`) e rode com `--preparado` no lugar da lista de arquivos.
- O `.gitignore` ignora `*.md`. Um `.md` novo que precise ir ao GitHub entra com `git add -f arquivo.md` e `--preparado`.

## O que fazer com o resultado

| Saída | Significado | Próximo passo |
|---|---|---|
| 0 | Commit feito e enviado | Dizer o commit e que o jogo está sendo publicado. |
| 1 | Uso errado ou arquivo recusado | Corrigir o comando. Nunca contornar o bloqueio de segredos. |
| 2 | Compilação ou testes falharam | Corrigir e rodar de novo. Nada foi commitado. |
| 3 | Fora da `main`, git em andamento ou a `main` do GitHub andou | Usar a skill `ficar-na-main`. Não forçar. |
| 4 | Commit feito, mas o push falhou | Mostrar o erro. Não usar `--force`. |

## Limites

- Trabalho de outra sessão ou pessoa que estiver na pasta não entra. Avise que ele continua sem commit.
- Nunca `git add -A`, `--force`, `--no-verify`, `stash` ou `reset --hard`.
- Se a pessoa disser para não publicar desta vez, respeite.
