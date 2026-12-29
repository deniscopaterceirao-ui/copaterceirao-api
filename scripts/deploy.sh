#!/bin/sh
set -eu

SERVIDOR=${SERVIDOR:-guilab}
PASTA=${PASTA:-/opt/docker/copaterceirao-api}
COMPOSE=${COMPOSE:-docker compose -f docker-compose.servidor.yml}

cd "$(git rev-parse --show-toplevel)"

[ "$(git rev-parse --abbrev-ref HEAD)" = main ] || { echo "deploy só da main (você está em $(git rev-parse --abbrev-ref HEAD))"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "há mudanças não commitadas:"; git status --short; exit 1; }

echo "==> enviando a main para o GitHub"
git push origin main

echo "==> atualizando $SERVIDOR:$PASTA"
ssh "$SERVIDOR" "cd '$PASTA' && git pull --ff-only && $COMPOSE up -d --build && $COMPOSE ps"

echo "==> deploy concluído ($(git rev-parse --short HEAD))"
