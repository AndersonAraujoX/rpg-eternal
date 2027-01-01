#!/usr/bin/env bash
# Verifica, faz commit e push de uma etapa na main.
# Uso: publicar-etapa.sh -m "mensagem" [-m "rodapé"] (arquivo... | --preparado)
# Saídas: 0 ok | 1 uso/arquivo recusado | 2 verificação falhou | 3 git não está pronto | 4 push falhou
set -u

mensagens=(); arquivos=(); preparado=0
while [ $# -gt 0 ]; do
    case "$1" in
        -m) [ $# -ge 2 ] || { echo "ERRO: -m sem mensagem."; exit 1; }; mensagens+=(-m "$2"); shift 2 ;;
        --preparado) preparado=1; shift ;;
        --) shift; arquivos+=("$@"); break ;;
        -*) echo "ERRO: opção desconhecida: $1"; exit 1 ;;
        *) arquivos+=("$1"); shift ;;
    esac
done
[ ${#mensagens[@]} -gt 0 ] || { echo "ERRO: falta a mensagem (-m)."; exit 1; }
if [ "$preparado" = 1 ]; then
    [ ${#arquivos[@]} -eq 0 ] || { echo "ERRO: use --preparado ou a lista de arquivos, não os dois."; exit 1; }
else
    [ ${#arquivos[@]} -gt 0 ] || { echo "ERRO: diga os arquivos da etapa."; exit 1; }
    for a in "${arquivos[@]}"; do
        # Uma pasta ou padrão levaria junto trabalho de outra sessão
        if [ -d "$a" ] || [[ "$a" == *[\*\?\[]* ]] || [[ "$a" == :* ]]; then
            echo "ERRO: '$a' não é um arquivo. Liste os arquivos pelo nome."; exit 1
        fi
    done
fi

raiz="$(git rev-parse --show-toplevel 2>/dev/null)" || { echo "ERRO: não é um repositório git."; exit 1; }
[ "$(git branch --show-current)" = main ] || { echo "PAREI: a pasta não está na main."; exit 3; }
for f in MERGE_HEAD CHERRY_PICK_HEAD REVERT_HEAD BISECT_LOG rebase-merge rebase-apply index.lock; do
    [ ! -e "$(git rev-parse --git-path "$f")" ] || { echo "PAREI: há uma operação do git em andamento ($f)."; exit 3; }
done
# Uma publicação por vez: testes de duas sessões juntos sobrecarregam o computador e falham à toa
if command -v flock >/dev/null; then
    exec 9>"$(git rev-parse --path-format=absolute --git-common-dir)/publicar-etapa.lock"
    if ! flock -n 9; then
        echo "Outra sessão está publicando. Esperando a vez..."
        flock -w 480 9 || { echo "PAREI: a outra publicação não terminou em 8 minutos. Rode de novo."; exit 3; }
    fi
fi
if [ "$preparado" = 0 ] && ! git diff --cached --quiet; then
    echo "PAREI: já há mudanças preparadas no índice, talvez de outra sessão:"; git diff --cached --name-status; exit 3
fi

github_em_dia() {
    GIT_TERMINAL_PROMPT=0 git fetch --quiet origin main || { echo "PAREI: não consegui consultar o GitHub."; return 1; }
    git merge-base --is-ancestor FETCH_HEAD HEAD || { echo "PAREI: a main do GitHub tem commits que faltam aqui."; return 1; }
}
github_em_dia || exit 3

tmp="$(mktemp -d)"
copia="$tmp/copia"
limpar() {
    cd "$raiz" || cd /
    rm -f "$copia/node_modules" # é só um atalho; sem ele a remoção não alcança a pasta real
    git -C "$raiz" worktree remove --force "$copia" >/dev/null 2>&1
    rm -rf "$tmp"
}
trap limpar EXIT
trap 'exit 130' INT TERM

# Monta a etapa num índice temporário: se algo falhar, o índice real fica como estava
base="$(git rev-parse HEAD)"
indice="$tmp/index"
cp "$(git rev-parse --git-path index)" "$indice"
if [ "$preparado" = 0 ]; then
    GIT_INDEX_FILE="$indice" git add -- "${arquivos[@]}" || { echo "ERRO: não consegui adicionar os arquivos."; exit 1; }
fi
arvore="$(GIT_INDEX_FILE="$indice" git write-tree)" || exit 3
if git diff --quiet "$base" "$arvore"; then echo "Nada a enviar: esses arquivos não mudaram."; exit 1; fi

suspeitos="$(git diff --name-only --diff-filter=d "$base" "$arvore" | grep -iE '(^|/)(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_(rsa|ed25519)|credentials\.json|settings\.local\.json)$' | grep -viE '\.env\.example$')"
segredos="$(git diff "$base" "$arvore" | grep -cE '^\+.*(ghp_[A-Za-z0-9]{30}|github_pat_[A-Za-z0-9_]{30}|sk-[A-Za-z0-9_-]{30}|AKIA[0-9A-Z]{16}|BEGIN [A-Z ]*PRIVATE KEY)')"
if [ -n "$suspeitos" ] || [ "$segredos" -gt 0 ]; then
    echo "RECUSADO: parece haver segredo na etapa. ${suspeitos:+Arquivos: $suspeitos}"; exit 1
fi

echo "Etapa:"; git diff --stat "$base" "$arvore"

# O índice é de todos: se ficasse preparado durante os testes, um commit de outra sessão levaria esta etapa junto
if [ "$preparado" = 1 ]; then
    git read-tree "$base" || exit 3
    echo "Guardei a etapa e limpei o índice. Se algo falhar, prepare os arquivos de novo."
fi

# Só arquivos do jogo precisam de compilação e testes
if git diff --name-only "$base" "$arvore" | grep -qvE '(\.md$|^\.claude/)'; then
    [ -d "$raiz/node_modules" ] || { echo "ERRO: rode 'npm install' antes."; exit 1; }
    ensaio="$(git commit-tree "$arvore" -p "$base" -m ensaio)" || exit 1
    git worktree add --quiet --detach "$copia" "$ensaio" || exit 1
    ln -s "$raiz/node_modules" "$copia/node_modules"
    cd "$copia" || exit 1
    # A compilação vem antes: é rápida e, junto dos testes, causaria falhas por excesso de carga
    echo "Compilando..."
    if ! npm run build >"$tmp/build.log" 2>&1; then
        tail -25 "$tmp/build.log"
        echo "PAREI: a compilação falhou. Nada foi commitado."; exit 2
    fi
    # O tempo limite maior evita falhas à toa quando o computador está carregado
    echo "Rodando os testes..."
    npx vitest run --shard=1/2 --maxWorkers=5 --testTimeout=30000 >"$tmp/t1.log" 2>&1 & p1=$!
    npx vitest run --shard=2/2 --maxWorkers=5 --testTimeout=30000 >"$tmp/t2.log" 2>&1 & p2=$!
    falhou=0
    wait "$p1" || falhou=1
    wait "$p2" || falhou=1
    grep -ahE 'FAIL|Error:|  Tests ' "$tmp/t1.log" "$tmp/t2.log" | sort -u | head -40
    cd "$raiz" || exit 1
    [ "$falhou" = 0 ] || { echo "PAREI: os testes falharam. Nada foi commitado."; exit 2; }
fi

# A pasta é compartilhada: confirma que ninguém mexeu na main ou no índice durante os testes
if [ "$(git rev-parse HEAD)" != "$base" ] || [ "$(git branch --show-current)" != main ]; then
    echo "PAREI: a main mudou durante a verificação. Rode de novo."; exit 3
fi
git diff --cached --quiet || { echo "PAREI: outra sessão preparou mudanças durante a verificação. Rode de novo."; exit 3; }
git read-tree "$arvore" || exit 3
if ! git commit --quiet "${mensagens[@]}"; then
    git read-tree "$base"
    echo "PAREI: o git recusou o commit."; exit 3
fi
echo "Commit: $(git log -1 --format='%h %s')"

if ! GIT_TERMINAL_PROMPT=0 git push origin HEAD:main; then
    echo "PAREI: o commit está na main local, mas o push falhou."; exit 4
fi
echo "Enviado. O GitHub vai compilar e publicar o jogo."
git update-index -q --refresh
[ -z "$(git status --porcelain)" ] || { echo "Continua sem commit na pasta:"; git status --short; }
