#!/usr/bin/env bash
# Volta a pasta para a main e a atualiza, sem descartar nada.
# Saídas: 0 ok | 1 erro | 2 mudanças sem commit | 3 git em andamento | 4 main não atualizada
set -u

cd "$(git rev-parse --show-toplevel 2>/dev/null)" 2>/dev/null || { echo "ERRO: não é um repositório git."; exit 1; }
[ -n "$(git rev-parse --show-toplevel 2>/dev/null)" ] || { echo "ERRO: não é um repositório git."; exit 1; }
git show-ref --verify --quiet refs/heads/main || { echo "ERRO: não existe a branch main local."; exit 1; }

for f in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD BISECT_LOG rebase-merge rebase-apply index.lock; do
    if [ -e "$(git rev-parse --git-path "$f")" ]; then
        echo "PAREI: há uma operação do git em andamento ($f). Nada foi alterado."
        exit 3
    fi
done

atual="$(git branch --show-current)"
if [ "$atual" != main ]; then
    if [ -n "$(git status --porcelain)" ]; then
        echo "PAREI: '${atual:-HEAD solto}' tem mudanças sem commit. Nada foi alterado:"
        git status --short
        exit 2
    fi
    if [ -z "$atual" ] && [ -z "$(git for-each-ref --contains HEAD refs/heads refs/remotes)" ]; then
        echo "PAREI: HEAD solto em $(git rev-parse --short HEAD), um commit que não está em nenhuma branch."
        exit 2
    fi
    git switch --quiet main || { echo "PAREI: o git recusou a troca."; exit 3; }
    echo "Troquei de '${atual:-HEAD solto}' para main."
else
    echo "Já estava na main."
fi

codigo=0
if ! git remote get-url origin >/dev/null 2>&1; then
    echo "Sem remoto 'origin': não há o que atualizar."
elif ! GIT_TERMINAL_PROMPT=0 git fetch --quiet origin main 2>/dev/null; then
    echo "AVISO: não consegui consultar o GitHub; a main pode estar desatualizada."
    codigo=4
else
    atras="$(git rev-list --count main..FETCH_HEAD)"
    frente="$(git rev-list --count FETCH_HEAD..main)"
    if [ "$atras" -gt 0 ] && [ "$frente" -gt 0 ]; then
        echo "AVISO: a main divergiu do GitHub ($frente à frente, $atras atrás). Não juntei."
        codigo=4
    elif [ "$atras" -gt 0 ]; then
        if saida="$(git merge --ff-only FETCH_HEAD 2>&1)"; then
            echo "Atualizei a main ($atras commit(s) do GitHub)."
        else
            echo "AVISO: não atualizei a main; mudanças locais seriam sobrescritas:"
            echo "$saida"
            codigo=4
        fi
    elif [ "$frente" -gt 0 ]; then
        echo "A main tem $frente commit(s) ainda não enviados ao GitHub."
    fi
fi

echo "main em $(git log -1 --format='%h %s')"
while read -r b; do
    [ -n "$b" ] || continue
    echo "Commits fora da main em '$b':"
    git log --format='  %h %s' "main..$b"
done < <(git for-each-ref --format='%(refname:short)' --no-merged main refs/heads)

[ -z "$(git status --porcelain)" ] || { echo "Mudanças sem commit na pasta:"; git status --short; }
exit "$codigo"
