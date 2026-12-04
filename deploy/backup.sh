#!/usr/bin/env bash
# Backup diario do banco do Casal Financeiro.
# Cron: 30 3 * * * $HOME/apps/casalfinanceiro/deploy/backup.sh >> $HOME/backups/casalfinanceiro/backup.log 2>&1
set -euo pipefail
DIR_COMPOSE="$(cd "$(dirname "$0")" && pwd)"
DESTINO="${HOME}/backups/casalfinanceiro"
MANTER_DIAS=14
mkdir -p "$DESTINO"; chmod 700 "$DESTINO"
ARQUIVO="$DESTINO/casalfinanceiro-$(date +%Y-%m-%d_%H%M).dump"
source "$DIR_COMPOSE/.env"
docker compose -f "$DIR_COMPOSE/docker-compose.yml" exec -T db pg_dump -U "$DB_USER" -d casalfinanceiro -Fc > "$ARQUIVO"
chmod 600 "$ARQUIVO"
find "$DESTINO" -name 'casalfinanceiro-*.dump' -mtime +"$MANTER_DIAS" -delete
echo "$(date '+%F %T') backup ok: $ARQUIVO ($(du -h "$ARQUIVO" | cut -f1))"
